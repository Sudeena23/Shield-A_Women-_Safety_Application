import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/auth`;

export const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("shield_admin_token") || localStorage.getItem("shield_admin_token");
};

export const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;
      if (user.role !== "admin") {
        throw new Error("Access denied. Administrator account required.");
      }

      sessionStorage.setItem("shield_admin_token", token);
      sessionStorage.setItem("shield_admin_user", JSON.stringify(user));
      localStorage.setItem("shield_admin_token", token);
      localStorage.setItem("shield_admin_user", JSON.stringify(user));

      return { success: true, token, user };
    } catch (error) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        throw new Error("Cannot connect to Shield server. Ensure backend is running on port 5000.");
      }
      throw new Error(error.message || "Login failed.");
    }
  },

  logout: () => {
    sessionStorage.removeItem("shield_admin_token");
    sessionStorage.removeItem("shield_admin_user");
    localStorage.removeItem("shield_admin_token");
    localStorage.removeItem("shield_admin_user");
  },

  getCurrentUser: async () => {
    const token = getAuthToken();
    if (!token) return null;

    try {
      const response = await axios.get(`${API_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const user = response.data.user;
      if (!user || user.role !== "admin") {
        authService.logout();
        return null;
      }

      sessionStorage.setItem("shield_admin_user", JSON.stringify(user));
      return user;
    } catch {
      authService.logout();
      return null;
    }
  },
};
