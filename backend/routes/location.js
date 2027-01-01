import express from "express";
import { protect } from "../middleware/auth.js";
import {
  saveLocation,
  getMyLocation,
  stopLocation,
} from "../controllers/locationController.js";

const router = express.Router();
router.use(protect);

router.post("/", saveLocation);
router.get("/me", getMyLocation);
router.patch("/stop", stopLocation);

export default router;
