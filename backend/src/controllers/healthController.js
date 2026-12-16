import { config } from "../config/env.js";
import { checkDatabase } from "../services/healthService.js";

export async function getHealth(req, res) {
  const database = await checkDatabase();
  const healthy = database.status === "up";

  // 200 = everything works. 503 = the API answered, but a dependency is down.
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    service: "SmartVault AI API",
    environment: config.nodeEnv,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      api: { status: "up" },
      database,
    },
  });
}