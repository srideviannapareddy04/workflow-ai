export type UserRole = "manager" | "employee";
export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "completed" | "blocked";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  managerId: string | null;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string;
  assigneeId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIVerification {
  confidence: number;
  verdict: "genuine" | "review" | "flagged";
  issues: string[];
  summary: string;
  usedAI: boolean;
}

export interface WorkLog {
  id: string;
  taskId: string;
  employeeId: string;
  content: string;
  hoursSpent: number;
  aiVerification: AIVerification;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  entityType: "task" | "worklog" | "user";
  entityId: string;
  action: string;
  actorId: string;
  actorName: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface TaskWithAssignee extends Task {
  assignee?: Pick<User, "id" | "name" | "email">;
}
