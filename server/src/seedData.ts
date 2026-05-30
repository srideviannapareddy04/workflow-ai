import bcrypt from "bcryptjs";
import { clearAll, createUser, createTask, findUserByEmail, countUsers } from "./db/index.js";

export async function seedDemoData(options: { reset?: boolean } = {}): Promise<void> {
  const managerEmail = process.env.MANAGER_EMAIL?.trim().toLowerCase();
  const managerPassword = process.env.MANAGER_PASSWORD;
  const managerName = process.env.MANAGER_NAME?.trim() || "Manager";
  const employeeEmail = process.env.EMPLOYEE_EMAIL?.trim().toLowerCase();
  const employeePassword = process.env.EMPLOYEE_PASSWORD || managerPassword;
  const employeeName = process.env.EMPLOYEE_NAME?.trim() || "Employee";

  if (!managerEmail || !managerPassword) {
    if (countUsers() === 0) {
      console.log(
        "No users in database. Set MANAGER_EMAIL + MANAGER_PASSWORD in server/.env and restart, or sign up at /register"
      );
    }
    return;
  }

  if (options.reset) {
    clearAll();
  } else if (findUserByEmail(managerEmail)) {
    return;
  }

  const managerHash = await bcrypt.hash(managerPassword, 10);
  const manager = createUser({
    name: managerName,
    email: managerEmail,
    passwordHash: managerHash,
    role: "manager",
  });

  let employee = null;
  if (employeeEmail && employeePassword) {
    const employeeHash = await bcrypt.hash(employeePassword, 10);
    employee = createUser({
      name: employeeName,
      email: employeeEmail,
      passwordHash: employeeHash,
      role: "employee",
      managerId: manager.id,
    });
  }

  if (employee) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    createTask({
      title: "Prepare weekly inventory report",
      description: "Count stock in aisles 1-4 and submit spreadsheet to ops.",
      priority: "high",
      status: "in_progress",
      deadline: tomorrow.toISOString(),
      assigneeId: employee.id,
      createdById: manager.id,
    });

    createTask({
      title: "Reconcile overdue invoices",
      description: "Follow up on accounts past 30 days.",
      priority: "high",
      deadline: yesterday.toISOString(),
      assigneeId: employee.id,
      createdById: manager.id,
    });
  }

  console.log(`Accounts ready — Manager: ${managerEmail}`);
  if (employee) console.log(`Employee: ${employeeEmail}`);
}
