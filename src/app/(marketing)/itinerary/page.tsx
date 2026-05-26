import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "婚禮籌備時程表" };

export default function ItineraryPage() {
  return (
    <FeatureLanding
      eyebrow="籌備時程 · Long-term Timeline"
      title="把『一年』拆成『這個月該做什麼』"
      intro="婚禮籌備最大的壓力來源不是事情多，而是不知道現在該先處理哪一件。我們把預設清單對應到時間軸，你打開來就能看到本週、本月、下個月分別有哪些任務，不用再對著一張長長的待辦發呆。"
      sections={[
        {
          heading: "三種視圖切換",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>月曆視圖：一眼看到整年</li>
              <li>清單視圖：依倒數排序</li>
              <li>看板視圖：未開始 / 進行中 / 已完成</li>
            </ul>
          ),
        },
        {
          heading: "和賓客名單、預算、廠商連動",
          body: (
            <p>
              「寄喜帖」這項任務可以連到賓客名單；
              「付會館尾款」可以連到預算項目；
              「和攝影師簽約」可以連到廠商資料。
              不用同一件事在好幾個地方重複寫。
            </p>
          ),
        },
      ]}
    />
  );
}
