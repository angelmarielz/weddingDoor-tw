import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "婚禮預算試算" };

export default function BudgetPage() {
  return (
    <FeatureLanding
      eyebrow="預算試算 · Budget"
      title="台灣婚禮要花的每一筆，分類好讓你看得清"
      intro="一場台北雙場婚禮（訂婚 + 結婚）平均約 60 - 100 萬，但實際數字依會館等級、婚紗等級、聘金多少差距非常大。我們預設了 16 個常見項目分類（含預備金 12%），讓你能很快地把預算填好、把實際支出記下來、把訂金尾款分開追。"
      sections={[
        {
          heading: "預設分類（適用台灣婚禮）",
          body: (
            <ul className="list-disc pl-6 grid sm:grid-cols-2 gap-y-1">
              <li>婚宴會館 / 餐廳</li>
              <li>婚紗攝影 / 錄影</li>
              <li>新祕 / 造型</li>
              <li>禮服 / 西服</li>
              <li>婚戒 / 對戒</li>
              <li>喜餅 / 伴手禮</li>
              <li>聘金 / 六禮十二禮</li>
              <li>鮮花 / 佈置</li>
              <li>主持人 / 樂團</li>
              <li>禮車</li>
              <li>喜帖 / 印刷</li>
              <li>婚禮顧問</li>
              <li>蜜月旅行</li>
              <li>雜支 / 預備金（建議 12%）</li>
            </ul>
          ),
        },
        {
          heading: "訂金、尾款、實際支出分開記",
          body: (
            <p>
              每一筆支出有四個欄位：預估金額、訂金、實際支出、付款日期。
              你可以一眼看出「訂金已付的還剩多少要尾款」、「這個月要付哪幾筆」。
              ATM 轉帳明細直接複製到備註欄，未來對帳很快。
            </p>
          ),
        },
        {
          heading: "預備金一定要留",
          body: (
            <p>
              建議至少留總預算的 12 - 15% 當預備金——花最多錢的常常是「沒想到」的部分：
              加菜、改場地佈置、突然要送多一份伴娘紅包、結婚前一週的會館加價。
              預備金分類預設就有，動到的時候自己心裡有底。
            </p>
          ),
        },
      ]}
    />
  );
}
