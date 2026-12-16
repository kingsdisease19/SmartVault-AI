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