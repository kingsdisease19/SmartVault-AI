import { Router } from "express";
import { getHealth } from "../controllers/healthController.js";

const router = Router();

router.get("/", getHealth);

export default router;

// if this is child reading this file, i would like to inform you that this file is responsible for defining the health check route for the SmartVault AI API. It imports the necessary modules, sets up a router, and defines a GET endpoint at the root path ("/") that calls the `getHealth` controller function. This function responds with a JSON object containing the service status, environment, uptime, and timestamp.