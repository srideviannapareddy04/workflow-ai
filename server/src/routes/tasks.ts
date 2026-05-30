import { Router } from "express";
import { z } from "zod";
import {
  createTask,
  findTaskById,
  findUserById,
  formatTaskForApi,
  listTasksByAssignee,
  listTasksByManager,
  updateTask,
  createAuditEvent,
} from "../db/index.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  deadline: z.string(),
  assigneeId: z.string(),
});

const updateSchema = z.object({
  status: z.enum(["todo", "in_progress", "completed", "blocked"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
});

function isOverdue(deadline: string, status: string): boolean {
  return status !== "completed" && new Date(deadline) < new Date();
}

router.use(requireAuth);

router.get("/", (req, res) => {
  const items =
    req.user!.role === "employee"
      ? listTasksByAssignee(req.user!.userId)
      : listTasksByManager(req.user!.userId);

  const enriched = items.map((t) => ({
    ...formatTaskForApi(t, t.assignee),
    overdue: isOverdue(t.deadline, t.status),
  }));

  res.json(enriched);
});

router.post("/", requireRole("manager"), (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const assignee = findUserById(parsed.data.assigneeId);
  if (!assignee || assignee.role !== "employee") {
    res.status(400).json({ error: "Invalid assignee" });
    return;
  }

  const task = createTask({
    title: parsed.data.title,
    description: parsed.data.description ?? "",
    priority: parsed.data.priority,
    deadline: new Date(parsed.data.deadline).toISOString(),
    assigneeId: assignee.id,
    createdById: req.user!.userId,
  });

  createAuditEvent({
    entityType: "task",
    entityId: task.id,
    action: "task.created",
    actorId: req.user!.userId,
    actorName: req.user!.name,
    details: { title: task.title, assignee: assignee.name },
  });

  res.status(201).json({ ...formatTaskForApi(task, assignee), overdue: false });
});

router.patch("/:id", (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const task = findTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const isAssignee = task.assigneeId === req.user!.userId;
  const isManager = req.user!.role === "manager";

  if (!isAssignee && !isManager) {
    res.status(403).json({ error: "Not allowed" });
    return;
  }

  if (parsed.data.title && !isManager) {
    res.status(403).json({ error: "Only manager can edit task details" });
    return;
  }

  const updated = updateTask(task.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  createAuditEvent({
    entityType: "task",
    entityId: task.id,
    action: "task.updated",
    actorId: req.user!.userId,
    actorName: req.user!.name,
    details: parsed.data,
  });

  const assignee = findUserById(updated.assigneeId);
  res.json({
    ...formatTaskForApi(updated, assignee),
    overdue: isOverdue(updated.deadline, updated.status),
  });
});

export default router;
