import express from "express";
import { protect, adminProtect } from "../middleware/auth.js";
import {
  getUsers,
  getUserById,
  createUser,
  toggleUserStatus,
  updateUser,
  deleteUser,
  getAllAlerts,
  clearResolvedAlerts,
  getSettings,
  updateSettings,
  getBroadcasts,
  createBroadcast,
  deleteBroadcast,
  getLogs,
  createLog,
  clearLogs,
  changeAdminPassword,
  getStats,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect);
router.use(adminProtect);

router.get("/users", getUsers);
router.get("/users/:id", getUserById);
router.post("/users", createUser);
router.patch("/users/:id/suspend", toggleUserStatus);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/alerts", getAllAlerts);
router.post("/clear-resolved-alerts", clearResolvedAlerts);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.get("/broadcasts", getBroadcasts);
router.post("/broadcasts", createBroadcast);
router.delete("/broadcasts/:id", deleteBroadcast);

router.get("/logs", getLogs);
router.post("/logs", createLog);
router.delete("/logs", clearLogs);

router.post("/change-password", changeAdminPassword);
router.get("/stats", getStats);

export default router;
