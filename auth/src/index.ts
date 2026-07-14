import express from "express";
import { auth } from "./auth.js";
import { toNodeHandler } from "better-auth/node";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001", 10);

const authHandler = toNodeHandler(auth.handler);

app.all(/^\/api\/auth\//, async (req, res) => {
  try {
    await authHandler(req, res);
  } catch (err) {
    console.error("Auth handler error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Auth service listening on port ${PORT}`);
});
