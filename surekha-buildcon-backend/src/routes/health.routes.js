import { Router } from "express";
import mongoose from "mongoose";

const router = Router();
// health route is only for testing purpose.

router.get("/", (_req, res) => {
  const dbState =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    status: "ok",
    service: "surekha-buildcon-backend",
    database: dbState,
    timestamp: new Date().toISOString(),
  });
});

export default router;
