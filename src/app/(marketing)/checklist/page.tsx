import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "籌備清單" };

export default function ChecklistPage() {
  return (
    <FeatureLanding
      eyebrow="籌備清單 · Checklist"
      title="從提親到歸寧，每一個步驟都不會漏"
      intro="我們把台灣常見的婚禮流程拆成 30 多項任務，從 12 個月前的「決定日期」到婚後的「紅包對帳」，每一項都已經預先排好順序，建立專案後就出現，你只要打勾或改日期即可。"
      sections={[
        {
          heading: "預設任務（可自由刪改）",
          body: (
            <ul className="list-disc pl-6 space-y-1">
              <li>12 個月前：和家長討論規模、決定日期、訂預算</li>
              <li>6-9 個月前：訂會館、選婚紗、拍婚紗、建賓客名單</li>
              <li>3-6 個月前：選喜餅、確認菜單、寄喜帖</li>
              <li>1-2 個月前：追 RSVP、桌位圖、和主持人對流程</li>
              <li>兩週內：禮服試穿、試妝、準備紅包與聘金</li>
              <li>婚禮當週：彩排、迎娶、宴客、二進、送客</li>
              <li>婚禮後：歸寧、紅包對帳、婚紗照交付</li>
            </ul>
          ),
        },
        {
          heading: "可以分配給家人",
          body: (
            <p>
              每項任務都可以指定負責人——媽媽負責喜餅、爸爸負責聘金、伴娘負責迎娶遊戲。
              指定後，他用編輯連結進來，會優先看到自己的任務。
            </p>
          ),
        },
        {
          heading: "農曆截止日支援",
          body: (
            <p>
              很多禮俗（拜祖先、安床、上頭、宴客日）會看農曆。
              清單可同時顯示國曆和農曆，讓你和長輩討論時不會雞同鴨講。
            </p>
          ),
        },
      ]}
    />
  );
}
