# WeddingDoor

> 為你推開婚禮的那扇門
> An online wedding-planning platform for Taiwanese couples.

免註冊、免費、為訂婚 / 結婚雙場活動、紅包帳本、圓桌排位、農曆吉日設計。

---

## 目錄

- [快速啟動](#快速啟動)
- [架構與技術棧](#架構與技術棧)
- [PWA · 手機 App 體驗](#pwa--手機-app-體驗)
- [部署到 Vercel](#部署到-vercel)
- [專案結構](#專案結構)
- [模組狀態總覽](#模組狀態總覽)
- [Changelog（依工作階段）](#changelog依工作階段)
- [資料模型](#資料模型)
- [設計理念](#設計理念)

---

## 快速啟動

需要 Node.js 20+ 與 Docker。

```powershell
npm install
docker compose up -d            # 啟動本機 Postgres
npx prisma migrate dev          # 套用 schema
npm run dev                     # 啟動 dev server (http://localhost:3000)
```

### 重新產生 icon 與 splash screens

如果你改了 `public/icon-source.svg` 或品牌色彩，重新跑 icon / splash 產生器：

```powershell
node scripts/build-icons.mjs    # PWA / iOS icon 各尺寸
node scripts/build-splash.mjs   # iPhone / iPad launch screens
```

產出檔案：`public/icon-*.png`、`public/apple-touch-icon.png`、`public/favicon-*.png`、`public/splash/*.png`。

---

## 架構與技術棧

| 類別 | 選擇 |
|------|------|
| Framework | Next.js 16（App Router + Turbopack） |
| Language | TypeScript（strict） |
| UI | React 19 + Tailwind CSS v4（custom theme） |
| Database | PostgreSQL 16 + Prisma 6 |
| Fonts | Fira Sans + Cormorant Garamond + Noto Sans/Serif TC |
| Tokens | `nanoid`（無法猜的 edit / view / RSVP URL） |
| QR | `qrcode`（分享連結） |
| 農曆 | `lunar-typescript` |
| Validation | `zod` |

**設計系統**：奶油白 `#fbf8f4` 為底，搭配玫瑰粉 `#d3577a`、羅蘭紫 `#8a4d96`、燙金 `#b48f4a`、翠玉綠 `#4a8d72`。

---

## PWA · 手機 App 體驗

WeddingDoor 是一個 **PWA (Progressive Web App)** — 使用者可以從手機瀏覽器直接「加入主畫面」當成 App 使用。和 App Store 下載的差別：

- ✅ **不必過 App Store 審核** — 改網頁，使用者下次打開 app 自動更新
- ✅ **不占太多儲存空間** — 比一般 native app 小 90%
- ✅ **離線可看** — 已造訪頁面有 service worker 快取
- ✅ **獨立 app 視窗** — 從桌面開不會看到瀏覽器工具列

### PWA 架構

| 檔案 | 用途 |
|---|---|
| `public/manifest.json` | App 元資料：名稱、icon、theme color、桌面 shortcuts |
| `public/icon-*.png` | 各尺寸 icon（192/512/maskable + apple-touch + favicon） |
| `public/splash/*.png` | iOS launch screens（iPhone 8 ~ 15 Pro Max、iPad mini ~ Pro 12.9） |
| `src/app/sw.ts` | Service Worker（Serwist），runtime cache + offline fallback |
| `src/app/offline/page.tsx` | 離線時的 fallback 頁面 |
| `src/components/site/install-prompt.tsx` | 浮動安裝橫幅（iOS / Android 自動偵測） |
| `src/components/site/apple-splash-links.tsx` | iOS splash screen `<link>` 注入 |
| `src/app/(marketing)/install/page.tsx` | 對外使用者的「如何加入主畫面」教學頁 |
| `next.config.ts` | Production build 時透過 `@serwist/next` 注入 service worker |

Dev 模式下 service worker **不會註冊**（避免和 Turbopack hot-reload 衝突）。
Production build 必須用 webpack 才能產生 service worker（`npm run build` 已自動加上 `--webpack`）。

### 測試 PWA 安裝

#### 1. 桌面瀏覽器（最容易測）

```powershell
npm run build                 # 自動 next build --webpack，產生 public/sw.js
npm start                     # http://localhost:3000
```

在 **Chrome / Edge** 中打開，網址列最右側會出現「安裝」icon（看起來像一台小電腦加上下載箭頭），點下去就會變成獨立桌面 app（在 `chrome://apps` 中能找到）。

#### 2. 手機（iOS / Android）

⚠️ **iOS 與 Android 都要求 HTTPS** — `localhost` 不算（iOS Simulator 例外，但實機不行）。三種方法：

**方法 A：Deploy 到 Vercel（最快，5 分鐘）**
```powershell
npm i -g vercel
vercel                        # 跟著指示
# 完成後會給你 https://your-app.vercel.app
```

**方法 B：Cloudflare Tunnel（不需 deploy，把 localhost 直接 expose 為 HTTPS）**
```powershell
# 一次性安裝
winget install --id Cloudflare.cloudflared

# 開 tunnel（會給你一個 https://random.trycloudflare.com URL）
cloudflared tunnel --url http://localhost:3000
```

**方法 C：ngrok**
```powershell
winget install ngrok
ngrok http 3000               # 會給你 https://abc.ngrok-free.app
```

拿到 https URL 後，用**手機**打開（記得用 Safari for iOS）。

#### 3. iOS 安裝步驟（給最終使用者）

1. 用 **Safari** 開網站（**不能用 Chrome 或 LINE 內建瀏覽器**）
2. 點工具列 ⬆︎ 分享按鈕
3. 往下捲找「**加入主畫面**」
4. 改名稱（預設「WeddingDoor」） → 確認 → 桌面就有囍圖示

#### 4. Android 安裝步驟（給最終使用者）

1. 用 **Chrome / Samsung Internet** 開網站
2. Chrome 會自動在首次造訪後幾分鐘內跳出「加入主畫面」橫幅
3. 或從右上選單「︙」 → 「加到主畫面」 / 「安裝應用程式」
4. 確認名稱 → 安裝 → 桌面立刻有圖示

### 重新產生 icon set

只要改了 `public/icon-source.svg`（或品牌色），重新跑 generator：

```powershell
node scripts/build-icons.mjs    # 7 個 icon 變體
node scripts/build-splash.mjs   # 12 個 iOS launch screen
```

需要 `sharp`（已在 devDependencies）。

### Lighthouse PWA 檢查

在 Chrome DevTools → Lighthouse → PWA → 「Generate report」。應該看到：
- ✅ Manifest 完整
- ✅ Service Worker 已註冊
- ✅ Installable
- ✅ Apple Touch Icon 存在

如果失敗，常見原因：
- 在 dev 模式跑（service worker 已禁用）→ 用 `npm run build && npm start`
- HTTPS 沒設定 → 用 Cloudflare Tunnel 或 ngrok

### 未來規劃

- [ ] Web Push API（婚禮日倒數提醒、賓客 RSVP 通知）
- [ ] Background sync（離線時送的表單，連線後自動補送）
- [ ] App Store 上架（需轉 Capacitor 包殼 + Mac + Apple Developer 帳號）

---

## 部署到 Vercel

完整步驟見 [`DEPLOY.md`](./DEPLOY.md)。摘要：

```powershell
# 1. 準備 Postgres（Vercel Postgres / Neon / Supabase 三選一）
# 2. 套用 schema
$env:DATABASE_URL = "postgresql://...prod..."
npx prisma migrate deploy

# 3. 安裝 + 登入 Vercel CLI
npm i -g vercel
vercel login

# 4. 設環境變數
vercel env add DATABASE_URL production
vercel env add NEXT_PUBLIC_SITE_URL production
# (optional) R2_* 5 個變數

# 5. Deploy
vercel --prod
```

需要的 env vars（詳見 `.env.example`）：
- `DATABASE_URL` — Postgres connection string（必要）
- `NEXT_PUBLIC_SITE_URL` — 例如 `https://weddingdoor.tw`（必要）
- `R2_*` — Cloudflare R2 5 個變數（production 必要，否則照片上傳會失敗）

**已知限制（Vercel serverless）**：
- 即時 SSE 不會跨 instance 工作（每個 serverless instance 各有 in-memory map），未來可換 Vercel KV / Upstash 改善
- 檔案上傳必須走 R2（serverless 檔案系統是唯讀的）

---

## 專案結構

```
src/
├── app/
│   ├── (marketing)/        # 公開行銷頁（首頁 + 14 個功能頁 + 習俗頁 + 廠商入駐）
│   ├── api/projects/       # POST /api/projects — 建立婚禮空間
│   ├── project/create/     # 建立新空間表單
│   ├── p/[token]/          # 編輯模式
│   │   ├── guests/         # 賓客名單
│   │   ├── budget/         # 預算試算
│   │   ├── gifts/          # 紅包 / 禮金帳本
│   │   ├── checklist/      # 籌備清單
│   │   ├── timeline/       # 當日流程
│   │   ├── seating/        # 桌位圖
│   │   ├── website/        # 公開婚禮網站編輯器
│   │   ├── share/          # 分享 + QR code
│   │   └── settings/       # 基本資料
│   ├── p/v/[token]/        # 唯讀模式
│   ├── r/[rsvpToken]/      # 公開 RSVP 表單（per-guest secret link）
│   └── w/[slug]/           # 公開婚禮網站（給賓客看的）
├── components/
│   ├── site/               # marketing header/footer/feature-landing
│   ├── project/            # 專案 shell（編輯模式內部 nav）
│   ├── ui/                 # button, card, input
│   └── website/            # 公開婚禮網站元件（countdown, public-nav）
├── lib/
│   ├── db.ts               # Prisma client singleton
│   ├── tokens.ts           # nanoid alphabets
│   ├── utils.ts            # cn, formatTWD, formatDateTW, formatLunarDate
│   ├── project.ts          # 建立 + 取得專案，含預設種子資料
│   ├── guests.ts           # 賓客 CRUD + 統計
│   ├── budget.ts           # 預算分類 + 項目 CRUD + 總計
│   ├── gifts.ts            # 紅包帳本 + lucky-amount 檢查
│   ├── schedule.ts         # 清單 + 流程表 CRUD
│   ├── seating.ts          # 桌位 + 座位 + assign
│   ├── rsvp.ts             # RSVP token 查找 + 寫回名單
│   └── website.ts          # 公開網站內容 schema + 主題色票
├── messages/zh-TW.ts       # 全站文案字典（原創繁體中文）
└── prisma/schema.prisma    # 21 個 model + 12 個 enum
```

---

## 模組狀態總覽

| # | 模組 | 路由 | 狀態 |
|---|------|------|------|
| 1 | 行銷網站 (14 頁) | `/`, `/tools`, `/guest-list`, … | ✅ |
| 2 | 台灣婚禮習俗速查 | `/customs` | ✅ |
| 3 | 廠商入駐說明 | `/business` | ✅ |
| 4 | 建立婚禮空間 | `/project/create` + `/api/projects` | ✅ |
| 5 | 專案儀表板 | `/p/[token]` | ✅ |
| 6 | 唯讀模式 | `/p/v/[token]` | ✅ |
| 7 | 賓客名單 | `/p/[token]/guests` | ✅ 完整 CRUD |
| 8 | 預算試算 | `/p/[token]/budget` | ✅ 完整 CRUD |
| 9 | 紅包 / 禮金帳本 | `/p/[token]/gifts` | ✅ 雙向帳本 + 禁忌提示 |
| 10 | 籌備清單 | `/p/[token]/checklist` | ✅ 完整 |
| 11 | 當日流程 | `/p/[token]/timeline` | ✅ 完整 + 列印 |
| 12 | 桌位圖 | `/p/[token]/seating` | ✅ 多桌 + 座位指派 + 葷素警告 |
| 13 | 線上 RSVP | `/r/[rsvpToken]` | ✅ 公開回函 + 寫回名單 |
| 14 | 分享 + QR | `/p/[token]/share` | ✅ |
| 15 | 專案設定 | `/p/[token]/settings` | ✅ |
| 16 | 婚禮網站編輯器 | `/p/[token]/website` | ✅ 8 個分頁全部完成 |
| 17 | 公開婚禮網站 | `/w/[slug]` | ✅ Hero + 故事 + 資訊 + 地點 + 相簿 + 回函 + 留言板 |
| 18 | 喜宴菜單編輯 | `/p/[token]/menu` | ✅ 多場次分頁 + 列印 |
| 19 | 相簿（含上傳） | `/p/[token]/photos` | ✅ URL 模式（檔案上傳待 S3） |
| 20 | 筆記 | `/p/[token]/notes` | ✅ 雙欄編輯器 + 自動儲存 |
| 21 | 廠商搜尋 | `/vendors/search` | ✅ 16 類別 + 4 區域篩選 + 31 家種子資料 |

---

## Changelog（依工作階段）

### 第十六批 · 拖曳式婚禮流程圖 + 多視圖切換（P1）

把整個婚禮籌備變成一張可以拖、可以連、可以縮放的「節點圖」，並提供另外兩種視圖（看板 / 日曆）讓不同習慣的人都能用同一份資料。

新增：
- `src/lib/flow-builder.ts` — 純函式 `buildFlow(sources)`，從現有的 events / checklist / budgetCats / members / timeline + 已存的節點位置，自動派生 React Flow 用的 `nodes[]` + `edges[]`。
  - 節點型別：milestone（六邊形里程碑）、task（矩形任務）、decision（菱形決策）、budget（金額圓圈）、person（頭像）、reminder（虛線提醒）。
  - 邊自動連線：訂婚 → 結婚 → 歸寧 主鏈、同分類 checklist 串連、各分類最後一項回連結婚日。
- `src/lib/flow-layout.ts` — 用 `dagre` 算 LR 排版，回傳 `Map<id, {x,y}>`。
- `src/app/p/[token]/flow/` — 流程圖主頁
  - `nodes/index.tsx` — 6 個節點 React 元件，依 `data.tone` 上色（rouge/plum/gold/jade/ink）
  - `flow-canvas.tsx` — React Flow 畫布，含 MiniMap、Controls、拖曳即存（80ms debounce）、「整理畫面」一鍵自動排版、「重設位置」清空儲存
  - `actions.ts` — `saveNodePositionAction` / `saveLayoutAction` / `resetLayoutAction` / `setPreferredViewAction`
- `src/app/p/[token]/kanban/` — 三欄看板（未開始 / 進行中 / 已完成），自動把逾期項目歸到「進行中」
- `src/app/p/[token]/calendar/` — 月曆視圖，prev/next 月份切換，event + checklist 雙來源
- `src/app/p/[token]/view-switcher.tsx` — 4 種視圖切換 pill（流程圖 / 清單 / 看板 / 日曆）

Schema 變更：
- 新增 `FlowNodePosition` model（per-project 儲存使用者拖曳後的節點位置）
- `Project.preferredView` 欄位（記住使用者偏好的視圖）

→ 同一份資料 4 種看法：愛圖形的人用流程圖、習慣 todo 的用看板、長輩用清單、行事曆派用日曆。

→ 流程圖支援拖曳/縮放/MiniMap/連線/自動排版/位置永久儲存，不需登入即可協作（拖完隔天回來位置還在）。

→ 看板自動把「已過 due 但未完成」的歸到進行中欄，符合人類「過期就是還在做」的直覺。

→ 因為流程圖節點是從現有 events / checklist / budget / members **派生**的（不是另外存一份），原本的清單頁、預算頁、賓客頁改了東西，回流程圖就會自動反映，不會資料分裂。

---

### 第十五批 · 婚禮性格測驗 Wizard + 自動預填（Phase A）

在建立婚禮專案前，先讓使用者跑一個 14 題、3 分鐘的「婚禮性格測驗」，結束時產出「婚禮性格卡」（6 種原型：經典傳統派 / 極簡現代派 / 戶外輕奢派對型 / 海外婚禮型 / 公證+補請型 / 純儀式無宴客型），然後依答案自動預填整個專案。

新增：
- `src/lib/wizard.ts` — 14 題分 4 大類（基本資訊 / 結構性決策 / 風格偏好 / 資源條件），含 branching `skip` 邏輯。
  - `calculatePersonality(answers)` 依答案決定性格原型
  - `buildPrefillPlan(answers)` 純函式，回傳要塞進 createProject 的 events / budget / checklist / 估計人數 / 婚期
- `src/app/project/wizard/` — Wizard 路由
  - `wizard-client.tsx` — intro → asking → result 三段式狀態機
  - 進度條 + 預期剩餘時間（「剩 X 分鐘」比「剩 X 題」更有感）
  - localStorage `wd_wizard_answers_v1` 中斷可續填
  - 每題附「為什麼問這個？」提示
  - 結束產出可分享的「婚禮性格卡」
- `src/app/p/[token]/personality-banner.tsx` — 專案主頁的性格 banner，4 種色調對應不同原型

Schema 變更：
- `Project.wizardData JSON` — 完整保存 wizard 答案
- `Project.weddingPersonalityKey` — 性格原型 key
- `Project.estimatedGuests` / `estimatedBudgetTwd` / `weddingDate` — 從 wizard 萃取的關鍵欄位

行為變更：
- 首頁 hero / header / `/projects` 的「建立婚禮專案」按鈕全部 default 指向 `/project/wizard`
- 「直接建立空白專案」連結保留在 wizard intro 頁面，沒人被強迫填問卷
- `createProject` 收到 `wizardAnswers` 時：自動依性格替換 default events / budget split / 加上對應 checklist addon、建立性格 note

→ 6 種性格原型 + 預算分配建議 + 提醒項目，幫你少踩雷。

→ 完整保留「不填問卷直接建專案」的入口，舊使用者體驗不受影響。

---

### 第十四批 · 法務 + SEO 補洞

把 footer 一直連著的 404 連結補齊，順便加上 SEO 基本盤與 OG 社群分享卡。

新增：
- `/privacy` — 隱私權政策（11 個區塊 + 目錄錨點）。涵蓋蒐集資料、儲存方式、保留期限、使用者權利、Cookie 說明、未成年保護
- `/terms` — 服務條款（9 個區塊）。涵蓋免費/匿名/帳號模式、使用者內容所有權、禁止用途、第三方服務、免責、台灣準據法
- `src/app/sitemap.ts` — 動態 sitemap，包含 23 個 static 路由 + 廠商詳細頁；環境變數 `NEXT_PUBLIC_SITE_URL` 控制 base URL
- `src/app/robots.ts` — 開放索引主要頁面，封鎖 `/p/`、`/r/`、`/invite/`、`/upload/`、`/w/`、`/projects` 等 token 路徑
- `src/app/opengraph-image.tsx` + `src/app/twitter-image.tsx` — 用 Next 13+ ImageResponse API 動態產生 1200×630 OG / Twitter 預覽卡，含品牌漸層、囍 logo、tagline，社群貼連結會自動帶圖

→ Footer 4 個連結 `/privacy` `/terms` `/install` 全部接好，不再有 404。
→ Google / Bing 可以正確爬到所有公開頁，私人 token 路徑不被索引。
→ LINE / Messenger / Twitter 分享連結都會自動顯示精美卡片預覽。

---

### 第十三批 · PWA（手機 App 體驗）

把網站包裝成可以「加入主畫面」的 Progressive Web App。**不需要過 App Store、不需要 Mac、不需要 Apple Developer 帳號**。改 web → 手機 app 自動跟著更新。

新增的東西：
- `public/manifest.json` — PWA 元資料 + 桌面長按 shortcuts（我的專案 / 建立 / 廠商）
- `public/icon-source.svg` — 囍 logo + 漸層紅底，可隨時編輯重新產出 icon set
- `scripts/build-icons.mjs` — 用 sharp 把 SVG 轉成 7 個 icon 變體（192/512/maskable/apple-touch/favicon × 2）
- `scripts/build-splash.mjs` — 產出 12 個 iOS launch screens（iPhone 8 ~ 15 Pro Max、iPad mini ~ Pro 12.9）
- `src/app/sw.ts` — Serwist service worker（navigation preload、runtime cache、offline fallback）
- `src/app/offline/page.tsx` — 離線時的 fallback 頁
- `src/components/site/install-prompt.tsx` — 浮動安裝橫幅（iOS Safari 與 Android Chrome 各自的提示）
- `src/components/site/apple-splash-links.tsx` — 各裝置 splash `<link>` 注入
- `src/app/(marketing)/install/page.tsx` — 對外使用者的詳細安裝教學
- Layout meta tags：theme-color、apple-mobile-web-app-title、viewport-fit=cover、manifest 連結

調整：
- `package.json`：build 改用 `next build --webpack`（Serwist 需要 webpack，dev 仍是 Turbopack）
- `next.config.ts`：只在 production 包 `@serwist/next`，dev 模式維持 Turbopack 體驗
- `.gitignore`：把 `public/sw.js` 排除（每次 build 自動產生）
- 行銷站 footer 加「📱 加入主畫面」連結

決策：先做 PWA，不做 iOS native app。等 PWA 有實際使用者反饋，再評估是否上 App Store（屆時可用 Capacitor 包殼，95% 程式碼共用）。

---

### 第十二批 · 帳號系統（保留匿名連結模式）

新人可以**選擇**註冊帳號把所有專案綁到一個 Email 下，但匿名「靠連結」模式完全保留 — 兩種方式並存。

新增的東西：
- `User` / `UserSession` 兩個 Prisma model，`Project.ownerId` 可選欄位
- `src/lib/auth.ts` — bcrypt 密碼雜湊、Cookie + DB session、`getCurrentUser` / `requireUser`
- `/register`、`/login`、`/api/auth/logout` 三個路由
- `/projects` — 登入後看到所有自己的婚禮專案 + 認領舊匿名專案功能
- 行銷站 header 動態顯示登入狀態
- 專案工作台右上角顯示登入使用者頭像 + 回我的專案連結

新建立的專案如果使用者是登入狀態，會自動帶上 `ownerId`，否則維持完全匿名（只能靠 secret URL 存取）。

---

### 第十一批 · 一次補齊七個主要功能缺口

對照 planning.wedding 列出的主要差距，一次處理完。

#### 1. CSV 匯入匯出（賓客名單）
- `src/lib/csv.ts`：自製簡易 CSV 解析（支援引號內逗號、跳脫雙引號、BOM）
- `src/lib/guest-csv.ts`：賓客欄位 ↔ CSV 雙向映射，含中文 / 英文欄位別名匹配
- `GET /api/p/[token]/guests/csv`：匯出（含 UTF-8 BOM 給 Excel）
- `POST /api/p/[token]/guests/csv`：匯入（multipart 或 raw body）
- 賓客名單頁右上角加入「匯入 CSV / 匯出 CSV」按鈕，含錯誤回報
- 不存在的家族會自動建立

#### 2. 桌號卡 / 座位卡 / 迎賓海報列印
- `/p/[token]/seating/print?kind=table-cards|place-cards|welcome` 三合一列印頁
- **桌號卡**：A4 一張一桌，胭脂紅大號 + 該桌賓客名單 + 燙金雙邊框
- **座位卡**：A4 一頁 8 張，每張含愛心 + 賓客名 + 桌號
- **迎賓海報**：A4 雙欄列出所有賓客 → 桌號，方便入口張貼
- `print.css` 含 `@page` 規則 + page-break 控制 + 列印工具列隱藏

#### 3. 婚禮邀請函（Save-the-dates 等價物）
- `/invite/[rsvpToken]` 公開的單頁邀請卡（noindex）
- 包含：對賓客的稱呼、couple names、所有活動（含日期/時間/場地）、倒數
- 兩顆 CTA：「我來回覆出席」（連到 `/r/[rsvpToken]`）+ 「看完整婚禮資訊」
- 直接套用該專案的 themeColor + coverPhoto
- 新人複製這個連結傳到 LINE / Email 給賓客就是「客製化邀請」

#### 4. 婚禮網站多版型主題（classic / modern / garden）
- Project 加 `themeStyle` 欄位（migration `theme_style`）
- 三個 CSS 變體在 `globals.css`：
  - **classic** 經典 — 預設，serif 序體 + 囍 + 菱形分隔（現有設計）
  - **modern** 簡約 — 無襯線 + 純白背景 + 細線分隔
  - **garden** 花園 — 翠玉色調 + ♡ 取代菱形
- 編輯頁的「設定」分頁加入 3 張 thumbnail 的版型選擇器
- 公開站根 div 套用 `wd-theme-${style}` 類，CSS 變體自動生效

#### 5. 賓客掃 QR 上傳照片
- Project 加 `guestUploadToken`（unique）+ `guestUploadEnabled`（migration `guest_uploads`）
- `/upload/[uploadToken]` 公開上傳頁：拖曳 + 進度條 + 必填稱呼
- `POST /api/upload/[uploadToken]`：免 token 上傳；照片自動 `isPublic=false`、`uploadedBy=賓客名`
- 編輯頁的「相簿」加入：開啟 / 關閉上傳開關 + QR Code + 複製連結
- 一鍵重新產生連結（舊連結立即失效）
- 待審核照片數顯示在標題列提醒新人

#### 6. 即時協作（SSE）
- `src/lib/realtime.ts`：簡易 in-memory pub/sub（適合單 process dev；正式部署可換 Redis）
- `GET /api/p/[token]/events`：SSE stream，含 25 秒 heartbeat、abort 自動清理
- `<RealtimeSync>` client component 掛在所有 `/p/[token]` 頁面的 shell，連線 SSE 後 throttled 觸發 `router.refresh()`
- `guests/actions.ts` + `seating/actions.ts` 的伺服器動作加 `notifyProject` 呼叫
- 兩人同時編輯時，一邊改完另一邊自動拉到最新資料

#### 7. 拖曳式桌位圖
- 加入 `<SeatingCanvas>` 視覺檢視 — 1200×800 虛擬畫布 + grid 圖樣 + 主舞台提示
- 桌子依 `SeatingTable.x / y` 絕對定位，圓桌渲染為圓形、方/長桌為矩形、主桌為粉紅膠囊
- Pointer events 拖曳：`onPointerDown / Move / Up` + `setPointerCapture`，桌子座標即時 optimistic 更新
- 放開後 `moveTableAction` 寫回資料庫；經由 SSE 通知其他編輯者
- 點選桌子：右側顯示該桌座位的指派下拉（與 list view 一致）
- 「自動排版」按鈕：主桌置頂中、其他桌依 5×N 網格自動排
- `<SeatingTabs>`：頂部分頁切換「視覺檢視」/「清單檢視」，list view 保留原有的新增 / 編輯功能

#### 新增 / 修改檔案總表
```
src/lib/csv.ts                                           (NEW)
src/lib/guest-csv.ts                                     (NEW)
src/lib/realtime.ts                                      (NEW)
src/lib/seating.ts                                       (+ moveTable, autoLayoutTables)
src/lib/website.ts                                       (+ ThemeStyle, THEME_STYLES)

src/app/api/p/[token]/guests/csv/route.ts                (NEW)
src/app/api/p/[token]/events/route.ts                    (NEW SSE)
src/app/api/upload/[uploadToken]/route.ts                (NEW guest upload)

src/app/p/[token]/guests/csv-buttons.tsx                 (NEW)
src/app/p/[token]/photos/guest-upload-actions.ts         (NEW)
src/app/p/[token]/photos/guest-upload-share.tsx          (NEW)
src/app/p/[token]/seating/print/page.tsx                 (NEW)
src/app/p/[token]/seating/print/print.css                (NEW)
src/app/p/[token]/seating/seating-canvas.tsx             (NEW drag-drop)
src/app/p/[token]/seating/seating-tabs.tsx               (NEW view toggle)

src/app/invite/[rsvpToken]/page.tsx                      (NEW invitation)
src/app/upload/[uploadToken]/page.tsx                    (NEW guest upload UI)
src/app/upload/[uploadToken]/guest-upload-client.tsx     (NEW)

src/components/project/realtime-sync.tsx                 (NEW)

src/app/p/[token]/website/settings-section.tsx           (theme picker)
src/app/p/[token]/website/editor.tsx                     (pass themeStyle)
src/app/p/[token]/website/page.tsx                       (read themeStyle)
src/app/p/[token]/website/actions.ts                     (save themeStyle)
src/app/w/[slug]/page.tsx                                (apply wd-theme-* class)
src/app/globals.css                                      (theme variants)
src/app/p/[token]/seating/page.tsx                       (use SeatingTabs)
src/app/p/[token]/seating/actions.ts                     (+ moveTableAction, autoLayoutAction, notifyProject)
src/app/p/[token]/guests/actions.ts                      (+ notifyProject)
src/app/p/[token]/guests/page.tsx                        (+ CsvButtons)
src/app/p/[token]/photos/page.tsx                        (+ GuestUploadShare, pending 提示)
src/components/project/shell.tsx                         (+ <RealtimeSync>)
prisma/schema.prisma                                     (+ themeStyle, guestUploadToken, guestUploadEnabled)
```

---

### 第十批 · 品牌更名 WeddingDoor

從「結婚啦」改為 **WeddingDoor**，定調更具國際感、同時保留中文情感。

- **品牌名**：WeddingDoor（取代 結婚啦）
- **主標 slogan**：「為你推開婚禮的那扇門」
- **副標 positioning**：「免註冊・免費・線上即時協作的台灣婚禮籌備平台」
- 字典結構 `brand` 拆成三個欄位：
  - `name` — 品牌名（用於 logo、navbar、SEO title）
  - `tagline` — 短 slogan（用於 hero pill、SEO title 接續）
  - `positioning` — 長定位文（用於 footer、行銷頁副標）
- 視覺保留 **囍 logo**：雖然品牌名走 Door 路線，
  但囍字仍是台灣婚禮最具識別的文化符號。
  品牌名以 Cormorant Garamond serif 呈現，與囍字並列產生中英文對話。

#### 更新檔案
```
src/messages/zh-TW.ts             (brand 區塊 + trust title + footer copyright)
src/components/site/footer.tsx    (改用 brand.positioning 而非 tagline)
src/components/project/shell.tsx  (header 品牌名)
src/app/w/[slug]/page.tsx         (公開站頁尾「用 WeddingDoor 籌備這場婚禮」)
README.md                         (標題 + 描述)
```

---

### 第九批 · 菜單列印版型 + 真實檔案上傳

針對既有兩個模組做細部加強。

#### 菜單列印版型 — A4 仿喜帖卡片
- 新增 `/p/[token]/menu/print?e=WEDDING` 專屬列印頁
- 設計：奶油米黃紙底 + 燙金雙重邊框 + 胭脂紅囍字 crest（兩側細線分隔）
- 排版：標題（活動名）／新人名字（serif，斜體 &amp; 連接符）／日期·場地／菱形分隔
- 12 道菜以 **雙欄卡片**（A4）或 **單欄細長**（兩種版型可切換）呈現
- 每道菜：胭脂紅編號 + 菜名 + 描述 + 素食 / 過敏徽章
- 結尾：菱形分隔 + 「感謝您的祝福　與我們同享喜悅」+ 新人敬上
- 列印按鈕（自動觸發 `window.print()`）或預覽按鈕（新分頁打開）
- A4 portrait，`@page` 規則設定零邊距讓卡片完整輸出
- 手機版自動縮排（縮成單欄）
- 編輯頁的「列印菜單」按鈕在新分頁開啟並自動跳出列印對話框

#### 真實檔案上傳（Cloudflare R2 + 本機 fallback）
- 新增 `src/lib/storage.ts` 圖片儲存抽象層：
  - 偵測 5 個 `R2_*` 環境變數，齊全時走 R2，否則 fallback 寫到 `public/uploads/{projectId}/`
  - 檔案類型白名單：JPG / PNG / WEBP / GIF / HEIC / HEIF
  - 單檔上限 12 MB
  - 檔名清理（normalize、字元白名單、長度限制）+ nanoid 前綴防衝突
- 新增 `POST /api/p/[token]/upload`：
  - multipart/form-data 接收 `file` + 選填 `caption / eventType / isPublic`
  - Token 驗證、檔案大小 / MIME 檢查、錯誤碼回傳
  - 上傳成功後建立 Photo 紀錄並回傳 JSON
- 新增 `src/components/photos/upload-zone.tsx` 客戶端元件：
  - 拖曳區 + 點選檔案按鈕（multiple）
  - 每個檔案獨立進度條（XHR upload.onprogress）
  - 上傳前可設定 `eventType` + 公開 / 私密
  - 完成後 `router.refresh()` 讓相簿即時顯示
  - 失敗時顯示對應錯誤（檔案過大、不支援的類型、網路錯誤）
- 編輯頁顯示目前儲存模式（pill 標籤）：
  - `R2`（綠）— 表示已正確設定 Cloudflare R2
  - `本機 /uploads/`（灰）— 表示走 fallback
- `.env.example` 加入 5 個 R2 變數的設定說明與步驟
- `.gitignore` 加入 `public/uploads/` 排除上傳檔案進版控

#### 設定 Cloudflare R2 的步驟（給使用者）
1. Cloudflare 後台建立 R2 bucket（例：`wedding-tw-photos`）
2. R2 → Manage API Tokens 建立 token，授權該 bucket 讀寫
3. Bucket 設定 → Public access 啟用 R2.dev URL 或綁定自訂網域
4. 把 `R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET_NAME / R2_PUBLIC_URL` 填入 `.env`
5. 重啟 dev server，相簿頁的儲存模式徽章會自動變成綠色 `R2`

#### 新增 / 修改檔案
```
src/lib/storage.ts                                       (NEW)
src/app/api/p/[token]/upload/route.ts                    (NEW)
src/app/p/[token]/menu/print/page.tsx                    (NEW)
src/app/p/[token]/menu/print/print.css                   (NEW)
src/app/p/[token]/menu/print/print-trigger.tsx           (NEW)
src/components/photos/upload-zone.tsx                    (NEW)
src/app/p/[token]/photos/page.tsx                        (加入 UploadZone)
src/app/p/[token]/menu/menu-editor.tsx                   (改連到 print 頁)
.env.example                                             (新增 R2 變數)
.gitignore                                               (排除 public/uploads/)
package.json                                             (新增 aws-sdk)
```

---

### 第八批 · 喜宴菜單 / 筆記 / 相簿 / 廠商搜尋

四個剩餘模組一次完成，至此整個應用所有模組都可用。

#### 喜宴菜單 `/p/[token]/menu`
- 依活動分頁（結婚 / 訂婚 / 茶會 / 歸寧 / 其他），各場可有獨立菜單
- 每道菜：菜名、描述、是否素食、過敏標註
- 上下移、編輯、刪除
- **列印模式**：點「列印菜單」進入專屬版型（囍 + 新人名 + 編號 + 菜名 + 描述）
- 自動加 `01 / 02 / 03 …` 序號徽章
- 檔案：`src/lib/menu.ts`、`menu/actions.ts`、`menu/menu-editor.tsx`

#### 筆記 `/p/[token]/notes`
- 左側清單（依更新時間排序）+ 右側編輯區
- 標題 + 大型文字內容（最多 50K 字元）
- onBlur 自動儲存；右上角顯示「● 未儲存 / ✓ 已儲存」狀態
- 一鍵新增空白筆記、刪除確認
- 檔案：`src/lib/notes.ts`、`notes/actions.ts`、`notes/notes-editor.tsx`

#### 婚禮相簿 `/p/[token]/photos`
- 內部相簿（Photo 表）— 與婚禮網站 album 區分（前者收所有原始，後者是公開精選）
- 加入方式：單張表單（URL + 說明 + 場次 + 公開）或批次貼網址（一行一個 URL）
- 篩選器：全部 / 公開 / 私密 / 各活動類型
- 卡片即時編輯說明（Enter 儲存 / Esc 取消）
- 一鍵切換「公開於婚禮網站」徽章
- 刪除確認
- 檔案：`src/lib/photos.ts`、`photos/actions.ts`、`photos/photo-gallery.tsx`
- 註：實體檔案上傳需 S3 / R2 設定，列為下一版工作

#### 廠商搜尋 `/vendors/search` + `/vendors/[id]`
- 16 種類別、4 大區域 + 縣市篩選、關鍵字搜尋
- 搜尋頁：卡片網格（含縮圖、類別徽章、價位、精選標示）
- 詳情頁：完整介紹、聯絡方式（電話 / Email / 官網）
- Seeder 餵入 31 家虛構廠商（涵蓋全台 + 各類別 + 精選混搭）
- 檔案：`src/lib/vendors.ts`、`vendors/search/page.tsx`、`vendors/[id]/page.tsx`

---

### 第七批 · 婚禮網站視覺與動畫打磨

針對公開婚禮網站 `/w/[slug]` 做整體視覺 polish，重點在字級層級、捲動動畫、版型節奏。

#### 字級（Typography）
- Hero couple names：手機 `2.2rem` → 桌機 `3.6rem`，加大斜體 `&` 連接符
- 行高調整：中文段落改用 `leading-[1.95]`（中文間距比英文更需呼吸感）
- 字距：英文 eyebrow `tracking-[0.35em]` → `[0.45em]`；hero 副文字加 `tracking-wide`
- 標題層級：Section H2 改為 `2.1rem / 2.6rem / 2.9rem` 三段響應式，含 `leading-[1.15]` + `tracking-tight`
- Chapter / 卡片標籤改用統一的 `.wd-ornament` 樣式（前後加灰線符號）
- 倒數計時 cell 加 `tabular-nums` + 雙標籤（"Days · 天"），避免數字跳動時寬度抖動

#### 動畫（Animations）
全部在 `globals.css` 集中定義 keyframes，並尊重 `prefers-reduced-motion`。

- `wd-fade-up` / `wd-fade-in` — 基本進場動畫（cubic-bezier 自然緩動）
- `wd-stagger` — Hero 內元素 staggered 進場（囍 → eyebrow → 名字 → 日期 → 倒數 → 介紹 → CTA → 捲動指示）
- `wd-reveal` — 捲動進入視窗時 fade-up；用 `<Reveal>` client component 套用 IntersectionObserver
- `wd-hero-bg` — 封面照進場 30 秒 ken-burns 緩慢放大 (8%)
- `wd-scroll-indicator` — Hero 底部的下捲提示，垂直微浮動 + 透明度變化
- `wd-countdown-tick` — 秒數變化時的小幅 scale + 透明度過渡（透過 React `key` 觸發重新動畫）
- 卡片 hover：`translate-y-0.5` + 圖片 `scale-1.07`（相簿）/ `scale-1.04`（故事章節）
- 全站 `html { scroll-behavior: smooth }`，nav 錨點切換絲滑

#### 版型（Layout）
- 區塊 padding 加大：`py-20` → `py-24 sm:py-32`
- Hero 高度 `min-h-[min(90vh,720px)]` → `min-h-[min(95vh,780px)]`
- 新人故事章節間距：`space-y-16` → `space-y-20 sm:space-y-28`
- 章節照片從 `4:3` 改為 `4:5` 直幅（更適合婚紗照）
- 事件卡片內距 `p-8` → `p-7 sm:p-9`、`dl space-y-3` → `space-y-4`
- 統一 SectionHeading 模式：眉題 ornament + 大標 + 介紹文 + 裝飾性 ●◆● 點陣
- Footer 改為三層：囍 / couple names / 日期 / brand line（更像收尾儀式）

#### 新增元件 / 修改檔案
```
src/components/website/reveal.tsx              (NEW — IntersectionObserver 包裝)
src/components/website/section-heading.tsx     (NEW — 統一的 eyebrow + title pattern)
src/components/website/countdown.tsx           (重寫 — 雙標籤、tabular-nums、tick 動畫)
src/components/website/public-nav.tsx          (已支援 scroll-behavior smooth)
src/app/w/[slug]/page.tsx                      (整體重構 + Reveal 包裝 + SectionHeading)
src/app/globals.css                            (新增 8 個 @keyframes + utility 類)
```

---

### 第六批 · 公開婚禮網站編輯器

完整工程拆成 4 個 sections，皆已完成。每個 section 完成後即可 refresh 預覽。

#### ✅ Section 1 — 基礎 + 首頁（Hero）

- **資料模型** (`src/lib/website.ts`)：定義 HomeContent / StoryContent /
  InfoContent / LocationContent / AlbumContent / RsvpContent / GuestbookContent
  schema，皆存於 `WebsitePage.content` (Json)。
- **編輯器骨架** `/p/[token]/website`：
  - 8 個分頁 tab：設定 / 首頁 / 新人故事 / 婚禮資訊 / 地點與交通 / 相簿 / 線上回函 / 留言板
  - 每個分頁有獨立的「已發佈 / 未發佈」切換按鈕
  - 標題列含「在新分頁預覽」按鈕，直連 `/w/[slug]`
- **設定分頁**：即時預覽、slug 編輯（格式 + 唯一性檢查）、10 種預設主題色票、
  自訂 color picker、封面照 URL
- **首頁分頁**：歡迎語、主按鈕文字、倒數計時開關
- **公開婚禮網站** `/w/[slug]`：
  - 動態套用該專案的主題色（CSS custom properties）
  - 大型 Hero：couple names + 婚禮日期 + 場地 + 倒數計時 + 兩顆 CTA
  - 倒數每秒更新（client component）；過期顯示「婚禮已圓滿完成 ❤」
  - 浮動透明 nav，捲動後變實心 + 手機 hamburger 選單

#### ✅ Section 2 — 新人故事 + 婚禮資訊

- **新人故事編輯器** (`sections/story-section.tsx`)：
  - 開場語（lead）+ 章節陣列管理
  - 每章：標題、內文、選填照片 URL（即時預覽）
  - 章節可上移 / 下移 / 刪除
- **婚禮資訊編輯器** (`sections/info-section.tsx`)：
  - 開場語（存於 WebsitePage.content）
  - 從 WeddingEvent 表讀活動清單，可新增 / 編輯 / 刪除
  - 編輯：標題 / 日期 / 開始時間 / 場地 / 地址 / Google Maps URL / Dress Code / 備註
  - 對應的 server actions：`updateWeddingEventAction` / `addWeddingEventAction` /
    `deleteWeddingEventAction`（`event-actions.ts`）
- **公開站渲染**：
  - 新人故事：Our Story eyebrow + 章節以「左圖右文 / 右圖左文」交錯排版；
    無照片時用 chapter 編號做裝飾型方塊
  - 婚禮資訊：Wedding Details eyebrow + 每個活動一張卡片（日期 / 時間 / 場地 /
    地址 / 服裝 / 備註）；地址可點擊跳到 Google Maps

#### ✅ Section 3 — 地點與交通 + 相簿

- **地點與交通編輯器** (`sections/location-section.tsx`)：
  - Google Maps 嵌入 URL（提示在哪裡取得）
  - 三段獨立 textarea：停車資訊 / 大眾運輸 / 其他注意事項
- **相簿編輯器** (`sections/album-section.tsx`)：
  - 開場語
  - 照片陣列：每張含 URL + 選填說明
  - 即時縮圖預覽、上移 / 下移 / 移除
- **公開站渲染**：
  - 地點：標題下方自動顯示主活動的場地 + 地址；
    有嵌入網址時 iframe 顯示地圖（16:9）；
    三張 InfoCard（捷運 🚇 / 停車 🚗 / 注意事項 📝）
    若無嵌入但有 Google Maps URL，顯示「在 Google Maps 開啟 ↗」按鈕
  - 相簿：Photo Gallery eyebrow + 響應式網格（手機 2 欄 / 桌機 3 欄）；
    首張照片在桌機跨 2x2 突出顯示；hover 顯示說明字幕

#### ✅ Section 4 — 線上回函 + 留言板（新 Prisma model）

- **新資料表** `GuestbookEntry`：
  - `id / projectId / name / message / isApproved / ipHash? / createdAt`
  - 透過 `npx prisma migrate dev --name guestbook` 套用 migration
- **線上回函編輯器** (`sections/rsvp-section.tsx`)：
  - 介紹文字 + 結尾語（截止日 / 聯絡方式…）
  - 統計顯示目前有多少賓客可被搜尋
- **留言板編輯器** (`sections/guestbook-section.tsx`)：
  - 開場語編輯
  - 列出所有留言，可單則「隱藏 / 顯示」「刪除」
  - 顯示已隱藏 / 已顯示計數
- **公開站渲染**：
  - **回函**：賓客輸入姓名 → server action `lookupRsvpAction` 模糊比對
    （中文 / 英文皆可），找到後列出可點選的卡片直連 `/r/[rsvpToken]`；
    找不到時提示「請改寫法或聯絡新人」
  - **留言板**：表單貼上姓名 + 留言 → server action `postGuestbookEntryAction`
    寫入資料庫（預設 `isApproved=true`，可在編輯器隱藏）；
    下方依時間倒序列出所有已顯示留言
- **公用元件**：
  - `src/components/website/public-rsvp-lookup.tsx`
  - `src/components/website/public-guestbook.tsx`

#### 新增 / 修改檔案總表（第六批）

```
src/lib/website.ts                                          (NEW)
src/lib/guestbook.ts                                        (NEW)
src/app/p/[token]/website/page.tsx                          (取代 placeholder)
src/app/p/[token]/website/actions.ts                        (NEW)
src/app/p/[token]/website/event-actions.ts                  (NEW)
src/app/p/[token]/website/guestbook-actions.ts              (NEW)
src/app/p/[token]/website/editor.tsx                        (NEW)
src/app/p/[token]/website/settings-section.tsx              (NEW)
src/app/p/[token]/website/publish-toggle.tsx                (NEW)
src/app/p/[token]/website/sections/home-section.tsx         (NEW)
src/app/p/[token]/website/sections/story-section.tsx        (NEW)
src/app/p/[token]/website/sections/info-section.tsx         (NEW)
src/app/p/[token]/website/sections/location-section.tsx     (NEW)
src/app/p/[token]/website/sections/album-section.tsx        (NEW)
src/app/p/[token]/website/sections/rsvp-section.tsx         (NEW)
src/app/p/[token]/website/sections/guestbook-section.tsx    (NEW)
src/app/w/[slug]/page.tsx                                   (取代 placeholder)
src/app/w/[slug]/layout.tsx                                 (NEW)
src/components/website/countdown.tsx                        (NEW)
src/components/website/public-nav.tsx                       (NEW)
src/components/website/public-rsvp-lookup.tsx               (NEW)
src/components/website/public-guestbook.tsx                 (NEW)
prisma/schema.prisma                                        (新增 GuestbookEntry)
prisma/migrations/.../migration.sql                         (NEW)
```

---

### 第五批 · 紅包帳本 + 桌位圖 + RSVP + UX 視覺重做

#### 視覺重做
- 主題從「傳統喜帖深紅」改為「現代婚禮 app」風格：
  - 奶油米白 `#fbf8f4` 為底色（取代深紅）
  - 主色換為玫瑰粉 `#d3577a` + 羅蘭紫 `#8a4d96`，搭配燙金 / 翠玉
  - 卡片由實線 box → 圓角 14px + 微陰影 + hover 抬升
  - 字體加入 Fira Sans (body) + Cormorant Garamond (headings)
- `globals.css` 加入 `pill-*` 標籤類、`shadow-soft` / `shadow-lift`、
  `bg-paper-grain` / `bg-hero-tint` 等共用樣式
- 首頁、Header、Footer、Button、Card 通通改用新樣式

#### 紅包 / 禮金帳本（新模組）
- `src/lib/gifts.ts` — CRUD + 總計 + `checkLuckyAmount()`（4 開頭 / 單數尾警告）
- `/p/[token]/gifts` — 雙標籤頁（收禮金 / 包紅包出去）
  - 收禮金可選擇是否對應某位賓客（會同步更新 guest.giftReceived）
  - 包紅包出去：12 種角色 preset（媒人 / 伴娘 / 新祕 / 攝影 / 禮車司機…）
  - 即時禁忌數字提醒（不擋輸入）
- 統計卡片：收入總額、平均單筆、支出總額、筆數

#### 桌位圖（新模組）
- `src/lib/seating.ts` — 桌 / 座位的 CRUD + 自動補座位 / 縮減保護
- `/p/[token]/seating` — 多桌管理 + 賓客指派
  - 4 種桌型：主桌 / 圓桌 / 方桌 / 長桌（1–30 座）
  - 每座位下拉清單可從未指派賓客中選取（自動排除已坐他桌的人）
  - 葷素同桌警告 ⚠
  - 未排座賓客 sidebar，含姓名 / 家族搜尋

#### 線上 RSVP（新模組）
- `src/lib/rsvp.ts` — `findGuestByRsvpToken` + `submitRsvp`
- `/r/[rsvpToken]` — 公開回函頁（noindex）
  - 按事件分區（訂婚 / 結婚），每個事件三顆按鈕：✓ 會出席 / ? 還不確定 / ✕ 不克
  - 出席後才顯示細節（加伴、攜兒、飲食、過敏、留言）
  - 可重複提交（更新模式）；自動寫入 `rsvpAt` 時間戳
- 賓客名單列右側多了 🔗 按鈕，可一鍵複製該賓客的 RSVP 連結

---

### 第四批 · 預算 / 籌備清單 / 當日流程

- **預算試算** `/p/[token]/budget`：
  - 16 個台灣特有分類（婚宴會館、婚紗攝影、聘金六禮、喜餅、禮車、預備金 12%…）
  - 每個項目分四個金額欄位：預估 / 訂金 / 實際支出 / 付款狀態
  - 預估 vs 實際進度條
- **籌備清單** `/p/[token]/checklist`：
  - 28 個預設任務（提親 → 文定 → 試菜 → 拍婚紗 → 迎娶 → 歸寧 → 紅包對帳）
  - 依分類分組顯示，逐項勾選
- **當日流程** `/p/[token]/timeline`：
  - 18 段預設流程（05:30 新祕→ 15:30 送客）
  - 垂直時間軸 UI，inline 編輯時間 / 時長 / 地點 / 備註
  - 列印支援（`@media print` 樣式）

---

### 第三批 · 賓客名單模組

- `src/lib/guests.ts` — 完整 CRUD + 家族管理 + 統計
- `/p/[token]/guests`：
  - 4 個 KPI 卡片：結婚 RSVP、訂婚 RSVP、飲食需求分布、家族列表
  - 新增家族表單 + 新增賓客表單（可摺疊）
  - 表格列含 inline RSVP 下拉（訂 / 結獨立兩欄即時切換）
  - 中文 / 英文姓名、關係、立場（男方 / 女方 / 共同）、飲食、攜伴、攜兒、預估禮金 / 實收

---

### 第二批 · 行銷頁與基礎模組

- 首頁、14 個功能介紹頁、習俗速查、廠商入駐、404 頁
- 專案建立流程（編輯 / 瀏覽雙 token + welcome panel + QR）
- 專案儀表板（KPI 卡 + 12 個模組入口）
- 唯讀模式 `/p/v/[token]`
- 分享頁含 QR Code、專案設定頁

---

### 第一批 · 基礎建設

- `create-next-app` 起骨架（Next.js 16 + TS + Tailwind v4）
- Docker Compose Postgres 16
- Prisma 6 schema：21 個 model + 12 個 enum
- 自訂主題（CSS variables）、Noto Sans/Serif TC fonts
- 全站文案字典 `messages/zh-TW.ts`（原創繁體中文）
- 建立專案的種子資料（預算分類、籌備清單、流程、菜單範本、網站頁面）

---

## 資料模型

主要 entity 關係：

```
Project
├── Members              (協作者，含 role + token)
├── WeddingEvents        (訂婚 / 結婚 / 茶會 / 歸寧…)
├── Families ── Guests
│                ├── Gifts (IN — 由賓客收到)
│                └── Seats (in SeatingTable)
├── BudgetCategories ── BudgetItems
├── Gifts                (OUT — 包給工作人員)
├── ChecklistItems
├── TimelineEvents       (LONG_TERM / DAY_OF)
├── SeatingCharts ── SeatingTables ── Seats
├── Photos
├── MenuCourses
├── Notes
└── WebsitePages         (home / story / info / location / album / rsvp / guestbook)
```

獨立的 `Vendor` 表用於全站廠商目錄（未屬於任何專案）。

---

## 設計理念

1. **不需要註冊** — 用無法猜測的網址當鑰匙
2. **訂婚與結婚分開記** — 國外平台沒有的細節
3. **紅包是大事** — 收 / 支分帳、金額禁忌提醒
4. **農曆和國曆並列** — 和長輩討論不會雞同鴨講
5. **支援同性婚姻** — 稱呼欄不寫死「新郎」「新娘」
6. **零追蹤** — 不接 GA、不轉介個資給廠商

---

## License

私人專案。所有文案、設計、程式碼皆為本專案原創。
