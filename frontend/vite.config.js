import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward /api requests to the Express backend during development.
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});

// the code here is a Vite configuration file for a React frontend application. It imports the necessary modules and exports a configuration object that includes the React plugin and a server proxy setup. The proxy configuration forwards any requests made to the "/api" endpoint to the Express backend running on "http://localhost:3000". This allows the frontend to communicate with the backend during development without encountering cross-origin issues.