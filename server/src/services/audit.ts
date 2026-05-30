import { createAuditEvent } from "../db/index.js";

export function logAudit(params: {
  entityType: "task" | "worklog" | "user";
  entityId: string;
  action: string;
  actorId: string;
  actorName: string;
  details?: Record<string, unknown>;
}): void {
  createAuditEvent(params);
}
