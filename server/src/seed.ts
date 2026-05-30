import "./config/env.js";
import { connectDB } from "./config/db.js";
import { seedDemoData } from "./seedData.js";

async function seed() {
  connectDB();
  await seedDemoData({ reset: true });
  console.log("Seed complete (SQLite). Use the email/password from server/.env to sign in.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
