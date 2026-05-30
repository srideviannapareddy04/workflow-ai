import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import TaskCard from "../components/TaskCard";
import VerdictBadge from "../components/VerdictBadge";
import { api } from "../lib/api";
import type { Task, WorkLog, AuditEvent } from "../lib/types";
import { Sparkles, History, AlertCircle, UserPlus, CheckCircle2, Users } from "lucide-react";

type Employee = { _id: string; name: string; email: string };

export default function ManagerDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [briefing, setBriefing] = useState("");
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tab, setTab] = useState<"tasks" | "logs" | "audit">("tasks");
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    deadline: "",
    assigneeId: "",
  });

  const load = useCallback(async () => {
    const [t, l, a, e] = await Promise.all([
      api.getTasks(),
      api.getLogs(),
      api.getAudit(),
      api.getEmployees(),
    ]);
    setTasks(t);
    setLogs(l);
    setAudit(a);
    setEmployees(e);
    setForm((f) => ({
      ...f,
      assigneeId: f.assigneeId && e.some((emp) => emp._id === f.assigneeId) ? f.assigneeId : e[0]?._id ?? "",
    }));
  }, []);

  useEffect(() => {
    load().catch(console.error);
  }, [load]);

  const selectedEmployee = employees.find((e) => e._id === form.assigneeId);
  const overdueCount = tasks.filter((t) => t.overdue).length;
  const flaggedCount = logs.filter((l) => l.aiVerification.verdict === "flagged").length;

  const handleBriefing = async () => {
    setBriefingLoading(true);
    try {
      const res = await api.getBriefing();
      setBriefing(res.briefing);
    } catch (e) {
      setBriefing(e instanceof Error ? e.message : "Failed to generate briefing");
    } finally {
      setBriefingLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setAssignSuccess(null);

    if (!form.assigneeId) {
      setFormError("Select an employee to assign this task to.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createTask(form);
      const assigneeName =
        typeof created.assigneeId === "object" ? created.assigneeId.name : selectedEmployee?.name;

      setTasks((prev) => {
        const exists = prev.some((t) => t._id === created._id);
        if (exists) return prev.map((t) => (t._id === created._id ? created : t));
        return [created, ...prev];
      });

      setAssignSuccess(
        `"${created.title}" assigned to ${assigneeName ?? "employee"} — visible on their dashboard now.`
      );
      setForm({
        title: "",
        description: "",
        priority: "medium",
        deadline: "",
        assigneeId: form.assigneeId,
      });
      load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to assign task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      title="Manager Command Center"
      subtitle="Track your team, verify work logs, and get AI briefings in one place."
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card border-l-4 border-l-brand-500">
          <p className="text-sm text-slate-500">Active tasks</p>
          <p className="font-display text-3xl font-bold text-slate-900">{tasks.length}</p>
        </div>
        <div className="card border-l-4 border-l-red-500">
          <p className="text-sm text-slate-500">Overdue</p>
          <p className="font-display text-3xl font-bold text-red-600">{overdueCount}</p>
        </div>
        <div className="card border-l-4 border-l-amber-500">
          <p className="text-sm text-slate-500">Flagged logs</p>
          <p className="font-display text-3xl font-bold text-amber-600">{flaggedCount}</p>
        </div>
      </div>

      <div className="card mb-8 border-brand-100 bg-gradient-to-br from-white to-brand-50/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Sparkles className="h-5 w-5 text-brand-600" />
              Where&apos;s My Team?
            </h2>
            <p className="text-sm text-slate-600">AI briefing — who&apos;s behind, at risk, or overperforming</p>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={handleBriefing}
            disabled={briefingLoading}
          >
            {briefingLoading ? "Generating…" : "Generate briefing"}
          </button>
        </div>
        {briefing && (
          <div className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-100 bg-white p-4 text-sm leading-relaxed text-slate-700">
            {briefing}
          </div>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {(["tasks", "logs", "audit"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
              tab === t ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "tasks" && (
        <>
          <div className="card mb-8 border-2 border-brand-200 shadow-glow">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <UserPlus className="h-5 w-5 text-brand-600" />
                  Assign task to employee
                </h2>
                <p className="text-sm text-slate-600">
                  Choose a team member — the task appears on their dashboard immediately.
                </p>
              </div>
              {employees.length > 0 && (
                <span className="badge bg-brand-100 text-brand-800">
                  <Users className="mr-1 inline h-3 w-3" />
                  {employees.length} employee{employees.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {employees.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
                <p className="font-medium text-slate-800">No employees to assign yet</p>
                <p className="mt-1">
                  Ask a teammate to{" "}
                  <Link to="/register" className="font-semibold text-brand-600 hover:underline">
                    register as Employee
                  </Link>
                  , or add <code className="rounded bg-slate-200 px-1">EMPLOYEE_EMAIL</code> in{" "}
                  <code className="rounded bg-slate-200 px-1">server/.env</code> and run{" "}
                  <code className="rounded bg-slate-200 px-1">npm run seed</code>.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap gap-2">
                  {employees.map((emp) => (
                    <button
                      key={emp._id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, assigneeId: emp._id }))}
                      className={`rounded-xl border px-4 py-2 text-left text-sm transition ${
                        form.assigneeId === emp._id
                          ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/30"
                          : "border-slate-200 bg-white hover:border-brand-300"
                      }`}
                    >
                      <span className="font-semibold text-slate-900">{emp.name}</span>
                      <span className="block text-xs text-slate-500">{emp.email}</span>
                    </button>
                  ))}
                </div>

                {selectedEmployee && (
                  <p className="mb-4 text-sm text-brand-800">
                    Assigning to: <strong>{selectedEmployee.name}</strong> ({selectedEmployee.email})
                  </p>
                )}

                <form onSubmit={handleCreateTask} className="grid gap-4 sm:grid-cols-2">
                  <input
                    className="input sm:col-span-2"
                    placeholder="Task title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                  <textarea
                    className="input sm:col-span-2"
                    placeholder="Description"
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                  <select
                    className="input"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">High priority</option>
                  </select>
                  <input
                    type="date"
                    className="input"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    required
                  />
                  <label className="sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Assign to</span>
                    <select
                      className="input"
                      value={form.assigneeId}
                      onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                      required
                    >
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>
                          {emp.name} — {emp.email}
                        </option>
                      ))}
                    </select>
                  </label>
                  {formError && (
                    <p className="sm:col-span-2 text-sm text-red-600">{formError}</p>
                  )}
                  {assignSuccess && (
                    <p className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 sm:col-span-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      {assignSuccess}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="btn-primary sm:col-span-2"
                    disabled={submitting || !form.assigneeId}
                  >
                    {submitting ? "Assigning…" : `Assign task to ${selectedEmployee?.name ?? "employee"}`}
                  </button>
                </form>
              </>
            )}
          </div>

          <h3 className="mb-4 font-display text-lg font-bold text-slate-900">Assigned tasks</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} showAssignee />
            ))}
            {tasks.length === 0 && (
              <p className="text-slate-500 sm:col-span-3">
                No tasks assigned yet. Use the form above to assign work to an employee.
              </p>
            )}
          </div>
        </>
      )}

      {tab === "logs" && (
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log._id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">
                    {(log.taskId as { title: string }).title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {log.employeeId?.name} · {new Date(log.createdAt).toLocaleString()} ·{" "}
                    {log.hoursSpent}h
                  </p>
                </div>
                <VerdictBadge verification={log.aiVerification} />
              </div>
              <p className="mt-3 text-sm text-slate-700">{log.content}</p>
              {log.aiVerification.issues.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-amber-800">
                  {log.aiVerification.issues.map((issue) => (
                    <li key={issue} className="flex gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {issue}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-xs italic text-slate-500">{log.aiVerification.summary}</p>
            </div>
          ))}
          {logs.length === 0 && <p className="text-slate-500">No work logs submitted yet.</p>}
        </div>
      )}

      {tab === "audit" && (
        <div className="space-y-2">
          {audit.map((ev) => (
            <div
              key={ev._id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm"
            >
              <History className="h-4 w-4 text-slate-400" />
              <span className="font-medium text-slate-900">{ev.actorName}</span>
              <span className="text-slate-500">{ev.action}</span>
              <span className="ml-auto text-xs text-slate-400">
                {new Date(ev.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
