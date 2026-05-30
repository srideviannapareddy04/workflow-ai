import { Link } from "react-router-dom";
import {
  Activity,
  Shield,
  Sparkles,
  Clock,
  FileCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: FileCheck,
    title: "Single source of truth",
    desc: "Every task, deadline, and owner in one place — no more spreadsheet chaos.",
  },
  {
    icon: Shield,
    title: "AI work-log verification",
    desc: "LLM flags vague or mismatched daily logs so managers spot bluffing fast.",
  },
  {
    icon: Sparkles,
    title: "Where's My Team?",
    desc: "One-click AI briefing: who's behind, what's at risk, who's overperforming.",
  },
  {
    icon: Clock,
    title: "Tamper-resistant audit trail",
    desc: "Every change logged with timestamp and actor — nothing quietly undone.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-glow">
            <Activity className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold">WorkFlow</span>
        </div>
        <Link to="/login" className="btn-primary">
          Sign in <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>

      <section className="relative overflow-hidden px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-100/80 via-transparent to-transparent" />
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1 text-sm font-medium text-brand-800">
            <Sparkles className="h-4 w-4" />
            AI Full Stack Hackathon · Workforce Accountability
          </p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Tasks tracked.
            <span className="block text-brand-600">Work verified.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">
            WorkFlow replaces spreadsheets and chat chaos with role-based task management,
            daily work logs, and AI that keeps managers informed — not chasing updates.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/login" className="btn-primary px-8 py-3 text-base">
              Try demo
            </Link>
            <a href="#features" className="btn-secondary px-8 py-3 text-base">
              See features
            </a>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-slate-600">
            {["Role-based access", "Overdue alerts", "Audit trail", "Groq AI"].map(
              (t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {t}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-slate-100 bg-white px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-center text-3xl font-bold text-slate-900">
            Built for SMB accountability
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            Not another Jira clone — designed for non-technical teams who need proof of work.
          </p>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card text-left">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-4 py-8 text-center text-sm text-slate-500">
        WorkFlow · Sign in or create your account · Groq API key stays on server/.env only
      </footer>
    </div>
  );
}
