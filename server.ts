import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { INDIA_LOCATIONS } from "./src/data/india-locations.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/states", (req, res) => {
    const states = INDIA_LOCATIONS.map(l => l.state);
    res.json(states);
  });

  app.get("/api/districts", (req, res) => {
    const { state } = req.query;
    if (!state) {
      return res.status(400).json({ error: "State parameter is required" });
    }
    const location = INDIA_LOCATIONS.find(l => l.state === state);
    if (!location) {
      return res.status(404).json({ error: "State not found" });
    }
    res.json(location.districts);
  });

  // Simulation endpoints (Placeholder for actual Firebase implementation if needed,
  // but we can also handle some logic here if we wanted to mock the "real-time" aspect)
  // For this app, I'll use Firestore directly from the frontend for most things,
  // but I'll provide these endpoints as requested.

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
