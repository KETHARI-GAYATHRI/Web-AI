import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import resumesRouter from "./resumes.js";
import candidatesRouter from "./candidates.js";
import reportsRouter from "./reports.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/resumes", resumesRouter);
router.use("/candidates", candidatesRouter);
router.use("/reports", reportsRouter);

export default router;
