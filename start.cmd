@echo off
setlocal
cd /d "%~dp0" || exit /b 1
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File ".\init.ps1" || exit /b 1
docker compose up -d --build --wait || exit /b 1
docker compose ps
