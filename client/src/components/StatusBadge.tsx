import type { TaskStatus } from "../lib/types";

const styles: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-brand-100 text-brand-800",
  completed: "bg-emerald-100 text-emerald-800",
  blocked: "bg-amber-100 text-amber-800",
};

const labels: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
  blocked: "Blocked",
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
}
