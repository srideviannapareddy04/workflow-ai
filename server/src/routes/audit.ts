import { Router } from "express";
import { formatAuditForApi, listAuditEvents } from "../db/index.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("manager"));

router.get("/", (_req, res) => {
  const events = listAuditEvents(100).map(formatAuditForApi);
  res.json(events);
});

export default router;
