import { Router } from "express";
import { pool } from "../db/pool";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

healthRouter.get("/db", async (_req, res) => {
  const result = await pool.query("SELECT now() AS time");
  res.json({ database: "ok", time: result.rows[0].time });
});
