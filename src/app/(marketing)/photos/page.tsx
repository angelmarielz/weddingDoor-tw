import { FeatureLanding } from "@/components/site/feature-landing";

export const metadata = { title: "婚禮相簿" };

export default function PhotosPage() {
  return (
    <FeatureLanding
      eyebrow="婚禮相簿 · Wedding Album"
      title="婚紗照、賓客照、活動照都收在這裡"
      intro="婚紗照拍完攝影師會給你一批，當天現場攝影師也會給你一批，可是賓客的手機裡還有好多照片你拿不到。我們的相簿支援『新人上傳』和『賓客上傳』兩個區，活動結束的當週就能把所有人的角度收齊。"
      sections={[
        {
          heading: "私密區 / 公開區",
          body: (
            <p>
              你可以把婚紗照標為「公開」放在婚禮網站上、把當天的家族合照標為「私密」只給家人看。
              每張照片都可以單獨切換可見度。
            </p>
          ),
        },
        {
          heading: "賓客也能上傳，不用裝 App",
          body: (
            <p>
              你會拿到一個專屬的「上傳連結」，可以印在桌牌上或丟到 LINE 群組。
              賓客點進去就能直接上傳照片，不需要註冊、不需要安裝 App。
              所有上傳會先進入「待審核區」，由你決定要不要加入相簿。
            </p>
          ),
        },
        {
          heading: "可批次下載打包成 ZIP",
          body: (
            <p>活動結束想把所有原檔下載備份？按一個按鈕就會壓縮成 ZIP 寄到你 Email。</p>
          ),
        },
      ]}
    />
  );
}
