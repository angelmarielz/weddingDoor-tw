import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "紅包與禮金帳本" };

export default function GiftsPage() {
  return (
    <FeatureLanding
      eyebrow="紅包帳本 · Gift Ledger"
      title="收禮金、包紅包出去，一張表記得清清楚楚"
      intro="婚禮的金流不只「收賓客紅包」這一筆——你還要包給媒人、主婚人、伴娘伴郎、新祕、攝影、禮車、會館主管…等。我們把『收入』和『支出』分開記，活動結束後紅包不必一張張數，對帳速度快十倍。"
      sections={[
        {
          heading: "收禮金：直接接到賓客名單",
          body: (
            <p>
              每位賓客旁邊都有兩個欄位：「預估收到」與「實際收到」。
              當天禮金桌只要在 iPad 或手機上輸入「賓客姓名 + 金額」，名單就會自動更新。
              統計頁可以看到：總金額、平均金額、最大筆、未到場但仍包紅包的賓客。
            </p>
          ),
        },
        {
          heading: "包紅包出去：依角色預設範本",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>媒人紅包：依地區、媒人輩分</li>
              <li>伴娘 / 伴郎：每人一包</li>
              <li>主婚人 / 介紹人：依長輩傳統</li>
              <li>新祕、攝影、錄影：婚禮當天小費</li>
              <li>禮車司機：象徵性紅包</li>
              <li>會館服務人員：依會館規定</li>
            </ul>
          ),
        },
        {
          heading: "金額禁忌提醒",
          body: (
            <p>
              金額尾數有點講究：6, 8, 9 開頭通常 OK，4 開頭多數會避。
              系統會在你輸入避諱金額時提示一下，可以選擇忽略。
            </p>
          ),
        },
        {
          heading: "匯出給家裡長輩做帳",
          body: (
            <p>
              支援匯出 Excel 與 PDF，可以分「男方收的」「女方收的」分頁，
              方便回家後分開呈報給雙方父母。
            </p>
          ),
        },
      ]}
    />
  );
}
