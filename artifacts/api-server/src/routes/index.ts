import { Router, type IRouter } from "express";
import healthRouter from "./health";
import votesRouter from "./votes";
import bugReportRouter from "./bug-report";

const router: IRouter = Router();

router.use(healthRouter);
router.use(votesRouter);
router.use(bugReportRouter);

export default router;
