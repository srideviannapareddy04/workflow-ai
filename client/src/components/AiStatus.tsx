import { useEffect, useState } from "react";
import { Sparkles, AlertTriangle } from "lucide-react";
import { api } from "../lib/api";

export default function AiStatus() {
  const [status, setStatus] = useState<"loading" | "groq" | "missing">("loading");

  const check = () => {
    api
      .getHealth()
      .then((h) => setStatus(h.ai === "groq" ? "groq" : "missing"))
      .catch(() => setStatus("missing"));
  };

  useEffect(() => {
    check();
    const id = window.setInterval(check, 10000);
    return () => window.clearInterval(id);
  }, []);

  if (status === "loading") return null;

  if (status === "groq") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
        <Sparkles className="h-3.5 w-3.5" />
        Groq AI connected
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900"
      title="Add GROQ_API_KEY to server/.env and restart"
    >
      <AlertTriangle className="h-3.5 w-3.5" />
      Add Groq key in server/.env
    </span>
  );
}
