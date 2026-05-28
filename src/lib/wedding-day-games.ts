/**
 * 婚禮當天闖關 / 互動遊戲腳本庫
 *
 * 為新人提供婚禮當天可以直接用的遊戲腳本：迎娶闖關、儀式互動、
 * 婚宴破冰、拋捧花替代。每個遊戲都有完整流程、所需道具、難度提示。
 *
 * 設計原則：
 * - 對新郎、新娘、伴郎伴娘、長輩都友善（避免黃色 / 羞辱性的傳統梗）
 * - 用語溫和，可以直接念給賓客聽
 * - 道具好取得（婚禮現場常見或低成本）
 */

export type GameDifficulty = "easy" | "medium" | "spicy";
export type GameTone = "rouge" | "plum" | "gold" | "jade";

export interface GameCategory {
  key: string;
  emoji: string;
  title: string;
  blurb: string;
  /** When in the wedding day timeline does this happen? */
  whenLabel: string;
  tone: GameTone;
}

export interface GameScript {
  id: string;
  categoryKey: string;
  title: string;
  /** 1-2 sentence pitch */
  hook: string;
  /** Estimated time */
  durationMin: number;
  /** 玩家 — who participates */
  players: string;
  /** Materials needed */
  props: string[];
  difficulty: GameDifficulty;
  /** Step-by-step script */
  steps: string[];
  /** Optional: tip for MC / 伴郎伴娘 */
  hostTip?: string;
}

export const GAME_CATEGORIES: GameCategory[] = [
  {
    key: "catch-bride",
    emoji: "🚪",
    title: "迎娶闖關",
    blurb:
      "新郎到新娘家「接親」前的必經儀式。伴娘設關卡，新郎和伴郎要通關才能見到新娘。",
    whenLabel: "迎娶當天 · 6:00 – 9:00 AM",
    tone: "rouge",
  },
  {
    key: "ceremony",
    emoji: "💍",
    title: "證婚儀式加分時刻",
    blurb:
      "證婚詞、交換戒指、宣誓的環節中加入幾個小巧思，讓儀式更個人化、更有記憶點。",
    whenLabel: "證婚儀式中",
    tone: "plum",
  },
  {
    key: "reception-mingle",
    emoji: "🥂",
    title: "婚宴破冰",
    blurb: "新人桌走動敬酒之間的小遊戲，讓不同桌的賓客也能互動。",
    whenLabel: "婚宴進行中",
    tone: "gold",
  },
  {
    key: "bouquet",
    emoji: "💐",
    title: "拋捧花替代版",
    blurb:
      "「未婚單身女生請上台」越來越多賓客不想參加，這裡是更溫和的現代版替代。",
    whenLabel: "送客前 · 婚宴尾聲",
    tone: "jade",
  },
  {
    key: "send-off",
    emoji: "🚗",
    title: "送客時刻",
    blurb:
      "賓客排隊離場時不只是發喜糖 — 加入幾個能留下回憶的小儀式。",
    whenLabel: "婚宴結束 · 賓客離場",
    tone: "rouge",
  },
];

export const GAME_SCRIPTS: GameScript[] = [
  /* ───────── 迎娶闖關 ───────── */
  {
    id: "catch-1",
    categoryKey: "catch-bride",
    title: "甜言蜜語關 — 唱情歌 / 念誓詞",
    hook: "新郎和伴郎用情歌或誓詞「換」進門資格。傳統但永遠有效。",
    durationMin: 5,
    players: "新郎 + 伴郎 vs 伴娘團",
    props: ["手機（播放伴奏）", "歌詞卡"],
    difficulty: "easy",
    steps: [
      "伴娘列出 5 首必選情歌（建議事先和新娘討論她喜歡的）。",
      "新郎抽一首，必須當場唱滿 30 秒，伴郎可以一起合唱。",
      "如果新郎不太會唱，可改為念一段自己寫的誓詞（30 秒）。",
      "伴娘評分通過後，開門進下一關。",
    ],
    hostTip:
      "事先和新娘討論哪 5 首歌。如果新郎真的會緊張，把歌詞印好放在門縫下提示。",
  },
  {
    id: "catch-2",
    categoryKey: "catch-bride",
    title: "認識新娘關 — 看背影 / 看手認新娘",
    hook: "伴娘把三個人（含新娘）的背影或手伸出門縫，新郎要正確選出新娘。",
    durationMin: 5,
    players: "新郎 + 伴娘團 + 新娘",
    props: ["門縫 / 簾幕（可遮住身分）"],
    difficulty: "easy",
    steps: [
      "伴娘和新娘各自準備：背影版本要 3 個女生穿差不多衣服，手版本要 3 隻女生的手伸出。",
      "新郎透過門縫或簾幕，需在 30 秒內指出哪一個是新娘。",
      "選錯一次 → 罰唱半首歌 或 給 200 元紅包。",
      "選對後解鎖下一關。",
    ],
    hostTip:
      "新娘可以做小暗示（例如戴她平常戴的戒指）— 既挑戰又溫馨。",
  },
  {
    id: "catch-3",
    categoryKey: "catch-bride",
    title: "找鞋關 — 在家裡找到新娘的鞋",
    hook: "伴娘把新娘的婚鞋藏在屋裡某處，新郎和伴郎限時找到。",
    durationMin: 8,
    players: "新郎 + 伴郎 + 伴娘團",
    props: ["新娘的一隻婚鞋", "計時器"],
    difficulty: "medium",
    steps: [
      "伴娘事先把鞋藏好（提示：不要藏到危險、會弄髒衣服的地方）。",
      "計時 5 分鐘，新郎和伴郎可以找。",
      "伴娘可以給 1 個提示（例如：「在客廳」）。",
      "找到後新郎要親手幫新娘穿上鞋 — 拍照時刻。",
    ],
    hostTip: "別藏太難找，免得延誤迎娶時間。婚禮時間表是優先的。",
  },
  {
    id: "catch-4",
    categoryKey: "catch-bride",
    title: "紅包關 — 進屋必經之路",
    hook: "傳統「壓門紅包」— 每進一道門 / 每過一個伴娘，要塞紅包。",
    durationMin: 3,
    players: "新郎 + 伴郎",
    props: ["小紅包（建議準備 30+ 個 100 元）", "1 個大紅包（給最後的「擋路伴娘」）"],
    difficulty: "easy",
    steps: [
      "伴娘事先說好「不擋媒人嬸、不擋禮車」— 只擋新郎和伴郎。",
      "從外門開始，每道門口的伴娘可以收 100 - 200 元小紅包。",
      "最後守在新娘房門口的「主守關伴娘」可以開出大紅包價碼（建議 600 / 1200 / 1800）。",
      "新郎可以「殺價」— 但建議快速結束以免拖時間。",
    ],
    hostTip:
      "預備充足小紅包，金額固定（100 / 200 各 15 個）— 不要當場數錢。",
  },
  {
    id: "catch-5",
    categoryKey: "catch-bride",
    title: "回憶關 — 答得出來才能見新娘",
    hook: "伴娘問 5 題只有新郎該知道的問題。答錯一題加 200 元紅包。",
    durationMin: 5,
    players: "新郎 + 伴娘團",
    props: ["問題卡（事先和新娘擬好）"],
    difficulty: "medium",
    steps: [
      "事先和新娘擬好 5 題：第一次約會地點、她媽媽的生日、她最愛的水果...",
      "伴娘輪流發問，新郎答錯 / 不會 → 加 200 元紅包。",
      "全部答完後算總帳，紅包給伴娘團。",
      "回答時拍下新郎的表情 — 婚禮日後最有梗的影片素材。",
    ],
    hostTip:
      "問題要新郎「應該知道」但「真的容易忘」的事 — 太簡單沒意思，太難變吐槽大會。",
  },

  /* ───────── 證婚儀式加分時刻 ───────── */
  {
    id: "ceremony-1",
    categoryKey: "ceremony",
    title: "戒指巡禮 — 讓全場見證",
    hook: "在交換戒指前，戒指先在賓客之間傳遞，每個人對戒指「下祝福」。",
    durationMin: 5,
    players: "新人 + 全場賓客",
    props: ["戒指盒", "戒指守護者（指定一位賓客）"],
    difficulty: "easy",
    steps: [
      "證婚人或司儀說明：「這對戒指在到新人手中之前，會先經過你們的祝福。」",
      "戒指盒從最後一排賓客開始傳遞，每人雙手接過、心中默念一句祝福、再傳給下一位。",
      "建議只傳 10 - 15 位賓客（不必全場，節奏會太慢）。",
      "戒指最後傳到證婚人手中，再由新人交換。",
    ],
    hostTip:
      "事先指定戒指守護者（建議伴郎），跟著戒指走，確保不會掉。",
  },
  {
    id: "ceremony-2",
    categoryKey: "ceremony",
    title: "互寫誓詞 — 對方先念給對方聽",
    hook: "新郎新娘各自先在家寫好誓詞 — 在儀式上互不知道對方寫了什麼，現場才念出來。",
    durationMin: 5,
    players: "新人",
    props: ["誓詞卡（兩張紙）"],
    difficulty: "easy",
    steps: [
      "婚禮前 2 週開始寫，建議 5-8 句 / 150 字內。",
      "誓詞內容對對方保密，只有司儀 / 證婚人事先知道。",
      "儀式時新郎先念給新娘聽，然後新娘念給新郎聽。",
      "念完後司儀提示交換戒指。",
    ],
    hostTip:
      "如果新郎不擅長表達 — 司儀可以事先和他擬出 3 個關鍵字（感謝、承諾、未來），把句子串起來就好。",
  },
  {
    id: "ceremony-3",
    categoryKey: "ceremony",
    title: "合一儀式 — 沙 / 燭 / 樹苗",
    hook:
      "兩個瓶子的彩色沙混在一個瓶子裡（或合點蠟燭、合澆樹苗）— 視覺化「兩家合一」。",
    durationMin: 4,
    players: "新人 (+ 雙方父母可參與)",
    props: [
      "兩瓶不同色細沙 + 一個透明展示瓶（沙儀式）",
      "或：兩根點燭 + 一根合燭（燭儀式）",
      "或：兩盆土 + 一棵樹苗（樹苗儀式，建議戶外婚禮）",
    ],
    difficulty: "medium",
    steps: [
      "司儀解釋意涵：「兩個家庭的故事從今天開始合而為一。」",
      "新人各自從自己的瓶子倒沙到中央瓶（或各自點燭再合點中央蠟燭）。",
      "可以邀請雙方父母也各倒一小撮沙 — 象徵兩家融合。",
      "合成的瓶子（或燭台）建議帶回家保留，成為紀念品。",
    ],
    hostTip:
      "沙儀式最不易出錯。如果是戶外有風 — 改用樹苗儀式。",
  },

  /* ───────── 婚宴破冰 ───────── */
  {
    id: "mingle-1",
    categoryKey: "reception-mingle",
    title: "找新人 Bingo 卡 — 賓客自己玩",
    hook:
      "每桌發 5 張 5x5 Bingo 卡，格子寫的是「找到認識新郎超過 10 年的人」、「和不認識的桌賓客碰杯」這類任務。",
    durationMin: 60,
    players: "全場賓客",
    props: ["列印好的 Bingo 卡（每桌 5-10 張）", "獎品（5-10 份）"],
    difficulty: "easy",
    steps: [
      "婚宴開始時司儀說明：「這張卡你連線完成 → 拿來主桌換禮物」。",
      "賓客在敬酒、上菜空檔間互動完成任務。",
      "第一位連線 → 拿到主桌找新人領禮物。",
      "建議獎品：星巴克禮券、小盆栽、新人合照磁鐵。",
    ],
    hostTip:
      "卡片設計參考本站的「賓客 Bingo」工具，可線上產生 + 印出。",
  },
  {
    id: "mingle-2",
    categoryKey: "reception-mingle",
    title: "QR Code 大頭照牆 — 賓客邊吃邊上傳",
    hook: "桌上立一張 QR Code，賓客掃描後上傳自拍 / 全桌照 → 婚禮會場大螢幕即時顯示。",
    durationMin: 90,
    players: "全場賓客",
    props: ["列印好的 QR Code 立牌（每桌 1 張）", "會場大螢幕 / 投影"],
    difficulty: "easy",
    steps: [
      "婚禮 1 天前在新人後台開啟「即時照片牆」。",
      "把上傳網址轉成 QR Code（本站工具會生成）。",
      "婚禮會場螢幕打開照片牆網址（每 5-10 秒自動更新）。",
      "賓客掃描立牌上的 QR → 上傳照片 → 立刻出現在大螢幕。",
    ],
    hostTip: "建議搭配主持人提醒：「桌上 QR 上傳你拍到的照片，會出現在大螢幕上喔！」",
  },
  {
    id: "mingle-3",
    categoryKey: "reception-mingle",
    title: "桌長分享 — 每桌一個小故事",
    hook: "每桌挑一位「桌長」（通常是最熟新人的人），上台 1 分鐘分享和新人的故事。",
    durationMin: 30,
    players: "每桌 1 位代表",
    props: ["麥克風", "計時器（1 分鐘）"],
    difficulty: "medium",
    steps: [
      "婚禮前一天 LINE 通知每桌的桌長 — 預告會邀請上台 1 分鐘。",
      "婚宴進行中（建議在第 3-5 道菜之間）司儀依序邀請桌長上台。",
      "每位限時 1 分鐘 — 講 1 個小故事，可以是新人的糗事、初識、或祝福。",
      "全程錄影 — 是婚後最珍貴的紀念。",
    ],
    hostTip:
      "事先告訴桌長：「不用煽情、不用感人，講 1 個讓我們笑出來的小故事就好」。",
  },

  /* ───────── 拋捧花替代版 ───────── */
  {
    id: "bouquet-1",
    categoryKey: "bouquet",
    title: "捧花拼盤 — 拆給好朋友們",
    hook: "新娘把捧花拆成 5-8 束小花束 — 親手送給每一位想感謝的女性朋友。",
    durationMin: 10,
    players: "新娘 + 受贈賓客",
    props: ["可拆解的捧花（事先和花店溝通）", "5-8 條緞帶（包小束用）"],
    difficulty: "easy",
    steps: [
      "婚禮前和花店溝通：捧花要做成「可以拆」的設計。",
      "婚宴尾聲新娘上台 — 「我想把這束捧花拆給最重要的這些朋友」。",
      "依序唸出 5-8 位賓客的名字（不限婚姻狀況）— 親手送上小束。",
      "全程拍照 — 比傳統拋捧花溫暖很多。",
    ],
    hostTip:
      "受贈名單事先想好（不要遺漏重要朋友 / 親戚）。每位送的時候簡單說一句感謝。",
  },
  {
    id: "bouquet-2",
    categoryKey: "bouquet",
    title: "緞帶拉拉樂 — 不拋捧花的玩法",
    hook:
      "6-8 條緞帶綁在捧花上，只有 1 條真正連著捧花。賓客各拉一條 — 拉到那條的人是「下一個幸福」。",
    durationMin: 5,
    players: "6-8 位賓客（任何性別、任何婚姻狀態都可以）",
    props: ["捧花 + 6-8 條長緞帶（事先綁好，1 條穿過捧花花莖）"],
    difficulty: "easy",
    steps: [
      "司儀邀請 6-8 位「想要好運的賓客」上台。",
      "每人選一條緞帶，握住一端。",
      "倒數 3、2、1 → 全部同時拉。",
      "拉到「真的綁住捧花」那條的人 → 拿到捧花。",
    ],
    hostTip:
      "這個玩法不羞辱任何人（不分單身已婚），參加門檻低，氣氛好。",
  },

  /* ───────── 送客時刻 ───────── */
  {
    id: "send-1",
    categoryKey: "send-off",
    title: "拍立得簽到牆 — 每位賓客留一張",
    hook: "送客時準備一台拍立得，每位賓客拍一張 → 貼到留言板上 + 寫一句祝福。",
    durationMin: 60,
    players: "全場賓客",
    props: [
      "拍立得相機（建議 Mini Evo / Mini 12）",
      "100+ 張底片（每位賓客 1-2 張）",
      "簽到大板 + 麥克筆",
    ],
    difficulty: "medium",
    steps: [
      "送客動線旁邊放拍立得 + 簽到大板。",
      "新人或伴郎伴娘協助按快門。",
      "賓客把照片貼到板上 + 寫祝福 → 領喜糖離場。",
      "婚禮結束後這塊大板就是「最棒的婚禮紀念」。",
    ],
    hostTip:
      "底片要備齊 — 賓客數 × 1.5 倍。Evo 可以重印不浪費，最划算。",
  },
  {
    id: "send-2",
    categoryKey: "send-off",
    title: "客製化喜糖盤 — 賓客自己挑配",
    hook: "送客處不只發喜糖盒 — 擺成「喜糖吧」，賓客可以挑 3-5 顆自己喜歡的口味裝盒。",
    durationMin: 60,
    players: "全場賓客",
    props: [
      "5-8 種喜糖 / 小餅乾",
      "透明小盒（每位 1 個）",
      "立牌標示口味 / 故事",
    ],
    difficulty: "medium",
    steps: [
      "送客動線旁設「喜糖吧」 — 各種糖果用透明罐分裝。",
      "每罐立牌：糖果名 + 1 句故事（例如「我們大學時最常一起吃的牛軋糖」）。",
      "賓客自選 3-5 顆裝進小盒帶走。",
      "比制式喜糖更有記憶點，成本反而差不多。",
    ],
    hostTip:
      "糖果建議至少準備賓客數 × 1.3 倍 — 怕熱門口味先賣光。",
  },
];

export function gamesByCategory(categoryKey: string): GameScript[] {
  return GAME_SCRIPTS.filter((g) => g.categoryKey === categoryKey);
}

export function difficultyLabel(d: GameDifficulty): string {
  switch (d) {
    case "easy":
      return "輕鬆";
    case "medium":
      return "中等";
    case "spicy":
      return "進階";
  }
}

export function difficultyEmoji(d: GameDifficulty): string {
  switch (d) {
    case "easy":
      return "🟢";
    case "medium":
      return "🟡";
    case "spicy":
      return "🔥";
  }
}
