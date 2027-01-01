import axios from "axios";
import { getAuthToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/alerts`;

let lastAlertTime =
  Number(localStorage.getItem("shield_last_alert_timestamp")) || 0;

export const alertService = {
  getAlerts: async () => {
    const token = getAuthToken();
    if (!token) return [];

    const response = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data.alerts || [];
  },

  createAlert: async (alertData) => {
    const now = Date.now();
    const cooldown = 5 * 1000;

    if (now - lastAlertTime < cooldown) {
      const seconds = Math.ceil((cooldown - (now - lastAlertTime)) / 1000);
      throw new Error(`Please wait ${seconds}s before sending another SOS.`);
    }

    const token = getAuthToken();
    if (!token) {
      throw new Error("You must be logged in to send an SOS alert.");
    }

    const data = {
      lat: alertData.lat,
      lng: alertData.lng,
      address: alertData.address || "",
      type: alertData.type || "SOS Alert",
      duressActivated: Boolean(alertData.duressActivated),
    };

    try {
      const response = await axios.post(API_URL, data, {
        headers: { Authorization: `Bearer ${token}` },
      });

      lastAlertTime = now;
      localStorage.setItem("shield_last_alert_timestamp", String(now));
      return response.data.alert;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to dispatch SOS alert.");
    }
  },

  updateAlertStatus: async (alertId, status) => {
    const token = getAuthToken();
    try {
      const response = await axios.patch(
        `${API_URL}/${alertId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.alert;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to update alert status.");
    }
  },

  resolveAlert: async (alertId) => {
    const token = getAuthToken();
    try {
      const response = await axios.patch(
        `${API_URL}/${alertId}/resolve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.alert;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to resolve alert.");
    }
  },

  deleteAlert: async (alertId) => {
    const token = getAuthToken();
    try {
      const response = await axios.delete(`${API_URL}/${alertId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to delete alert.");
    }
  },
};
