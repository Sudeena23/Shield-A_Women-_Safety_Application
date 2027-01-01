import Alert from "../models/Alert.js";
import Guardian from "../models/Guardian.js";
import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { emailService } from "../utils/emailService.js";

const COOLDOWN_MS = 5 * 1000;

export const getAlerts = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    let alerts;

    if (user?.role === "admin") {
      const adminUsers = await User.find({ role: "admin" }).select("_id");
      const adminIds = adminUsers.map((a) => a._id);

      alerts = await Alert.find({
        user: { $nin: adminIds },
      })
        .populate("user", "name email role medicalNotes")
        .sort({ createdAt: -1 });
    } else {
      alerts = await Alert.find({ user: req.userId })
        .populate("user", "name email role medicalNotes")
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const createAlert = async (req, res) => {
  try {
    const { lat, lng, address, type, duressActivated } = req.body;

    const user = req.user || (await User.findById(req.userId));

    if (user?.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrators cannot broadcast civilian SOS alerts. Please test using a standard user account.",
      });
    }

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({
        success: false,
        message: "Location coordinates (lat, lng) are required",
      });
    }

    const recentAlert = await Alert.findOne({
      user: req.userId,
    }).sort({ createdAt: -1 });

    if (recentAlert) {
      const elapsed = Date.now() - new Date(recentAlert.createdAt).getTime();
      if (elapsed < COOLDOWN_MS) {
        const secondsLeft = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${secondsLeft}s before sending another alert`,
        });
      }
    }

    const guardians = await Guardian.find({ user: req.userId });

    const alert = await Alert.create({
      user: req.userId,
      type: type || "SOS Alert",
      lat,
      lng,
      address: address || "",
      victimName: user ? user.name : "Unknown User",
      recipientsCount: guardians.length,
      duressActivated: !!duressActivated,
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("new-sos-alert", alert);
    }

    const guardiansWithEmail = guardians.filter(
      (g) => g.email && g.email.includes("@")
    );

    if (guardiansWithEmail.length > 0) {
      for (const guardian of guardiansWithEmail) {
        try {
          await emailService.sendSOSEmergencyEmail({
            guardianEmail: guardian.email,
            guardianName: guardian.name,
            victimName: user?.name || "A Shield User",
            victimEmail: user?.email || "",
            address: address || "GPS Coordinates Attached",
            lat: Number(lat),
            lng: Number(lng),
            alertType: type || "Emergency SOS Alert",
            duressActivated: !!duressActivated,
            timestamp: new Date().toLocaleString(),
          });

          await AuditLog.create({
            action: "EMERGENCY_EMAIL_DISPATCHED",
            category: "dispatch",
            details: `Emergency SOS email sent to ${guardian.name} (${guardian.email}) for user ${user?.name || "Citizen"} at GPS: ${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`,
            actor: user?.email || "SOS User",
            target: guardian.email,
            ip: req.ip || "127.0.0.1",
          });
        } catch (e) {
          console.warn("SOS email error:", e.message);
        }
      }
    }

    res.status(201).json({
      success: true,
      alert,
      emailsDispatchedCount: guardiansWithEmail.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateAlertStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    alert.status = status || "Resolved";
    await alert.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("alert-status-updated", {
        alertId: alert._id,
        status: alert.status,
      });
    }

    res.json({
      success: true,
      alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const resolveAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    alert.status = "Resolved";
    await alert.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("alert-resolved", { alertId: alert._id, status: "Resolved" });
    }

    res.json({
      success: true,
      alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    res.json({
      success: true,
      id: req.params.id,
      message: "Alert deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
