import pg from "pg";
import { config } from "./env.js";

// pg is an older-style package, so we take Pool from its default export.
const { Pool } = pg;

export const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  max: 10, // never hold more than 10 connections open
  connectionTimeoutMillis: 3000, // give up after 3s instead of hanging forever
});

// Without this, an error on an idle connection (for example PostgreSQL
// restarting) would crash the whole Node process.
pool.on("error", (error) => {
  console.error("Unexpected database pool error:", error.message);
});