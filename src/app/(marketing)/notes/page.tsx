import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "筆記與靈感" };

export default function NotesPage() {
  return (
    <FeatureLanding
      eyebrow="筆記 · Notes"
      title="把『等等記得問』『感覺不錯的點子』『主婚人致詞稿』都記下來"
      intro="籌備期間突然想到的事情、看到別人婚禮覺得很棒的橋段、和廠商通話的重點、要給司儀的稿子——這些散落在腦袋裡的東西，都可以丟進筆記，需要時隨時翻得到。"
      sections={[
        {
          heading: "支援 Markdown、清單、待辦",
          body: (
            <p>
              每篇筆記都是富文字編輯器，可以加標題、項目符號、勾選清單、貼連結、貼圖片。
              想複雜寫就複雜寫、想隨手記就一行字。
            </p>
          ),
        },
        {
          heading: "和清單、廠商連動",
          body: (
            <p>
              如果你的筆記裡寫到一個廠商（例如「明日紀錄攝影」），可以直接從廠商目錄連過來，
              下次再翻就能一鍵看到電話、報價、合約簽訂日。
            </p>
          ),
        },
      ]}
    />
  );
}
