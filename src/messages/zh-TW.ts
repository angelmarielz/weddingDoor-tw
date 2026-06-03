// 中央化的中文文案字典 — 統一管理所有使用者面前的文字。
// 所有文案均為原創，針對台灣婚禮文化撰寫。

export const zhTW = {
  brand: {
    name: "WeddingDoor",
    tagline: "為你推開婚禮的那扇門",
    positioning: "免註冊・免費・線上即時協作的台灣婚禮籌備平台",
    short: "WeddingDoor — 為你推開婚禮的那扇門",
  },
  nav: {
    home: "首頁",
    tools: "籌備工具",
    vendors: "廠商目錄",
    business: "廠商入駐",
    customs: "台灣婚禮習俗",
    explore: "探索與知識",
    start: "建立婚禮專案",
  },
  cta: {
    start: "免費開始籌備",
    startSub: "不需註冊・資料即時雲端同步",
    demo: "看看實際畫面",
    explore: "立即體驗",
    addToPlanner: "加入我的婚禮專案",
    learnMore: "了解更多",
  },
  hero: {
    title: "把整場婚禮，裝進一個專屬網址裡",
    subtitle:
      "從訂婚到結婚、從賓客名單到圓桌排位、從紅包帳本到當日流程表——所有事情一次規劃，雙方家人同步參與，再也不用在 LINE、Google Sheet、便條紙之間來回切換。",
    bulletA: "免註冊・建立後可立即協作",
    bulletB: "為台灣婚禮量身設計（訂婚 / 結婚 / 紅包 / 圓桌）",
    bulletC: "完全免費・無廣告・資料加密保存",
  },
  features: {
    sectionTitle: "為什麼新人都選擇線上婚禮籌備助手",
    sectionSubtitle:
      "從第一次提親到歸寧結束，整段旅程都有清楚的步驟、即時的紀錄、與隨時可分享的網址。",
    cards: [
      {
        title: "全家一起籌備",
        body:
          "把專屬連結傳給另一半、爸媽、伴娘伴郎，每個人開啟就能編輯，不用註冊帳號，也不用安裝 App。",
      },
      {
        title: "為台灣家庭設計",
        body:
          "支援訂婚與結婚兩場活動、農曆吉日顯示、圓桌十人預設、紅包與禮金帳本——這些都是國外網站做不到的細節。",
      },
      {
        title: "資料安全保存",
        body:
          "你輸入的每一筆資料都加密儲存在雲端，只有持有專屬連結的人能存取，不公開、不索取個資、不販售給廠商。",
      },
    ],
  },
  toolsGrid: {
    title: "把以下繁瑣的工作交給我們",
    subtitle:
      "每一項工具都能單獨使用，也能彼此串連。例如：把賓客名單拉到桌位圖、把預算項目和廠商目錄連結、把農曆吉日同步到籌備時程。",
    items: [
      {
        key: "guest-list",
        title: "賓客名單",
        body:
          "建立含中英姓名、家族分組、飲食、過敏、加伴與小孩、訂婚／結婚出席狀態的完整名單，支援 CSV 匯入匯出。",
        href: "/guest-list",
      },
      {
        key: "rsvp",
        title: "線上回函（RSVP）",
        body:
          "每位賓客都有專屬回函網址，回覆後自動寫回名單，省下打電話一個個確認的時間。",
        href: "/rsvp",
      },
      {
        key: "wedding-websites",
        title: "婚禮網站",
        body:
          "三分鐘做出一個有新人故事、交通指引、訂婚／結婚資訊、線上回函與相簿的婚禮網站，連結傳給長輩也看得懂。",
        href: "/wedding-websites",
      },
      {
        key: "checklist",
        title: "籌備清單",
        body:
          "內建台灣婚禮典型流程（提親、文定、試菜、拍婚紗、發喜餅、迎娶、歸寧）並可標註負責人與農曆截止日。",
        href: "/checklist",
      },
      {
        key: "budget",
        title: "預算試算",
        body:
          "依台灣常見項目分類（婚宴會館、婚紗攝影、喜餅、聘金、禮車…），記錄訂金、尾款、實際支出與預備金。",
        href: "/budget",
      },
      {
        key: "itinerary",
        title: "籌備時程表",
        body:
          "把所有準備工作對應到月、週、日，讓你知道現在該處理什麼、什麼可以晚點再說。",
        href: "/itinerary",
      },
      {
        key: "timeline",
        title: "婚禮當日流程",
        body:
          "從清晨化妝到送客結束，內建迎娶、拜別、進場、敬酒、二進的標準流程，每一段都能客製。",
        href: "/timeline",
      },
      {
        key: "seating-chart",
        title: "桌位圖",
        body:
          "拖曳式圓桌十人版型，支援主桌、葷素分桌、家族分組提示，可匯出 PDF 給會場使用。",
        href: "/seating-chart",
      },
      {
        key: "gifts",
        title: "紅包與禮金帳本",
        body:
          "誰包了多少、誰還沒給、要包給媒人和工作人員多少——一張表全部記清楚，會後對帳不用拿筆翻簿。",
        href: "/gifts",
      },
      {
        key: "menu",
        title: "喜宴菜單",
        body:
          "內建十二道菜的台灣婚宴範本，可標註素食、過敏原，列印給賓客或場地。",
        href: "/menu",
      },
      {
        key: "table-cards",
        title: "桌卡與座位卡",
        body:
          "從賓客名單與桌位圖一鍵生成印製檔，A4 或客製尺寸都支援。",
        href: "/table-cards",
      },
      {
        key: "photos",
        title: "婚禮相簿",
        body:
          "新人和賓客都能上傳照片，活動結束後一起留下回憶，不用再追著大家要原檔。",
        href: "/photos",
      },
      {
        key: "notes",
        title: "筆記與靈感",
        body:
          "拍婚紗的選擇、給司儀的稿、和長輩開會的記事——隨手記、隨時查。",
        href: "/notes",
      },
      {
        key: "vendors",
        title: "廠商目錄",
        body:
          "依縣市與類別搜尋婚宴會館、新祕、攝影、樂團、花藝、喜餅與婚紗店家。",
        href: "/vendors",
      },
    ],
  },
  trust: {
    title: "為什麼選擇 WeddingDoor？",
    rows: [
      {
        title: "完全免費，不藏付費功能",
        body:
          "所有工具都免費，沒有「升級才能匯出」、「升級才能多人協作」這種事。",
      },
      {
        title: "為華人婚禮量身打造",
        body:
          "訂婚與結婚是兩場、長輩稱謂要寫對、桌次要避諱、農曆吉日要記得——這些我們都知道。",
      },
      {
        title: "不需要下載任何 App",
        body:
          "打開瀏覽器就能用，手機平板電腦都同步。長輩用 LINE 點連結也能直接看。",
      },
      {
        title: "資料是你的，不是我們的",
        body:
          "你可以隨時匯出全部資料成 Excel／PDF，也可以一鍵刪除整個專案。",
      },
    ],
  },
  testimonialsTitle: "新人和規劃師都這麼說",
  footer: {
    copyright: "© {year} WeddingDoor · 為台灣新人推開婚禮的那扇門",
    privacy: "隱私權政策",
    terms: "服務條款",
    contact: "聯絡我們",
  },
  customs: {
    pageTitle: "台灣婚禮習俗速查",
    intro:
      "下面整理的是大多數本省、外省、客家家庭在訂婚與結婚時會用到的步驟，提供做參考——實際細節依雙方家庭協議為主，沒有絕對。",
  },
  rsvp: {
    pageTitle: "線上回函（RSVP）",
    summary:
      "把長輩慣用的「請打電話確認」變成「點連結回覆」，省下名單來回對的時間。",
  },
  page404: {
    title: "找不到這個頁面",
    body: "可能是連結錯了，或是這個專案的擁有者已經刪除了它。",
  },
  errors: {
    invalidToken: "這個連結無效或已被撤銷。",
    notFound: "找不到資料。",
  },
} as const;

export type Dict = typeof zhTW;
export const t = zhTW;
