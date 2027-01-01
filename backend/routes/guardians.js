import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getGuardians,
  addGuardian,
  updateGuardian,
  setPrimaryGuardian,
  deleteGuardian,
  sendTestAlert,
} from "../controllers/guardianController.js";

const router = express.Router();
router.use(protect);

router.get("/", getGuardians);
router.post("/", addGuardian);
router.put("/:id", updateGuardian);
router.patch("/:id/primary", setPrimaryGuardian);
router.delete("/:id", deleteGuardian);
router.post("/:id/test-alert", sendTestAlert);

export default router;
