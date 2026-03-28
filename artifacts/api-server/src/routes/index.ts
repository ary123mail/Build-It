import { Router, type IRouter } from "express";
import healthRouter from "./health";
import localNewsRouter from "./local-news";
import aiMatchesRouter from "./ai-matches";
import aiActivitiesRouter from "./ai-activities";

const router: IRouter = Router();

router.use(healthRouter);
router.use(localNewsRouter);
router.use(aiMatchesRouter);
router.use(aiActivitiesRouter);

export default router;
