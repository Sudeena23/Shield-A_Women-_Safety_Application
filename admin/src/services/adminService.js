import axios from "axios";
import { getAuthToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ADMIN_URL = `${BASE_URL}/admin`;
const getToken = () => getAuthToken("admin");
const getHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  },
});

export const adminService = {
  getSettings: async () => {
    const res = await axios.get(`${ADMIN_URL}/settings`, getHeaders());
    return res.data?.settings || null;
  },

  updateSettings: async (settingsData) => {
    try {
      const res = await axios.put(
        `${ADMIN_URL}/settings`,
        settingsData,
        getHeaders()
      );
      return res.data?.settings;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to update system settings"
      );
    }
  },

  getBroadcasts: async () => {
    try {
      const res = await axios.get(`${ADMIN_URL}/broadcasts`, getHeaders());
      return res.data?.broadcasts || [];
    } catch {
      const res = await axios.get(`${BASE_URL}/broadcasts`);
      return res.data?.broadcasts || [];
    }
  },

  sendBroadcast: async (broadcastData) => {
    try {
      const res = await axios.post(
        `${ADMIN_URL}/broadcasts`,
        broadcastData,
        getHeaders()
      );
      return res.data?.broadcast;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to send broadcast"
      );
    }
  },

  deleteBroadcast: async (broadcastId) => {
    try {
      await axios.delete(`${ADMIN_URL}/broadcasts/${broadcastId}`, getHeaders());
      return true;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to delete broadcast"
      );
    }
  },

  getLogs: async (params = {}) => {
    const res = await axios.get(`${ADMIN_URL}/logs`, {
      ...getHeaders(),
      params,
    });
    return res.data?.logs || [];
  },

  createLog: async (logData) => {
    try {
      const res = await axios.post(`${ADMIN_URL}/logs`, logData, getHeaders());
      return res.data?.log;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to create audit log"
      );
    }
  },

  clearLogs: async () => {
    try {
      await axios.delete(`${ADMIN_URL}/logs`, getHeaders());
      return true;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to clear audit logs"
      );
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    try {
      const res = await axios.post(
        `${ADMIN_URL}/change-password`,
        { currentPassword, newPassword },
        getHeaders()
      );
      return res.data;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to update administrator password"
      );
    }
  },

  getStats: async () => {
    const res = await axios.get(`${ADMIN_URL}/stats`, getHeaders());
    return res.data?.stats || null;
  },

  clearResolvedAlerts: async () => {
    try {
      const res = await axios.post(
        `${ADMIN_URL}/clear-resolved-alerts`,
        {},
        getHeaders()
      );
      return res.data;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Failed to clear resolved alerts"
      );
    }
  },
};
