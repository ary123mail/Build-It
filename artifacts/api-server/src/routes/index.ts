import { Router, type IRouter } from "express";
import healthRouter from "./health";
import localNewsRouter from "./local-news";
import aiMatchesRouter from "./ai-matches";
import aiActivitiesRouter from "./ai-activities";
import aiGroupsRouter from "./ai-groups";
import localEventsRouter from "./local-events";
import aiFeedRouter from "./ai-feed";

const router: IRouter = Router();

router.use(healthRouter);
router.use(localNewsRouter);
router.use(aiMatchesRouter);
router.use(aiActivitiesRouter);
router.use(aiGroupsRouter);
router.use(localEventsRouter);
router.use(aiFeedRouter);

export default router;
