# 結婚啦 · Wedding-TW

> 為台灣新人量身打造的線上婚禮籌備平台

無註冊、免費、為訂婚 / 結婚雙場活動、紅包帳本、圓桌排位、農曆吉日設計的繁體中文籌備工具。

## 技術棧

- Next.js 16 (App Router) + TypeScript + React 19
- Tailwind CSS v4（自製喜帖配色 theme：胭脂紅 / 米白 / 墨色 / 燙金 / 翠玉）
- PostgreSQL 16 + Prisma 6
- Noto Sans TC + Noto Serif TC
- `nanoid` 產生不可猜的 edit / view tokens
- `qrcode` 產生分享 QR Code
- `lunar-typescript` 顯示農曆吉日

## 本機開發

需要 Node.js 20+ 與 Docker。

```powershell
npm install
docker compose up -d
npx prisma migrate dev
npm run dev
```

開啟 <http://localhost:3000>。

## 目錄結構

```
src/
├── app/
│   ├── (marketing)/    # 公開行銷頁
│   ├── api/projects/   # 建立專案 endpoint
│   ├── project/create/ # 建立空間表單
│   ├── p/[token]/      # 編輯模式 (各模組)
│   ├── p/v/[token]/    # 唯讀模式
│   └── w/[slug]/       # 公開婚禮網站
├── components/
├── lib/                # project / guests / budget / schedule
├── messages/zh-TW.ts   # 文案字典 (全部原創)
└── prisma/schema.prisma
```

## 已完成模組

- 14 個行銷頁、首頁、台灣婚禮習俗速查
- 建立婚禮空間（編輯 / 瀏覽雙連結 + QR 分享）
- 賓客名單（家族、訂婚 / 結婚 / 茶會三場 RSVP、葷素、攜伴、攜兒、預估禮金）
- 預算試算（16 個台灣分類預設、訂金 / 尾款 / 實際支出 / 狀態）
- 籌備清單（28 項預設任務，從提親到歸寧對帳）
- 當日流程（18 段預設流程，化妝→送客；可列印）
- 唯讀模式、專案設定

## 進行中模組

紅包帳本、桌位圖、喜宴菜單編輯、婚禮網站編輯、相簿、筆記、廠商搜尋、線上 RSVP 端到端。
所有對應的 Prisma model 與初始種子資料均已建立。

## 設計理念

1. 不需要註冊 — 用無法猜測的網址當鑰匙。
2. 訂婚與結婚分開記 — 大多數國外平台沒有的細節。
3. 紅包是大事 — 收入與支出分開記、金額禁忌提醒。
4. 農曆和國曆並列 — 和長輩討論不會雞同鴨講。
5. 支援同性婚姻 — 稱呼欄不寫死「新郎」「新娘」。
6. 零追蹤 — 不接 Google Analytics、不轉介個資給廠商。

## License

私人專案。所有文案皆為本專案原創繁體中文。
