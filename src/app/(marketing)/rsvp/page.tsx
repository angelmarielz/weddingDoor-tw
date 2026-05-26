import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "線上回函 RSVP" };

export default function RsvpPage() {
  return (
    <FeatureLanding
      eyebrow="線上回函 · RSVP"
      title="每位賓客一個專屬網址，回覆後直接寫回名單"
      intro="長輩傳統會打電話一個個問，新娘新郎則習慣在 LINE 群組一個個收。我們把這件事變成：你按一鍵生成回函連結，把連結貼進喜帖（紙本印 QR Code、電子帖就直接點），賓客回覆完，名單自動更新。"
      sections={[
        {
          heading: "賓客不需要註冊，也不需要登入",
          body: (
            <p>
              每位賓客的回函網址都是一次性的，不會被別人猜到。
              他點進去看到自己的姓名（你預填的）、要回覆訂婚還是結婚、能不能來、帶不帶伴侶與小孩、有沒有飲食限制。
            </p>
          ),
        },
        {
          heading: "和賓客名單即時連動",
          body: (
            <p>
              賓客送出後，你會在儀表板看到當日回覆統計（已回 / 出席 / 不克 / 待回）。
              桌位圖也會自動把已確認出席的人變成「可以排桌」狀態。
            </p>
          ),
        },
        {
          heading: "也支援紙本喜帖搭配 QR Code",
          body: (
            <p>
              我們提供 QR Code 產生器，可以把每位賓客的回函網址轉成圖片，列印在喜帖內頁或附卡上。
              長輩按掃描器一掃，照樣能回函。
            </p>
          ),
        },
        {
          heading: "可以追蹤誰還沒回",
          body: (
            <p>
              名單會顯示「已寄出邀請」「已開啟連結」「已回覆」三段狀態。
              到了截止日前一週，可以一鍵匯出未回名單，讓媽媽打電話追比較快。
            </p>
          ),
        },
      ]}
    />
  );
}
