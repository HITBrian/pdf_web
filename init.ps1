$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '.env'
if (Test-Path -LiteralPath $path -PathType Leaf) {
    Write-Host 'Keeping existing .env'
    exit 0
}

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $bytes = New-Object byte[] 32
    $lines = foreach ($name in 'ROOT_PASSWORD', 'ANALYTICS_PASSWORD') {
        $rng.GetBytes($bytes)
        $hex = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
        "$name=$hex"
    }
} finally {
    $rng.Dispose()
}

# CreateNew protects an existing key even when two launches overlap.
$content = [Text.Encoding]::ASCII.GetBytes(($lines -join "`n") + "`n")
$file = [IO.File]::Open($path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
try {
    $file.Write($content, 0, $content.Length)
} finally {
    $file.Dispose()
}
Write-Host 'Created .env. Keep a secure backup of this file.'
