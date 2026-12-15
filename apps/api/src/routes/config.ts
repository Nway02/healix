import { Router, type IRouter } from "express";
import { aiEnabled } from "../lib/openai";

const router: IRouter = Router();

// The apps hide AI features when the server has no AI key
router.get("/config", (_req, res) => {
  res.json({ aiEnabled });
});

export default router;
