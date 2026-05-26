import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "廠商目錄" };

export default function VendorsPage() {
  return (
    <FeatureLanding
      eyebrow="廠商目錄 · Vendor Directory"
      title="婚宴會館、新祕、攝影、樂團、花藝、喜餅——依縣市搜尋"
      intro="北部到南部、西式到中式，我們蒐集了 1,000 多家台灣婚禮相關廠商的資料。你可以依縣市、類別、價位篩選，看到有興趣的就加入你的籌備清單，連同預算一起追蹤。"
      sections={[
        {
          heading: "分類涵蓋",
          body: (
            <ul className="list-disc pl-6 grid sm:grid-cols-2 gap-y-1">
              <li>婚宴會館（飯店、餐廳、莊園）</li>
              <li>婚紗攝影 / 自助婚紗</li>
              <li>婚禮錄影</li>
              <li>主持人</li>
              <li>樂團 / DJ</li>
              <li>花藝佈置</li>
              <li>喜餅 / 伴手禮</li>
              <li>婚戒 / 珠寶</li>
              <li>禮服 / 西服</li>
              <li>新祕（新娘秘書）</li>
              <li>婚禮顧問 / 統籌</li>
              <li>禮車</li>
              <li>蜜月旅行社</li>
              <li>喜帖 / 客製卡片</li>
            </ul>
          ),
        },
        {
          heading: "加入你的籌備空間",
          body: (
            <p>
              有興趣的廠商可以「加入到我的婚禮專案」，會自動建立一筆預算項目（先寫 0 元，可以再改），
              並且在筆記裡開一頁專屬該廠商的紀錄頁，方便你和對方通話時做紀錄。
            </p>
          ),
        },
        {
          heading: "資料來源",
          body: (
            <p>
              所有廠商資料都是公開資訊或廠商自願加入。我們不會代收訂金、不會幫廠商收費抽成、也不會把你的個資轉介給廠商。
              想要接觸某家廠商，直接打電話或寫信給對方即可。
            </p>
          ),
        },
      ]}
      ctaHref="/vendors/search"
      ctaLabel="開始瀏覽廠商"
    />
  );
}
