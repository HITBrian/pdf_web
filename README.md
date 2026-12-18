# web_practise

## Windows 本機測試

啟動 Docker Desktop，使用 Linux 容器。在專案目錄的 PowerShell 或 CMD 執行以下指令。

```powershell
.\start.cmd
```

腳本會用 Windows PowerShell 執行 `init.ps1`，僅在缺少 `.env` 時產生資料庫密碼，然後建置並啟動服務。既有的 `.env` 會保留。無須在 Windows 安裝 sh 或 Node.js。首次啟動會下載 Gotenberg 映像。

開啟 [網站](http://127.0.0.1:1010) 和 [Matomo 管理頁](http://127.0.0.1:2020)。第一次使用請完成下方 Matomo 設定。本機測試可直接將網站網址填為 `http://127.0.0.1:1010`。

用 `docker compose down` 停止服務並保留資料。下次再執行 `.\start.cmd` 即可。請妥善備份 `.env`，不要將本機測試密碼帶到正式環境。

## Ubuntu 首次啟動（已安裝 Docker Compose）

在專案根目錄執行：

```sh
sh init.sh
docker compose up -d --build
docker compose ps
```

init.sh 只執行一次，會建立權限 600 的 .env。保留此檔並另行安全備份。既有 MySQL volume 不會因修改 .env 自動更換密碼。

## 服務位址

| 服務 | 預設位址 | 存取範圍 |
| --- | --- | --- |
| 網站入口 | http://127.0.0.1:1010 | 伺服器本機，可用 WEB_PORT 調整 |
| Matomo 管理頁 | http://127.0.0.1:2020 | 伺服器本機，可用 ADMIN_PORT 調整 |
| Next.js | web:3030 | Compose 內部，直接執行 npm run dev 或 npm start 也使用 3030 |
| Gotenberg | gotenberg:4040 | 僅限內部 PDF 轉換網路 |

MySQL 僅供 Matomo 在 Docker 內部使用。對外開站時請將 HTTPS 反向代理指向 127.0.0.1:1010，允許 59 MB 請求，並設定存取控制、限流和資料保存期限。請勿公開安裝精靈或資料庫。

部分 Linux 環境的無根模式 Docker 無法綁定低於 1024 的連接埠。遇到此限制時，可在 .env 設定 `WEB_PORT=4040`，並同步調整反向代理的目標位址。

## Matomo 首次設定

1. 本機測試直接跳到第 2 步。遠端部署時，從自己的電腦建立 SSH 通道，將 user@host 換成伺服器帳號與位址。
   `ssh -L 2020:127.0.0.1:2020 -L 5050:127.0.0.1:1010 user@host`
   通道建立後，本機可用 http://127.0.0.1:5050 預覽網站。若伺服器已改用 WEB_PORT=4040，請將指令最後的 1010 改為 4040。
2. 開啟 http://127.0.0.1:2020，完成安裝精靈。MySQL 主機 db，帳號和資料庫名稱都是 analytics，密碼為 .env 的 ANALYTICS_PASSWORD。建立自己的管理員及網站，填寫網站正式網址。前端已整合追蹤碼。若網站 ID 非 1，在 .env 設定 SITE_ID 並執行 `docker compose up -d web`。
3. 直接開啟首頁測試，在 Matomo 即時訪客報表確認。瀏覽器啟用 Do Not Track 時不載入追蹤碼。

首頁載入時自動啟用無 Cookie 統計，包括瀏覽、來源網域、瀏覽器與裝置、心跳、連結、開始填寫、離開已填欄位、驗證錯誤、選圖張數、PDF 生成結果。未傳送欄位值、檔名或圖片，不錄製畫面或按鍵。無 Cookie 會影響回訪識別。預設代理下 Matomo 可能只看到代理 IP，地理位置及訪客辨識受限。未設定付費外掛。

## 生成 PDF

填好姓名後點「生成 PDF」，瀏覽器會下載「個人資料表.pdf」。使用者可以保留現有欄位修改後重新生成。

- 第一頁為 A4 個人資料表，選填的頭像放在右上角。頭像不計入附件上限。
- 若有附件，第二頁依選取順序排列 1 至 10 張圖片。最後一頁右下方預留手寫簽名欄。
- 每張限 5 MiB、4000 萬像素，接受靜態 JPG、PNG 和 WebP。處理時依方向旋轉、移除中繼資料、長邊縮至最多 1800 像素。文字依欄寬限制為 30、45 或 120 字元。
- 瀏覽器將內容 POST 到 /api/pdf，Next.js 驗證後交給內網 Gotenberg 轉換。網站不保存表單、圖片或 PDF，Gotenberg 的 /tmp 使用 tmpfs。網站容器不取得資料庫帳密。下載的 PDF 本身未加密，請自行保管。
- 可用 Node 24 執行 `node smoke.mjs` 測試。加上 `--samples` 會在目前目錄寫入測試 PDF。

## 從舊版本升級

保留原始 .env 及資料卷。網站不再使用 DB_PASSWORD 或 FORM_KEY，新安裝只會建立 Matomo 相關資料庫。舊版 forms 資料和金鑰不會自動刪除，如需讀取請保留舊映像及原始金鑰。legacy/export.cjs 僅供舊版環境使用。升級後請以新版本的 Compose 設定重建服務，並執行 `docker compose restart gateway` 讓既有 Caddy 重新載入上傳上限。

## 更新

保留相同目錄名稱、.env、db_data 和 matomo_data，先備份資料庫及 Matomo 設定。不要執行 `docker compose down -v`。

透過 SSH 更新原始碼後，在同一目錄執行：

```sh
docker compose up -d --build
```

若日後自行建置並推送網站映像，在 .env 設定 WEB_IMAGE 為完整倉庫路徑及標籤，然後執行：

```sh
docker compose pull web
docker compose up -d --no-build web
```

單獨 pull 只下載映像。若 Compose 或 docker/ 內設定有變動，還需同步這些檔案並重新啟動相應服務。


