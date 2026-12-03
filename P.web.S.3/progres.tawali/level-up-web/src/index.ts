import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { requestLogger } from "./middleware/requestLogger.js";
import { missionRoutes } from "./routes/missions.js";
import { profileRoutes } from "./routes/profile.js";

const app = new Hono();
app.use("*", requestLogger);

app.get("/", (c) => c.json({
  app: "LevelUp API",
  message: "Server LevelUp berjalan!",
  version: "1.0.0"
}));

app.route("/api/missions", missionRoutes);
app.route("/api/profile", profileRoutes);
app.notFound((c) => c.json({ message: "Endpoint tidak ditemukan" }, 404));

const port = Number(process.env.PORT) || 3000;
console.log(`LevelUp berjalan di http://localhost:${port}`);
serve({ fetch: app.fetch, port });
