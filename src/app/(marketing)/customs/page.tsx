export const metadata = { title: "台灣婚禮習俗速查" };

const SECTIONS = [
  {
    title: "提親",
    body:
      "由男方主動或經媒人居中聯繫，男方家長攜帶簡單伴手禮（如水果、酒）拜訪女方家，提出聯姻意願。雙方若有共識，便進入「議婚」階段，討論訂婚與結婚的細節（日期、聘金、宴客規模、嫁妝項目）。",
  },
  {
    title: "文定（訂婚）",
    body:
      "通常在男方家或女方家舉行。男方準備聘金、六禮或十二禮、戒指；女方準備茶水、訂婚宴。當日重點儀式包含：壓茶甌、戴戒指（兩人同時戴，避免被對方「壓住」一輩子）、頭尾禮、回禮、訂婚宴。閩南、客家、外省家庭儀式細節略有差異。",
  },
  {
    title: "六禮 / 十二禮",
    body:
      "傳統聘禮的「禮品組」。六禮較簡，十二禮較盛，項目隨地區不同：聘金、大餅（喜餅）、米香、糖果、四色糖、檳榔、香炮、龍眼乾、桂圓、蓮蕉、芋頭、米篩等。現代多以「現金代替部分項目」或請喜餅店一次包辦。",
  },
  {
    title: "聘金與壓箱錢",
    body:
      "聘金分「大聘」（議定總金額，多半事後退回，象徵雙方面子）與「小聘」（女方家實收，作為宴客費用補貼）。壓箱錢由女方父母在新娘嫁妝中放入紅包，象徵祝福。各地金額差異大，皆以雙方家庭協商為主。",
  },
  {
    title: "迎娶（結婚）",
    body:
      "結婚當天的核心。男方車隊抵達女方家，闖關、敲門、拜別父母、上禮車、潑水（象徵嫁出去的女兒潑出去的水）、丟扇子（拋掉壞脾氣）、過火盆、入男方家、拜祖先、敬茶長輩、合照。每段儀式都有對應的吉時，建議和擇日師討論。",
  },
  {
    title: "宴客（喜宴）",
    body:
      "依規模通常 10 - 50 桌。圓桌十人為主流，主桌設於最前。流程含：一進（證婚）、切蛋糕香檳塔、開動上菜、二進（換禮服）、敬酒、送客。台灣常見十二道菜，含佛跳牆、龍鳳呈祥、清蒸石斑、米糕等。",
  },
  {
    title: "歸寧（回門）",
    body:
      "傳統上於婚後第三天，新人回女方家拜訪。現代多在婚禮後一週內擇日舉行，部分家庭直接以「歸寧宴」的形式宴請女方親友，類似第二場婚宴。",
  },
  {
    title: "紅包慣例",
    body:
      "出席婚禮的賓客需包紅包，金額以 6, 8, 9 開頭為吉，避開 4。實際金額依交情、輩分、地區而異，包紅包者亦不要單獨包不吉利的數字（避諱）。",
  },
  {
    title: "禁忌與小提醒",
    body:
      "結婚當天孕婦與正在守喪者避免進入新房；喜餅不要送給家中有孕婦、新生兒、或正在守喪的家庭；禮車四個輪子上要綁紅綵或紅布條；新房一週內不能空著或被晾在外；新郎進新娘家時要避免踩到門檻。各地說法略有差異，以雙方家庭長輩說的為準。",
  },
];

export default function CustomsPage() {
  return (
    <article>
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-20 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 習俗速查 · Customs</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            台灣婚禮習俗速查
          </h1>
          <p className="text-[17px] text-ink-soft leading-relaxed max-w-2xl">
            下面是本省、外省、客家家庭在婚禮籌備時普遍會接觸到的步驟與禮俗，提供做參考。
            實際細節以雙方家庭、長輩、擇日師的協議為準，沒有絕對的對錯。
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="space-y-8">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="font-serif text-2xl mb-3 text-ink">{s.title}</h2>
              <p className="text-ink-soft leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-16 p-6 rounded-lg bg-paper-deep/50 border border-line text-center">
          <p className="text-ink-soft">
            以上內容由本站整理，不構成法律或宗教建議。
            若有特殊家庭傳統或宗教信仰，建議直接諮詢家族長輩或專業禮俗顧問。
          </p>
        </div>
      </div>
    </article>
  );
}
