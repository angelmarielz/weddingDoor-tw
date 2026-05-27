import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "紅包 / 聘金 / 嫁妝 行情表（台 / 港 / 星馬 / 北美）",
  description:
    "華人婚禮的紅包、聘金、嫁妝、總預算分配 常見金額參考，依台灣、香港、新加坡馬來西亞、北美華人地區呈現。",
};

export default function RedEnvelopeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
