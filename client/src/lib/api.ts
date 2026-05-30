const API_URL = import.meta.env.VITE_API_URL || "/api";

function getToken(): string | null {
  return localStorage.getItem("workflow_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      "Cannot reach the API. Start the backend: cd server && npm run dev (or npm run dev from project root)."
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err =
      typeof data.error === "string"
        ? data.error
        : data.message || JSON.stringify(data.error) || "Request failed";
    throw new Error(err);
  }
  return data as T;
}

export const api = {
  getHealth: () =>
    request<{ status: string; ai: string; aiModel?: string; database: string }>("/health"),
  register: (body: {
    name: string;
    email: string;
    password: string;
    role: "manager" | "employee";
  }) =>
    request<{ id: string; name: string; email: string; role: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; name: string; email: string; role: string } }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    ),
  getEmployees: () => request<{ _id: string; name: string; email: string }[]>("/auth/employees"),
  getTasks: () => request<import("./types").Task[]>("/tasks"),
  createTask: (body: Record<string, unknown>) =>
    request<import("./types").Task>("/tasks", { method: "POST", body: JSON.stringify(body) }),
  updateTask: (id: string, body: Record<string, unknown>) =>
    request<import("./types").Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  getLogs: () => request<import("./types").WorkLog[]>("/logs"),
  getMyLogs: () => request<import("./types").WorkLog[]>("/logs/mine"),
  submitLog: (body: { taskId: string; content: string; hoursSpent: number }) =>
    request<import("./types").WorkLog>("/logs", { method: "POST", body: JSON.stringify(body) }),
  getBriefing: () =>
    request<{ briefing: string; generatedAt: string; taskCount: number }>("/ai/briefing", {
      method: "POST",
    }),
  getAudit: () => request<import("./types").AuditEvent[]>("/audit"),
};
