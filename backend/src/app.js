import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import documentRoutes from "./routes/documentRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

const app = express();

// Lets the server read JSON sent in request bodies.
app.use(express.json());

app.get("/api", (req, res) => {
  res.status(200).json({
    name: "SmartVault AI API",
    version: "0.1.0",
    endpoints: ["GET /api/health", "GET /api/categories"],
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/categories", categoryRoutes);

// These two must come LAST: they catch whatever the routes above didn't handle.
app.use(notFound);
app.use(errorHandler);

export default app;