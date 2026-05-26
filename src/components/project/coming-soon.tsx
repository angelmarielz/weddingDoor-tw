export default function ComingSoonPage({
  title,
  description,
}: {
  title?: string;
  description?: string;
} = {}) {
  return (
    <div className="max-w-2xl">
      <p className="text-rouge text-xs tracking-widest mb-2">建立中</p>
      <h1 className="font-serif text-3xl mb-4">{title ?? "這個模組正在開發中"}</h1>
      <p className="text-ink-soft leading-relaxed">
        {description ??
          "這個工具的後端與資料模型已經建立完成，介面正在製作中。你可以先到「賓客名單」或「總覽」開始建立資料，這個工具上線後會自動接上你的專案。"}
      </p>
    </div>
  );
}
