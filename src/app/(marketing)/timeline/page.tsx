import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "婚禮當日流程表" };

export default function TimelinePage() {
  return (
    <FeatureLanding
      eyebrow="當日流程 · Day-of Schedule"
      title="從清晨化妝到送客結束，分鐘級的時程表"
      intro="台灣婚禮的當天流程很密，從早上五點半新祕進場開始，迎娶、拜別、進場、敬酒、二進、送客一路到下午四點。我們把標準流程預設好，你可以照著改成自己的版本，列印出來給主持人、攝影師、伴郎伴娘人手一份。"
      sections={[
        {
          heading: "預設台灣婚禮流程",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>05:30 新娘新祕到場、開始上妝</li>
              <li>07:30 新郎車隊出發、放鞭炮</li>
              <li>08:00 迎娶（敲門、闖關、過火盆）</li>
              <li>09:00 拜別父母、上禮車、潑水</li>
              <li>10:30 拜祖先、敬茶</li>
              <li>12:30 一進、證婚、敬天敬地敬父母</li>
              <li>13:20 開動、上菜</li>
              <li>14:10 二進、敬酒</li>
              <li>15:30 送客、禮金桌結算</li>
            </ul>
          ),
        },
        {
          heading: "每一段都能塞細節",
          body: (
            <p>
              敲門那段要準備什麼紅包面額？拜別父母前要不要先放一首歌？敬酒要不要分桌主動倒？
              這些細節在每個時間段下都有獨立的備註欄，列印時可以選擇要不要一起印出來。
            </p>
          ),
        },
        {
          heading: "印給工作人員的『執行版』",
          body: (
            <p>
              我們提供兩種列印版型：
              <strong>給賓客看的簡版</strong>（只有大時段，例如「12:30 進場」），
              和<strong>給工作人員看的細版</strong>（包含負責人、注意事項、聯絡電話）。
            </p>
          ),
        },
      ]}
    />
  );
}
