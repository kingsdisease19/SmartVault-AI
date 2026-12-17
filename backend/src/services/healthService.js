import { pool } from "../config/database.js";

// Asks PostgreSQL a trivial question. If it answers, the database is up.
export async function checkDatabase() {
  const startedAt = Date.now();
  try {
    await pool.query("SELECT 1");
    return { status: "up", responseTimeMs: Date.now() - startedAt };
  } catch (error) {
    // The real reason goes to the server log only. Error details can reveal
    // hostnames and ports, so we never send them to the browser.
    console.error("Database health check failed:", error.code || "", error.message);
    return { status: "down" };
  }
}

// this code young man or woman has only one job: to check if the database is reachable. It does not check if the database has the right tables, or if the tables have the right columns, or if the tables have the right data. Those are all separate concerns that belong in a different part of the codebase.