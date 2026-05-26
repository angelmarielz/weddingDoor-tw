import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "桌卡與座位卡" };

export default function TableCardsPage() {
  return (
    <FeatureLanding
      eyebrow="桌卡與座位卡 · Table & Place Cards"
      title="桌位圖排好後，一鍵生成所有印刷檔"
      intro="排完桌位圖之後，最痛苦的就是把每一桌每一位賓客的名字打成 Word，然後印出來剪剪貼貼。我們直接從桌位圖讀資料，產出可列印的 PDF：桌號牌、迎賓海報、每位賓客座位小卡。"
      sections={[
        {
          heading: "可以生成的印刷檔",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>桌號卡</strong>：每桌一張 A4（或客製尺寸），含桌號與該桌所有賓客名字</li>
              <li><strong>迎賓海報</strong>：A1 / A2 大尺寸，列出每位賓客對應的桌號</li>
              <li><strong>座位卡</strong>：每位賓客一張小卡，可放在餐盤上</li>
              <li><strong>感謝小卡</strong>：可選擇放在每個位子，印上夫妻名字與一段感謝詞</li>
            </ul>
          ),
        },
        {
          heading: "可以自選版型與字體",
          body: (
            <p>
              預設提供五款台灣常見婚禮版型（中式紅金、簡約米白、現代灰、田園綠、莫蘭迪色），
              字體可選楷體、行書、明朝體，新人英文名可用襯線字。
            </p>
          ),
        },
      ]}
    />
  );
}
