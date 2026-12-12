import { config } from "../config/env.js";

export function getHealth(req, res) {
  res.status(200).json({
    status: "ok",
    service: "SmartVault AI API",
    environment: config.nodeEnv,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}