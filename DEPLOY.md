# Vercel Deployment Guide

> 30 分鐘從 0 到 live URL。需要 GitHub 帳號 + 信用卡（Vercel 免費 tier 也要綁卡防濫用，但不會扣款）。

## 步驟

### 1. 準備 Postgres 資料庫（5 分鐘）

Vercel 不直接提供資料庫，需要外部 Postgres。推薦三選一：

#### A. Vercel Postgres（最簡單，5 分鐘）
1. 到 Vercel Dashboard → Storage → Create Database → **Postgres**
2. 選 region（建議 Hong Kong / Singapore 比較靠台灣）
3. 建好後會顯示一個 `DATABASE_URL`，先複製起來

#### B. Neon（推薦，免費 tier 較大）
1. 到 https://neon.tech 免費註冊
2. Create project → 選 region（Singapore 最近）
3. Connection string 複製起來（要選 "Pooled connection" 給 serverless 用）

#### C. Supabase
1. 到 https://supabase.com 免費註冊
2. New project → 選 region
3. Settings → Database → Connection string → 選 "Transaction" pooler

### 2. 套用 schema 到 production DB（3 分鐘）

把第 1 步的 `DATABASE_URL` 設成環境變數，然後跑 migration：

```powershell
# Windows PowerShell
$env:DATABASE_URL = "postgresql://...your_prod_url..."
npx prisma migrate deploy

# 或者用一次性建表（如果不在乎 migration 歷史）
npx prisma db push
```

### 3. 安裝 Vercel CLI 並登入（2 分鐘）

```powershell
npm i -g vercel
vercel login
# 跟著瀏覽器跳出的視窗用 GitHub 帳號授權
```

### 4. 連結專案到 Vercel（3 分鐘）

```powershell
cd C:\Users\wehs\Projects\wedding-tw
vercel link
```

選項：
- Set up and deploy? → **Yes**
- Which scope? → 你的帳號
- Link to existing project? → **No**（如果第一次）
- Project name? → **weddingdoor-tw**（或你想要的名字）
- Directory? → `.`
- Override settings? → **No**（vercel.json 已經配好了）

### 5. 設定 production 環境變數（5 分鐘）

```powershell
# Database
vercel env add DATABASE_URL production
# 貼上第 1 步的 connection string

# Public site URL — Vercel 會給你一個 .vercel.app domain，先用那個
vercel env add NEXT_PUBLIC_SITE_URL production
# 例如：https://weddingdoor-tw.vercel.app

# (Optional) R2 photo storage
# 沒設的話相簿上傳會失敗（serverless 是唯讀檔案系統）
vercel env add R2_ACCOUNT_ID production
vercel env add R2_ACCESS_KEY_ID production
vercel env add R2_SECRET_ACCESS_KEY production
vercel env add R2_BUCKET_NAME production
vercel env add R2_PUBLIC_URL production
```

### 6. Deploy！（2 分鐘）

```powershell
vercel --prod
```

完成後會給你一個 `https://weddingdoor-tw.vercel.app` URL。

### 7. 驗證（5 分鐘）

開瀏覽器測試：

- ✅ `https://your-app.vercel.app` — 首頁正常
- ✅ `/manifest.json` — 回傳 JSON
- ✅ `/sitemap.xml` — 列出所有公開頁
- ✅ `/robots.txt` — 包含 sitemap 連結
- ✅ `/opengraph-image` — 看到 OG 卡片
- ✅ 註冊 / 建立婚禮專案 — 寫入 Postgres

### 8. 用 LINE 測試 OG 圖（2 分鐘）

打開 LINE，把網站 URL 傳給自己看看預覽長相。應該會自動帶出 OG 圖。

### 9. 手機 PWA 測試（5 分鐘）

- **iOS**：Safari 開 → 分享 ⬆︎ → 加入主畫面
- **Android**：Chrome 開 → 等橫幅，或從選單「加到主畫面」

詳細步驟見 `/install` 頁。

---

## 已知限制

### ⚠️ Realtime SSE 在 Vercel 上不會運作

`src/lib/realtime.ts` 用 in-memory `Map` 做 pub/sub。Vercel serverless 每個請求可能在不同的 instance，**無法共用記憶體**，所以多人同步編輯不會即時更新。

頁面仍會正常運作，使用者重新整理可以看到別人的編輯。如果要修：
- 換成 Vercel KV / Upstash Redis pub/sub
- 或用 Pusher / Ably hosted realtime
- 或升級 Vercel Fluid Compute（支援長連線）

### ⚠️ 檔案上傳必須走 R2

Vercel 是唯讀檔案系統，`public/uploads/` 的 fallback 不會運作。
**Production 必須設定 R2 環境變數**，否則照片上傳功能會失敗。

---

## 後續：綁定 custom domain

1. Vercel Dashboard → 專案 → Settings → Domains
2. 加入你的 domain（如 `weddingdoor.tw`）
3. 跟著指示在你的 DNS 服務商加 CNAME / A record
4. 更新環境變數 `NEXT_PUBLIC_SITE_URL` 為新 domain
5. Vercel 會自動配 Let's Encrypt 憑證

---

## 自動 deploy（GitHub 整合）

`vercel link` 完成後，Vercel 會偵測到你的 GitHub repo，未來：
- `git push main` → 自動 deploy 到 production
- 開 PR → 自動 deploy preview URL
- merge PR → production 更新

完全不用再手動 `vercel --prod`。

---

## 回滾

```powershell
vercel rollback
```

或在 Vercel Dashboard → Deployments → 點選舊版本 → Promote to Production。
