import { Router, type IRouter } from "express";
import healthRouter from "./health";
import localNewsRouter from "./local-news";

const router: IRouter = Router();

router.use(healthRouter);
router.use(localNewsRouter);

export default router;
