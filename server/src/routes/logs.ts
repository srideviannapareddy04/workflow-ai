import { Router } from "express";
import { z } from "zod";
import {
  createWorkLog,
  findTaskById,
  findUserById,
  formatWorkLogForApi,
  listTaskIdsByManager,
  listWorkLogsByEmployee,
  listWorkLogsByTaskIds,
  createAuditEvent,
} from "../db/index.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyWorkLog } from "../services/ai.js";

const router = Router();

const createSchema = z.object({
  taskId: z.string(),
  content: z.string().min(3),
  hoursSpent: z.number().min(0).default(0),
});

router.use(requireAuth);

router.get("/", requireRole("manager"), (req, res) => {
  const taskIds = listTaskIdsByManager(req.user!.userId);
  const logs = listWorkLogsByTaskIds(taskIds).map((log) => {
    const task = findTaskById(log.taskId);
    const employee = findUserById(log.employeeId);
    return formatWorkLogForApi(log, task, employee);
  });
  res.json(logs);
});

router.get("/mine", requireRole("employee"), (req, res) => {
  const logs = listWorkLogsByEmployee(req.user!.userId).map((log) => {
    const task = findTaskById(log.taskId);
    return formatWorkLogForApi(log, task);
  });
  res.json(logs);
});

router.post("/", requireRole("employee"), async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const task = findTaskById(parsed.data.taskId);
  if (!task || task.assigneeId !== req.user!.userId) {
    res.status(403).json({ error: "Task not assigned to you" });
    return;
  }

  let aiVerification;
  try {
    aiVerification = await verifyWorkLog(task, parsed.data.content, parsed.data.hoursSpent);
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI verification failed";
    res.status(503).json({ error: message });
    return;
  }

  const workLog = createWorkLog({
    taskId: task.id,
    employeeId: req.user!.userId,
    content: parsed.data.content,
    hoursSpent: parsed.data.hoursSpent,
    aiVerification,
  });

  createAuditEvent({
    entityType: "worklog",
    entityId: workLog.id,
    action: "worklog.submitted",
    actorId: req.user!.userId,
    actorName: req.user!.name,
    details: {
      verdict: aiVerification.verdict,
      confidence: aiVerification.confidence,
      taskTitle: task.title,
    },
  });

  res.status(201).json(formatWorkLogForApi(workLog, task));
});

export default router;
