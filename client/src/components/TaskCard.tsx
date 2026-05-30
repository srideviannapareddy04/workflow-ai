import type { Task, TaskStatus } from "../lib/types";
import StatusBadge from "./StatusBadge";
import { AlertTriangle, Calendar, User } from "lucide-react";

function getAssignee(task: Task): { name: string; email?: string } | null {
  if (typeof task.assigneeId === "object" && task.assigneeId !== null) {
    return {
      name: task.assigneeId.name,
      email: task.assigneeId.email,
    };
  }
  return null;
}

export default function TaskCard({
  task,
  onStatusChange,
  showAssignee,
}: {
  task: Task;
  onStatusChange?: (id: string, status: TaskStatus) => void;
  showAssignee?: boolean;
}) {
  const assignee = getAssignee(task);

  return (
    <article className="card flex flex-col gap-3 transition hover:border-brand-200">
      {showAssignee && assignee && (
        <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm">
          <User className="h-4 w-4 shrink-0 text-brand-600" />
          <div className="min-w-0">
            <p className="font-semibold text-brand-900">{assignee.name}</p>
            {assignee.email && (
              <p className="truncate text-xs text-brand-700/80">{assignee.email}</p>
            )}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{task.title}</h3>
        <div className="flex flex-wrap gap-2">
          {task.overdue && (
            <span className="badge gap-1 bg-red-100 text-red-700">
              <AlertTriangle className="h-3 w-3" />
              Overdue
            </span>
          )}
          <span
            className={`badge ${
              task.priority === "high"
                ? "bg-red-50 text-red-700"
                : task.priority === "medium"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600"
            }`}
          >
            {task.priority}
          </span>
          <StatusBadge status={task.status} />
        </div>
      </div>
      {task.description && <p className="text-sm text-slate-600 line-clamp-2">{task.description}</p>}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          Due {new Date(task.deadline).toLocaleDateString()}
        </span>
      </div>
      {onStatusChange && (
        <select
          className="input mt-1 text-sm"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value as TaskStatus)}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </select>
      )}
    </article>
  );
}
