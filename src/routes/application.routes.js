import { Router } from "express";
import applicationController from "../controllers/application.controller.js";

const router = Router();

router.post('/', applicationController.application)

export default router