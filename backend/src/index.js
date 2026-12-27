import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/auth.js";
import roomsRouter from "./routes/rooms.js";
import cluesRouter from "./routes/clues.js";
import playersRouter from "./routes/players.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL?.split(",").map(s => s.trim()) || true,
  credentials: true
}));

app.get("/api/health", (_req, res) => res.json({ ok: true, ts: Date.now() }));

app.use("/api/rooms", roomsRouter);
app.use("/api/clues", cluesRouter);
app.use("/api/players", playersRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));