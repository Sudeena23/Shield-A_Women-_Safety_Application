import axios from "axios";
import { getAuthToken } from "./authService";
import { connectSocket, disconnectSocket, sendLocation } from "./socketService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/location`;

const getHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getAuthToken()}`,
    "Content-Type": "application/json",
  },
});

export const locationService = {
  getCurrentLocation: () => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        return reject(new Error("Geolocation is not supported by this browser."));
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: Math.round(position.coords.accuracy || 10),
            address: `GPS: ${position.coords.latitude.toFixed(4)}° N, ${position.coords.longitude.toFixed(4)}° E`,
          });
        },
        (err) => {
          reject(new Error(err.message || "Unable to retrieve live GPS location."));
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    });
  },

  saveLocation: async ({ lat, lng, isSharing = true }) => {
    const token = getAuthToken();
    if (!token) return null;
    const response = await axios.post(API_URL, { lat, lng, isSharing }, getHeaders());
    return response.data.location;
  },

  stopLocation: async () => {
    const token = getAuthToken();
    if (!token) return null;
    const response = await axios.patch(`${API_URL}/stop`, {}, getHeaders());
    return response.data.location;
  },

  startTrackingLocation: (userId, onLocationChange, onError) => {
    if (!navigator.geolocation) {
      onError?.("Geolocation is not supported by this browser.");
      return null;
    }

    connectSocket();

    return navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          userId,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy || 5),
          timestamp: new Date().toISOString(),
        };

        onLocationChange?.(location);
        sendLocation(location);
      },
      (error) => {
        onError?.(error.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 2000,
        timeout: 10000,
      }
    );
  },

  stopTrackingLocation: (watchId) => {
    if (watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
    }

    disconnectSocket();
  },
};
