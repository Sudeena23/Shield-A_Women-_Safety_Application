import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/auth`;

export const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return (
    sessionStorage.getItem("token") ||
    localStorage.getItem("shield_user_token") ||
    localStorage.getItem("token")
  );
};

export const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;
      if (user.role === "admin") {
        throw new Error("Please sign in using the Admin Portal (port 3001).");
      }

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("shield_user_token", token);
      localStorage.setItem("shield_user_user", JSON.stringify(user));
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return { success: true, token, user };
    } catch (error) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        throw new Error("Cannot connect to Shield server. Please ensure backend is running (port 5000).");
      }
      throw new Error(error.message || "Login failed. Please check your credentials.");
    }
  },

  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        name: userData.name,
        email: userData.email.trim(),
        password: userData.password,
        role: "user",
        medicalNotes: userData.medicalNotes || "",
      });

      const { token, user } = response.data;
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("shield_user_token", token);
      localStorage.setItem("shield_user_user", JSON.stringify(user));
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return { success: true, token, user };
    } catch (error) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        throw new Error("Cannot connect to Shield server. Please ensure backend is running (port 5000).");
      }
      throw new Error(error.message || "Registration failed. Please check your details.");
    }
  },

  logout: () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    localStorage.removeItem("shield_user_token");
    localStorage.removeItem("shield_user_user");
    localStorage.removeItem("user_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  getCurrentUser: async () => {
    const token = getAuthToken();
    if (!token) return null;

    try {
      const response = await axios.get(`${API_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const user = response.data.user;
      if (!user || user.role === "admin") {
        return null;
      }

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
      return user;
    } catch {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      return null;
    }
  },

  updateProfile: async (userIdOrData, maybeData) => {
    const token = getAuthToken();
    if (!token) {
      throw new Error("You must be logged in.");
    }
    const updateData =
      typeof userIdOrData === "object" ? userIdOrData : maybeData || {};
    const targetUrl =
      typeof userIdOrData === "string"
        ? `${API_URL}/profile/${userIdOrData}`
        : `${API_URL}/me`;

    try {
      const response = await axios.put(targetUrl, updateData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedUser = response.data.user;
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return updatedUser;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to update profile");
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    const token = getAuthToken();
    if (!token) {
      throw new Error("You must be logged in.");
    }

    try {
      const response = await axios.put(
        `${API_URL}/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to change password");
    }
  },
};
