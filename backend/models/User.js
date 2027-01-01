import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },

    medicalNotes: {
      type: String,
      default: ""
    },

    address: {
      type: String,
      default: "Kathmandu, Nepal"
    },

    settings: {
      type: Object,
      default: {
        autoPush: true,
        sirenSound: true,
        audioRecord: true,
        locationStreaming: true,
        silentDuress: true,
        nightMode: false,
        autoSmsGuardians: true,
        sosDelaySeconds: 0,
        fakeCallerName: "Mom",
        fakeCallDelaySeconds: 5,
        sirenVolume: 80,
        guardianCheckInReminder: true,
        lowBatteryDistressAlert: true
      }
    },

    status: {
      type: String,
      enum: ["Active", "Suspended"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;