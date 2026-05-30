export type UserRole = "manager" | "employee";
export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "completed" | "blocked";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Assignee {
  _id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string;
  assigneeId: Assignee | string;
  overdue?: boolean;
}

export interface AIVerification {
  confidence: number;
  verdict: "genuine" | "review" | "flagged";
  issues: string[];
  summary: string;
  usedAI: boolean;
}

export interface WorkLog {
  _id: string;
  taskId: { _id: string; title: string; status?: string; deadline?: string };
  employeeId?: { name: string; email: string };
  content: string;
  hoursSpent: number;
  aiVerification: AIVerification;
  createdAt: string;
}

export interface AuditEvent {
  _id: string;
  entityType: string;
  action: string;
  actorName: string;
  details: Record<string, unknown>;
  createdAt: string;
}
