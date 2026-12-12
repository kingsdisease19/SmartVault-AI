import "dotenv/config"; // must be first: loads .env before anything reads it
import app from "./src/app.js";
import { config } from "./src/config/env.js";

app.listen(config.port, () => {
  console.log(`SmartVault AI backend running on http://localhost:${config.port}`);
});

