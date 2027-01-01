import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getAlerts,
  createAlert,
  updateAlertStatus,
  resolveAlert,
  deleteAlert,
} from "../controllers/alertController.js";

const router = express.Router();
router.use(protect);

router.get("/", getAlerts);
router.post("/", createAlert);
router.patch("/:id/status", updateAlertStatus);
router.patch("/:id/resolve", resolveAlert);
router.delete("/:id", deleteAlert);

export default router;
