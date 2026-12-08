import path from "node:path";
import { Router } from "express";
import { requireAuth } from "../middleware/auth";

export const videosRouter = Router();

// server/data/videos, både fra src/routes (tsx) og dist/routes (Render)
const VIDEO_DIR = path.resolve(__dirname, "../../data/videos");

// Kun simple filnavne: små bogstaver, tal og bindestreg. Ingen / eller .., så stien
// kan ikke pege uden for mappen (path traversal)
const FILE_NAME = /^[a-z0-9-]+\.mp4$/;

// GET /api/videos/:file. Siites videoer kan kun ses af brugere, der er logget ind (NFR 5)
videosRouter.get("/:file", requireAuth, (req, res) => {
  const file = req.params.file;
  if (typeof file !== "string" || !FILE_NAME.test(file)) {
    res.status(404).json({ error: "Videoen findes ikke" });
    return;
  }

  res.sendFile(
    file,
    { root: VIDEO_DIR, headers: { "Cache-Control": "private, max-age=3600" } },
    (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: "Videoen findes ikke" });
      }
    },
  );
});
