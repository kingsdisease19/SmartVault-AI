import path from "node:path";
import { fileURLToPath } from "node:url";

// backend/ folder, found from this file's location (independent of where you run node).
const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Reads settings from environment variables.
// Harmless settings get defaults. Secrets (the password) never get a default.
export const config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  storageDir: path.join(backendRoot, "storage"),
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || "smartvault_dev",
    user: process.env.DB_USER || "smartvault_app",
    password: process.env.DB_PASSWORD,
  },
};