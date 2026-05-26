import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "喜宴菜單" };

export default function MenuPage() {
  return (
    <FeatureLanding
      eyebrow="喜宴菜單 · Reception Menu"
      title="十二道菜的台灣婚宴範本，列印出來給賓客看"
      intro="台灣婚宴標準是十二道菜（取「十全十美再加二」），我們提供常見會館的菜色範本，你可以依會館實際菜單調整，列印出來放在桌上給賓客參考。"
      sections={[
        {
          heading: "支援素食、過敏標註",
          body: (
            <p>
              每道菜都可以勾選「全素」「蛋奶素」並標註過敏原（甲殼類、堅果、麩質…），
              全素賓客的桌上會列印「素食版菜單」，避免上錯。
            </p>
          ),
        },
        {
          heading: "可以印成桌牌、菜單卡或喜帖內頁",
          body: (
            <p>
              提供三種版型：桌牌（每桌一張，雙面）、
              菜單小卡（每位賓客一張，可以帶回家當紀念）、
              喜帖內頁（隨喜帖一起寄出）。
            </p>
          ),
        },
      ]}
    />
  );
}
