import { envFileLoaded, groqKeyLoaded } from "./config/env.js";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { seedDemoData } from "./seedData.js";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import logRoutes from "./routes/logs.js";
import aiRoutes from "./routes/ai.js";
import auditRoutes from "./routes/audit.js";
import { isAiConfigured, getAiModel } from "./services/ai.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "WorkFlow API",
    database: "sqlite",
    ai: isAiConfigured() ? "groq" : "not-configured",
    aiProvider: "groq",
    aiModel: getAiModel(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/audit", auditRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

async function main() {
  connectDB();
  await seedDemoData();
  const server = app.listen(PORT, () => {
    console.log(`WorkFlow API on http://localhost:${PORT}`);
    if (envFileLoaded) console.log(`Loaded env from: ${envFileLoaded}`);
    if (groqKeyLoaded && isAiConfigured()) {
      console.log(`Groq AI enabled — model: ${getAiModel()}`);
    } else {
      console.warn(
        "GROQ_API_KEY not loaded — add it to server/.env (UTF-8), save, then restart. https://console.groq.com/keys"
      );
    }
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\nPort ${PORT} is already in use. Stop the old server (Ctrl+C in other terminals), or run:\n` +
          `  npx kill-port ${PORT}\nThen run npm run dev again.\n`
      );
      process.exit(1);
    }
    throw err;
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
