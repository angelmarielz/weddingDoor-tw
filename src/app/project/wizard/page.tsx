import { WizardClient } from "./wizard-client";

export const metadata = {
  title: "婚禮性格測驗",
  description:
    "12 個問題，3 分鐘，幫你算出婚禮性格類型並預填整個籌備空間。",
};

export default function WizardPage() {
  return <WizardClient />;
}
