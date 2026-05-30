import type { AIVerification } from "../lib/types";
import { ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";

const config = {
  genuine: {
    className: "bg-emerald-100 text-emerald-800",
    icon: ShieldCheck,
    label: "Genuine",
  },
  review: {
    className: "bg-amber-100 text-amber-800",
    icon: ShieldQuestion,
    label: "Review",
  },
  flagged: {
    className: "bg-red-100 text-red-800",
    icon: ShieldAlert,
    label: "Flagged",
  },
};

export default function VerdictBadge({ verification }: { verification: AIVerification }) {
  const c = config[verification.verdict];
  const Icon = c.icon;
  return (
    <span className={`badge gap-1 ${c.className}`}>
      <Icon className="h-3 w-3" />
      {c.label} · {verification.confidence}%
    </span>
  );
}
