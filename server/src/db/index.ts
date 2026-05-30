import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import type {
  User,
  Task,
  WorkLog,
  AuditEvent,
  AIVerification,
  TaskWithAssignee,
  UserRole,
  TaskPriority,
  TaskStatus,
} from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPath = path.join(__dirname, "../../data/workflow.db");

let db: Database.Database;

export function initDb(dbPath = process.env.DATABASE_PATH || defaultPath): Database.Database {
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('manager', 'employee')),
      manager_id TEXT REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'todo',
      deadline TEXT NOT NULL,
      assignee_id TEXT NOT NULL REFERENCES users(id),
      created_by_id TEXT NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS work_logs (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES tasks(id),
      employee_id TEXT NOT NULL REFERENCES users(id),
      content TEXT NOT NULL,
      hours_spent REAL NOT NULL DEFAULT 0,
      ai_verification TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_events (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  console.log(`SQLite database: ${dbPath}`);
  return db;
}

export function getDb(): Database.Database {
  if (!db) throw new Error("Database not initialized. Call initDb() first.");
  return db;
}

export function clearAll(): void {
  const d = getDb();
  d.exec("DELETE FROM audit_events; DELETE FROM work_logs; DELETE FROM tasks; DELETE FROM users;");
}

// --- Users ---

function rowToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    name: row.name as string,
    email: row.email as string,
    passwordHash: row.password_hash as string,
    role: row.role as UserRole,
    managerId: (row.manager_id as string) || null,
    createdAt: row.created_at as string,
  };
}

export function countUsers(): number {
  const row = getDb().prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  return row.c;
}

export function findUserByEmail(email: string): User | undefined {
  const row = getDb().prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
  return row ? rowToUser(row as Record<string, unknown>) : undefined;
}

export function findUserById(id: string): User | undefined {
  const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(id);
  return row ? rowToUser(row as Record<string, unknown>) : undefined;
}

export function listEmployees(): User[] {
  return getDb()
    .prepare("SELECT * FROM users WHERE role = 'employee' ORDER BY name")
    .all()
    .map((r) => rowToUser(r as Record<string, unknown>));
}

export function createUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  managerId?: string;
}): User {
  const id = randomUUID();
  getDb()
    .prepare(
      `INSERT INTO users (id, name, email, password_hash, role, manager_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(id, data.name, data.email.toLowerCase(), data.passwordHash, data.role, data.managerId ?? null);
  return findUserById(id)!;
}

// --- Tasks ---

function rowToTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    priority: row.priority as TaskPriority,
    status: row.status as TaskStatus,
    deadline: row.deadline as string,
    assigneeId: row.assignee_id as string,
    createdById: row.created_by_id as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function formatTaskForApi(task: Task, assignee?: User) {
  return {
    _id: task.id,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    deadline: task.deadline,
    assigneeId: assignee
      ? { _id: assignee.id, name: assignee.name, email: assignee.email }
      : task.assigneeId,
    createdById: task.createdById,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function findTaskById(id: string): Task | undefined {
  const row = getDb().prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  return row ? rowToTask(row as Record<string, unknown>) : undefined;
}

export function listTasksByAssignee(assigneeId: string): TaskWithAssignee[] {
  const rows = getDb()
    .prepare("SELECT * FROM tasks WHERE assignee_id = ? ORDER BY deadline")
    .all(assigneeId) as Record<string, unknown>[];
  return rows.map((r) => {
    const task = rowToTask(r);
    return { ...task, assignee: findUserById(task.assigneeId) };
  });
}

export function listTasksByManager(managerId: string): TaskWithAssignee[] {
  const rows = getDb()
    .prepare("SELECT * FROM tasks WHERE created_by_id = ? ORDER BY deadline")
    .all(managerId) as Record<string, unknown>[];
  return rows.map((r) => {
    const task = rowToTask(r);
    return { ...task, assignee: findUserById(task.assigneeId) };
  });
}

export function createTask(data: {
  title: string;
  description: string;
  priority: TaskPriority;
  deadline: string;
  assigneeId: string;
  createdById: string;
  status?: TaskStatus;
}): Task {
  const id = randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO tasks (id, title, description, priority, status, deadline, assignee_id, created_by_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      data.title,
      data.description,
      data.priority,
      data.status ?? "todo",
      data.deadline,
      data.assigneeId,
      data.createdById,
      now,
      now
    );
  return findTaskById(id)!;
}

export function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "description" | "priority" | "status">>
): Task | undefined {
  const task = findTaskById(id);
  if (!task) return undefined;

  const updated = {
    title: patch.title ?? task.title,
    description: patch.description ?? task.description,
    priority: patch.priority ?? task.priority,
    status: patch.status ?? task.status,
    updatedAt: new Date().toISOString(),
  };

  getDb()
    .prepare(
      `UPDATE tasks SET title = ?, description = ?, priority = ?, status = ?, updated_at = ? WHERE id = ?`
    )
    .run(updated.title, updated.description, updated.priority, updated.status, updated.updatedAt, id);

  return findTaskById(id);
}

export function listTaskIdsByManager(managerId: string): string[] {
  return (
    getDb().prepare("SELECT id FROM tasks WHERE created_by_id = ?").all(managerId) as { id: string }[]
  ).map((r) => r.id);
}

// --- Work logs ---

function rowToWorkLog(row: Record<string, unknown>): WorkLog {
  return {
    id: row.id as string,
    taskId: row.task_id as string,
    employeeId: row.employee_id as string,
    content: row.content as string,
    hoursSpent: row.hours_spent as number,
    aiVerification: JSON.parse(row.ai_verification as string) as AIVerification,
    createdAt: row.created_at as string,
  };
}

export function formatWorkLogForApi(log: WorkLog, task?: Task, employee?: User) {
  return {
    _id: log.id,
    taskId: task
      ? { _id: task.id, title: task.title, status: task.status, deadline: task.deadline }
      : log.taskId,
    employeeId: employee ? { name: employee.name, email: employee.email } : log.employeeId,
    content: log.content,
    hoursSpent: log.hoursSpent,
    aiVerification: log.aiVerification,
    createdAt: log.createdAt,
  };
}

export function createWorkLog(data: {
  taskId: string;
  employeeId: string;
  content: string;
  hoursSpent: number;
  aiVerification: AIVerification;
}): WorkLog {
  const id = randomUUID();
  getDb()
    .prepare(
      `INSERT INTO work_logs (id, task_id, employee_id, content, hours_spent, ai_verification)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(id, data.taskId, data.employeeId, data.content, data.hoursSpent, JSON.stringify(data.aiVerification));
  const row = getDb().prepare("SELECT * FROM work_logs WHERE id = ?").get(id);
  if (!row) throw new Error("Failed to create work log");
  return rowToWorkLog(row as Record<string, unknown>);
}

export function listWorkLogsByTaskIds(taskIds: string[], limit = 50): WorkLog[] {
  if (taskIds.length === 0) return [];
  const placeholders = taskIds.map(() => "?").join(",");
  const rows = getDb()
    .prepare(
      `SELECT * FROM work_logs WHERE task_id IN (${placeholders}) ORDER BY created_at DESC LIMIT ?`
    )
    .all(...taskIds, limit) as Record<string, unknown>[];
  return rows.map(rowToWorkLog);
}

export function listWorkLogsByEmployee(employeeId: string): WorkLog[] {
  return getDb()
    .prepare("SELECT * FROM work_logs WHERE employee_id = ? ORDER BY created_at DESC")
    .all(employeeId)
    .map((r) => rowToWorkLog(r as Record<string, unknown>));
}

// --- Audit ---

export function createAuditEvent(data: {
  entityType: "task" | "worklog" | "user";
  entityId: string;
  action: string;
  actorId: string;
  actorName: string;
  details?: Record<string, unknown>;
}): void {
  getDb()
    .prepare(
      `INSERT INTO audit_events (id, entity_type, entity_id, action, actor_id, actor_name, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      randomUUID(),
      data.entityType,
      data.entityId,
      data.action,
      data.actorId,
      data.actorName,
      JSON.stringify(data.details ?? {})
    );
}

export function listAuditEvents(limit = 100): AuditEvent[] {
  return getDb()
    .prepare("SELECT * FROM audit_events ORDER BY created_at DESC LIMIT ?")
    .all(limit)
    .map((row) => {
      const r = row as Record<string, unknown>;
      return {
        id: r.id as string,
        entityType: r.entity_type as AuditEvent["entityType"],
        entityId: r.entity_id as string,
        action: r.action as string,
        actorId: r.actor_id as string,
        actorName: r.actor_name as string,
        details: JSON.parse(r.details as string) as Record<string, unknown>,
        createdAt: r.created_at as string,
      };
    });
}

export function formatAuditForApi(ev: AuditEvent) {
  return {
    _id: ev.id,
    entityType: ev.entityType,
    entityId: ev.entityId,
    action: ev.action,
    actorName: ev.actorName,
    details: ev.details,
    createdAt: ev.createdAt,
  };
}
