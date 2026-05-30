import { Router } from "express";
import { listTasksByManager, listWorkLogsByTaskIds, listTaskIdsByManager } from "../db/index.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { generateManagerBriefing } from "../services/ai.js";

const router = Router();

router.use(requireAuth, requireRole("manager"));

router.post("/briefing", async (req, res) => {
  const tasks = listTasksByManager(req.user!.userId);
  const taskIds = listTaskIdsByManager(req.user!.userId);
  const recentLogs = listWorkLogsByTaskIds(taskIds, 20);

  const now = new Date();
  const lines: string[] = [`Manager: ${req.user!.name}`, `Date: ${now.toISOString().slice(0, 10)}`, ""];

  const overdue = tasks.filter((t) => t.status !== "completed" && new Date(t.deadline) < now);
  lines.push(`Overdue tasks (${overdue.length}):`);
  overdue.forEach((t) => {
    lines.push(`- ${t.title} → ${t.assignee?.name ?? "unknown"} (${t.status}, ${t.priority})`);
  });

  lines.push("", "All tasks:");
  tasks.forEach((t) => {
    const od = t.status !== "completed" && new Date(t.deadline) < now ? " [OVERDUE]" : "";
    lines.push(
      `- ${t.title} | ${t.assignee?.name} | ${t.status} | due ${new Date(t.deadline).toLocaleDateString()}${od}`
    );
  });

  const flagged = recentLogs.filter((l) => l.aiVerification.verdict === "flagged");
  lines.push("", `Flagged work logs (${flagged.length}):`);
  flagged.forEach((l) => {
    lines.push(`- confidence ${l.aiVerification.confidence}%: ${l.aiVerification.summary}`);
  });

  try {
    const briefing = await generateManagerBriefing(lines.join("\n"));
    res.json({ briefing, generatedAt: now.toISOString(), taskCount: tasks.length, poweredBy: "groq" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI briefing failed";
    res.status(503).json({ error: message });
  }
});

export default router;
