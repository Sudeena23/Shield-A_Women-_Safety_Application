import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import guardianRoutes from "./routes/guardians.js";
import alertRoutes from "./routes/alerts.js";
import locationRoutes from "./routes/location.js";
import adminRoutes from "./routes/admin.js";
import helplineRoutes from "./routes/helplines.js";
import Broadcast from "./models/Broadcast.js";

connectDB();

const app = express();

app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
});

app.set("io", io);

app.use("/api/auth", authRoutes);
app.use("/api/guardians", guardianRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/helplines", helplineRoutes);

app.get("/api/broadcasts", async (req, res) => {
  try {
    const broadcasts = await Broadcast.find().sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, broadcasts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message, broadcasts: [] });
  }
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "Shield Safety API Server is running",
    timestamp: new Date().toISOString(),
  });
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("share-location", (locationData) => {
    const { userId, userName, userRole, lat, lng, accuracy } = locationData;

    if (userRole === "admin" || (userName && userName.toLowerCase().includes("admin"))) {
      return;
    }

    if (!userId || lat === undefined || lng === undefined) {
      return;
    }

    io.emit("location-update", {
      userId,
      userName,
      lat,
      lng,
      accuracy,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Shield API Server running on port ${PORT}`);
});
