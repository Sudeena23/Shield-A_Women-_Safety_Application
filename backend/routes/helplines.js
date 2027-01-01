import express from "express";
import { protect, adminProtect } from "../middleware/auth.js";
import {
  getHelplines,
  createHelpline,
  updateHelpline,
  deleteHelpline,
} from "../controllers/helplineController.js";

const router = express.Router();

router.get("/", getHelplines);
router.post("/", protect, adminProtect, createHelpline);
router.put("/:id", protect, adminProtect, updateHelpline);
router.delete("/:id", protect, adminProtect, deleteHelpline);

export default router;
