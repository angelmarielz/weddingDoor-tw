import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "婚禮網站 / 電子喜帖" };

export default function WebsitesPage() {
  return (
    <FeatureLanding
      eyebrow="婚禮網站 · Wedding Website"
      title="一個能傳給長輩、也能傳給朋友的婚禮資訊頁"
      intro="紙本喜帖之外，現代人更常把資訊放在網路上：新人故事、訂婚與結婚兩場的時間地點、捷運怎麼搭、停車場在哪、可以上傳照片、可以線上回函。我們的婚禮網站就是這些功能組合起來，三分鐘建好，長輩也看得懂。"
      sections={[
        {
          heading: "預設就有的頁面",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>首頁：新人合照、婚禮日期倒數、最重要的兩個按鈕（地圖、回函）</li>
              <li>新人故事：怎麼認識、怎麼求婚、婚紗照</li>
              <li>婚禮資訊：訂婚／結婚分頁，含時間、地址、Dress Code、注意事項</li>
              <li>線上回函：直接整合上方的 RSVP 系統</li>
              <li>地點與交通：地圖、停車、捷運、計程車叫車地址</li>
              <li>相簿：婚紗照與賓客上傳區（可設為公開或私密）</li>
              <li>留言板：賓客留下祝福</li>
            </ul>
          ),
        },
        {
          heading: "支援台灣婚禮獨有的細節",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>同時顯示國曆與農曆日期</li>
              <li>訂婚和結婚可以是不同日期、不同地點</li>
              <li>長輩友善排版：大字級、清楚的「按這裡回覆」按鈕</li>
              <li>支援同性婚姻：稱呼欄不寫死「新郎」「新娘」</li>
            </ul>
          ),
        },
        {
          heading: "網址好記、不會走光",
          body: (
            <p>
              你會拿到一個短網址（例如 <code>/w/ming-mei-2026</code>），可以印在喜帖上、傳到 LINE。
              網站本身是公開的，但回函連結是每位賓客專屬，不會被別人按到別人的名字。
            </p>
          ),
        },
      ]}
    />
  );
}
