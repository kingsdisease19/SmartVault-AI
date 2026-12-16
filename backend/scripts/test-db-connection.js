import "dotenv/config"; // first, so settings are loaded before anything reads them
import { pool } from "../src/config/database.js";

try {
  const result = await pool.query(
    "SELECT current_user, current_database(), now() AS server_time"
  );
  console.log("Database connection OK");
  console.log(result.rows[0]);
} catch (error) {
  console.error("Database connection FAILED:", error.code || "", error.message);
  process.exitCode = 1;
} finally {
  await pool.end(); // close the pool so the script can exit
}