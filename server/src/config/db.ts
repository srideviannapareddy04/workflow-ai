import { initDb } from "../db/index.js";

export function connectDB(): void {
  initDb();
}
