import React, { useState, useEffect, useRef } from "react";
import {
  Settings,
  User,
  Mail,
  Phone,
  Heart,
  MapPin,
  Lock,
  Volume2,
  Mic,
  Radio,
  Moon,
  Save,
  KeyRound,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  Eye,
  EyeOff,
  Smartphone,
  BatteryCharging,
  Clock,
  AlertTriangle,
  Play,
  Square,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { authService } from "../services/authService";

const DEFAULT_SETTINGS = {
  autoPush: true,
  sirenSound: true,
  sirenVolume: 80,
  audioRecord: true,
  locationStreaming: true,
  silentDuress: true,
  autoSmsGuardians: true,
  sosDelaySeconds: 0,
  fakeCallerName: "Mom",
  fakeCallDelaySeconds: 5,
  guardianCheckInReminder: true,
  lowBatteryDistressAlert: true,
  nightMode: false,
};

const ToggleItem = ({ icon: Icon, iconColor, title, description, checked, onChange }) => (
  <div className="p-4 rounded-2xl border border-[#eee0ce] bg-[#fdfbf7] flex items-center justify-between gap-3">
    <div>
      <div className="text-xs font-bold text-[#2d180c] flex items-center gap-1.5">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <span>{title}</span>
      </div>
      <div className="text-[11px] text-[#814a27]/70 mt-0.5">{description}</div>
    </div>
    <button
      type="button"
      onClick={onChange}
      className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
        checked ? "bg-[#9e6133]" : "bg-[#eee0ce]"
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full bg-white shadow-md absolute top-0.5 transition-transform ${
          checked ? "left-6.5" : "left-0.5"
        }`}
      />
    </button>
  </div>
);

export const UserSettings = ({ currentUser, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState("profile");

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    medicalNotes: "",
    address: "Kathmandu, Nepal",
  });

  const [dispatchSettings, setDispatchSettings] = useState(DEFAULT_SETTINGS);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isTestingSiren, setIsTestingSiren] = useState(false);

  const audioContextRef = useRef(null);
  const sirenOscillatorRef = useRef(null);
  const sirenGainRef = useRef(null);
  const sirenIntervalRef = useRef(null);

  const storageKey = `shield_settings_${currentUser?.id || "default"}`;

  useEffect(() => {
    if (!currentUser) return;

    setProfileData({
      name: currentUser.name || "",
      email: currentUser.email || "",
      medicalNotes: currentUser.medicalNotes || "",
      address: currentUser.address || "Kathmandu, Nepal",
    });

    const savedLocal = localStorage.getItem(storageKey);
    let loadedSettings = currentUser.settings || DEFAULT_SETTINGS;

    if (savedLocal) {
      try {
        loadedSettings = { ...loadedSettings, ...JSON.parse(savedLocal) };
      } catch (err) {}
    }

    setDispatchSettings(loadedSettings);
  }, [currentUser, storageKey]);

  useEffect(() => {
    return () => {
      stopSirenTest();
    };
  }, []);

  const handleProfileFieldChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSettingToggle = (key) => {
    setDispatchSettings((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSettingChange = (key, value) => {
    setDispatchSettings((prev) => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveAll = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      if (onUpdateProfile && currentUser) {
        await onUpdateProfile({
          ...currentUser,
          ...profileData,
          settings: dispatchSettings,
        });
      }

      localStorage.setItem(storageKey, JSON.stringify(dispatchSettings));
      setSavedSuccess("All settings and profile details updated successfully!");
      setTimeout(() => setSavedSuccess(""), 4000);
    } catch (err) {
      setErrorMessage(err.message || "Failed to save settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!passwordForm.currentPassword) {
      setErrorMessage("Please enter your current password.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMessage("New password and confirm password do not match.");
      return;
    }

    setIsSaving(true);
    try {
      await authService.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSavedSuccess("Password changed successfully!");
      setTimeout(() => setSavedSuccess(""), 4000);
    } catch (err) {
      setErrorMessage(err.message || "Failed to change password.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setDispatchSettings(DEFAULT_SETTINGS);
    localStorage.setItem(storageKey, JSON.stringify(DEFAULT_SETTINGS));
    setSavedSuccess("Safety settings reset to recommended defaults!");
    setTimeout(() => setSavedSuccess(""), 3000);
  };

  const startSirenTest = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";

      const volumeLevel = ((dispatchSettings.sirenVolume || 80) / 100) * 0.3;
      gain.gain.setValueAtTime(volumeLevel, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      let freq = 600;
      let goingUp = true;
      const interval = setInterval(() => {
        if (!osc || !ctx) return;
        freq = goingUp ? freq + 40 : freq - 40;
        if (freq >= 1100) goingUp = false;
        if (freq <= 500) goingUp = true;
        try {
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
        } catch (err) {}
      }, 50);

      sirenOscillatorRef.current = osc;
      sirenGainRef.current = gain;
      sirenIntervalRef.current = interval;
      setIsTestingSiren(true);
    } catch (err) {
      console.warn("Could not start audio siren:", err);
    }
  };

  const stopSirenTest = () => {
    if (sirenIntervalRef.current) {
      clearInterval(sirenIntervalRef.current);
      sirenIntervalRef.current = null;
    }
    if (sirenOscillatorRef.current) {
      try {
        sirenOscillatorRef.current.stop();
        sirenOscillatorRef.current.disconnect();
      } catch (err) {}
      sirenOscillatorRef.current = null;
    }
    setIsTestingSiren(false);
  };

  const tabs = [
    { id: "profile", label: "Personal & Medical Profile", icon: User },
    { id: "dispatch", label: "SOS & Siren Alarms", icon: ShieldAlert },
    { id: "security", label: "Change Password", icon: Lock },
    { id: "notifications", label: "Notifications & Device", icon: Bell },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-200">
      <div className="bg-gradient-to-r from-[#2d180c] via-[#3d2517] to-[#2d180c] text-white rounded-3xl p-6 sm:p-8 border border-[#4a2b18] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider bg-[#f7f0e6] text-[#814a27] border border-[#eee0ce] px-2.5 py-1 rounded-full">
            Account & Safety Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-2 flex items-center gap-2.5">
            <Settings className="w-7 h-7 text-[#cb9d75]" /> User Safety & Account Settings
          </h1>
          <p className="text-xs text-[#eee0ce]/80 mt-1">
            Customize emergency SOS triggers, profile records, alarm sirens and notifications.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold px-6 py-3 rounded-2xl shadow-lg shadow-[#9e6133]/30 flex items-center justify-center gap-2 text-xs transition-all cursor-pointer border border-white/10 active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving..." : "Save All Changes"}</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in fade-in shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{savedSuccess}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-900 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in fade-in shadow-xs">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[#eee0ce] pb-3">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                isActive
                  ? "bg-[#9e6133] text-white shadow-md shadow-[#9e6133]/20"
                  : "bg-white text-[#4a2b18] hover:bg-[#f7f0e6] border border-[#eee0ce]"
              }`}
            >
              <TabIcon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveAll}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#eee0ce] shadow-xs space-y-6"
        >
          <div className="border-b border-[#f7f0e6] pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#2d180c] flex items-center gap-2">
                <User className="w-5 h-5 text-[#9e6133]" /> Personal & Medical Profile
              </h2>
              <p className="text-xs text-[#814a27]/80">
                Update your emergency profile details shared with guardians and emergency responders during distress.
              </p>
            </div>
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#814a27]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profileData.name}
                  onChange={(e) => handleProfileFieldChange("name", e.target.value)}
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#814a27]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  disabled
                  value={profileData.email}
                  className="w-full bg-[#f7f0e6] border border-[#eee0ce] rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-[#814a27] cursor-not-allowed opacity-80"
                  title="Email cannot be changed directly"
                />
              </div>
              <span className="text-[10px] text-[#814a27]/60 mt-0.5 block">Account primary identifier</span>
            </div>

              <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                Home Base / Primary Safe Zone Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#814a27]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={profileData.address}
                  onChange={(e) => handleProfileFieldChange("address", e.target.value)}
                  placeholder="e.g. Lazimpat, Kathmandu, Nepal"
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
              Emergency Medical Notes & Allergies
            </label>
            <textarea
              rows={3}
              value={profileData.medicalNotes}
              onChange={(e) => handleProfileFieldChange("medicalNotes", e.target.value)}
              placeholder="e.g. Asthma inhaler in bag, allergic to penicillin, emergency contact is father..."
              className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl p-3 text-xs font-medium text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold px-6 py-3 rounded-2xl shadow-md flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save Profile Details"}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === "dispatch" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#eee0ce] shadow-xs space-y-6">
          <div className="border-b border-[#f7f0e6] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#2d180c] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" /> Automated Dispatch & Alarm Siren Controls
              </h2>
              <p className="text-xs text-[#814a27]/80">
                Configure automated security behaviors when the Emergency SOS button is pressed.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="text-xs font-bold text-[#814a27] hover:text-[#2d180c] flex items-center gap-1 cursor-pointer bg-[#f7f0e6] px-3 py-1.5 rounded-xl border border-[#eee0ce]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </button>
          </div>

          <div className="p-4 bg-gradient-to-r from-red-50 to-amber-50 rounded-2xl border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-600 text-white rounded-xl shadow-xs shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-[#2d180c]">
                  Live Alarm Siren Synthesizer
                </h4>
                <p className="text-[11px] text-[#814a27]/80">
                  Simulate high-frequency deterrent alarm tone directly through your device speaker.
                </p>
              </div>
            </div>
            <div>
              {isTestingSiren ? (
                <button
                  type="button"
                  onClick={stopSirenTest}
                  className="bg-red-600 hover:bg-red-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md animate-pulse cursor-pointer shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-white" /> Stop Siren Test
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startSirenTest}
                  className="bg-[#2d180c] hover:bg-[#4a2b18] text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Test Siren Audio
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ToggleItem
              icon={Bell}
              iconColor="text-red-600"
              title="Instant Push & Guardian Broadcast"
              description="Broadcast distress alerts with live GPS coordinates to guardians."
              checked={dispatchSettings.autoPush !== false}
              onChange={() => handleSettingToggle("autoPush")}
            />

            <ToggleItem
              icon={Volume2}
              iconColor="text-amber-600"
              title="High-Decibel Deterrence Siren"
              description="Play loud alarm siren through device speaker when SOS is triggered."
              checked={dispatchSettings.sirenSound}
              onChange={() => handleSettingToggle("sirenSound")}
            />

            <ToggleItem
              icon={Mic}
              iconColor="text-[#9e6133]"
              title="Auto Background Audio Recording"
              description="Capture 30-second encrypted ambient audio snippet upon SOS dispatch."
              checked={dispatchSettings.audioRecord}
              onChange={() => handleSettingToggle("audioRecord")}
            />

            <ToggleItem
              icon={Radio}
              iconColor="text-blue-600"
              title="Continuous GPS Coordinates Stream"
              description="Stream real-time location telemetry to guardians continuously."
              checked={dispatchSettings.locationStreaming}
              onChange={() => handleSettingToggle("locationStreaming")}
            />
            <div className="p-4 rounded-2xl border border-[#eee0ce] bg-[#fdfbf7] flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#2d180c] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#814a27]" />
                  <span>SOS Dispatch Countdown Delay</span>
                </div>
                <div className="text-[11px] text-[#814a27]/70 mt-0.5">
                  Grace period before emergency alerts are dispatched.
                </div>
              </div>
              <select
                value={dispatchSettings.sosDelaySeconds || 0}
                onChange={(e) =>
                  handleSettingChange("sosDelaySeconds", Number(e.target.value))
                }
                className="bg-white border border-[#eee0ce] rounded-xl px-3 py-1.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133] cursor-pointer"
              >
                <option value={0}>Instant (0s)</option>
                <option value={3}>3 Seconds</option>
                <option value={5}>5 Seconds</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#eee0ce] bg-[#fdfbf7] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2d180c] flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-[#9e6133]" /> Deterrence Siren Volume Level
              </span>
              <span className="text-xs font-black text-[#9e6133]">
                {dispatchSettings.sirenVolume || 80}%
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="5"
              value={dispatchSettings.sirenVolume || 80}
              onChange={(e) =>
                handleSettingChange("sirenVolume", Number(e.target.value))
              }
              className="w-full accent-[#9e6133] cursor-pointer"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold px-6 py-3 rounded-2xl shadow-md flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save Dispatch Preferences"}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <form
          onSubmit={handlePasswordSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#eee0ce] shadow-xs space-y-6"
        >
          <div className="border-b border-[#f7f0e6] pb-4">
            <h2 className="text-lg font-extrabold text-[#2d180c] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#9e6133]" /> Account Password & Security
            </h2>
            <p className="text-xs text-[#814a27]/80">
              Update your account password to maintain security.
            </p>
          </div>

          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl pl-4 pr-10 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#814a27]/60 hover:text-[#814a27]"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="At least 6 characters"
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl pl-4 pr-10 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#814a27]/60 hover:text-[#814a27]"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#2d180c] uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="Re-type new password"
                  className="w-full bg-[#fdfbf7] border border-[#eee0ce] rounded-xl pl-4 pr-10 py-2.5 text-xs font-bold text-[#2d180c] focus:outline-none focus:ring-2 focus:ring-[#9e6133]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#814a27]/60 hover:text-[#814a27]"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-start">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold px-6 py-3 rounded-2xl shadow-md flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isSaving ? "Updating..." : "Update Password"}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === "notifications" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#eee0ce] shadow-xs space-y-6">
          <div className="border-b border-[#f7f0e6] pb-4">
            <h2 className="text-lg font-extrabold text-[#2d180c] flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#9e6133]" /> Notifications & App Preferences
            </h2>
            <p className="text-xs text-[#814a27]/80">
              Manage automatic check-in prompts, low battery alerts, and visual contrast modes.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ToggleItem
              icon={ShieldCheck}
              iconColor="text-emerald-600"
              title="Guardian Check-In Reminder"
              description="Receive periodic prompts to update guardians when traveling late."
              checked={dispatchSettings.guardianCheckInReminder !== false}
              onChange={() => handleSettingToggle("guardianCheckInReminder")}
            />

          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="bg-[#9e6133] hover:bg-[#814a27] text-white font-extrabold px-6 py-3 rounded-2xl shadow-md flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save Preferences"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
