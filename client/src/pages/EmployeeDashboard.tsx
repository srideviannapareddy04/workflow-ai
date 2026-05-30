import { useCallback, useEffect, useState } from "react";
import Layout from "../components/Layout";
import TaskCard from "../components/TaskCard";
import VerdictBadge from "../components/VerdictBadge";
import { api } from "../lib/api";
import type { Task, TaskStatus, WorkLog } from "../lib/types";
import { ClipboardList } from "lucide-react";

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [selectedTask, setSelectedTask] = useState("");
  const [content, setContent] = useState("");
  const [hours, setHours] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<WorkLog | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [t, l] = await Promise.all([api.getTasks(), api.getMyLogs()]);
    setTasks(t);
    setLogs(l);
    if (!selectedTask && t[0]) setSelectedTask(t[0]._id);
  }, [selectedTask]);

  useEffect(() => {
    load().catch(console.error);
  }, [load]);

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    await api.updateTask(id, { status });
    load();
  };

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await api.submitLog({
        taskId: selectedTask,
        content,
        hoursSpent: hours,
      });
      setLastResult(result);
      setContent("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit log");
    } finally {
      setSubmitting(false);
    }
  };

  const openTasks = tasks.filter((t) => t.status !== "completed");

  return (
    <Layout
      title="My Work"
      subtitle="Your assigned tasks, status updates, and daily accountability logs."
    >
      <div className="grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <ClipboardList className="h-5 w-5 text-brand-600" />
            Assigned tasks ({openTasks.length} open)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        </section>

        <section className="lg:col-span-2">
          <div className="card sticky top-24">
            <h2 className="font-display text-lg font-bold text-slate-900">Daily work log</h2>
            <p className="mt-1 text-sm text-slate-600">
              Describe real work — AI verifies alignment and flags vague entries.
            </p>
            <form onSubmit={handleSubmitLog} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Task</label>
                <select
                  className="input"
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value)}
                  required
                >
                  {tasks.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Hours spent</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  className="input"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">What did you accomplish?</label>
                <textarea
                  className="input"
                  rows={5}
                  placeholder="Be specific: actions taken, outcomes, blockers…"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? "Verifying…" : "Submit log (AI verify)"}
              </button>
            </form>

            {lastResult && (
              <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-700">Latest verification</p>
                <div className="mt-2">
                  <VerdictBadge verification={lastResult.aiVerification} />
                </div>
                <p className="mt-2 text-sm text-slate-600">{lastResult.aiVerification.summary}</p>
              </div>
            )}

            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Recent logs
              </p>
              <ul className="mt-2 space-y-2">
                {logs.slice(0, 5).map((log) => (
                  <li key={log._id} className="text-sm">
                    <span className="font-medium">{(log.taskId as { title: string }).title}</span>
                    <span className="ml-2 text-slate-500">
                      — {log.aiVerification.verdict}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              Tip: Mention specific work on <strong>Create Landing Page</strong> (layout, sections,
              testing) for a stronger AI verification score.
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
