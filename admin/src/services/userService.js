import axios from "axios";
import { getAuthToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/admin/users`;
const getToken = () => {
  return getAuthToken("admin");
};

const getHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
});

export const userService = {
  getUsers: async () => {
    const token = getToken();
    if (!token) {
      return [];
    }

    try {
      const response = await axios.get(API_URL, {
        headers: getHeaders(),
      });

      return response.data.users || [];
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        return [];
      }
      console.warn("Notice loading users:", error.message);
      return [];
    }
  },

  getUserById: async (userId) => {
    try {
      const response = await axios.get(
        `${API_URL}/${userId}`,
        {
          headers: getHeaders(),
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error getting user:", error);

      if (error.response?.status === 404) {
        return null;
      }

      throw new Error(
        error.response?.data?.message ||
          "Failed to get user"
      );
    }
  },

  toggleUserStatus: async (userId) => {
    try {
      const response = await axios.patch(
        `${API_URL}/${userId}/suspend`,
        {},
        {
          headers: getHeaders(),
        }
      );

      return response.data.user;
    } catch (error) {
      console.error(
        "Error changing user status:",
        error
      );

      throw new Error(
        error.response?.data?.message ||
          "Failed to change user status"
      );
    }
  },

  addUser: async (userData) => {
    try {
      const data = {
        ...userData,
        role: userData.role || "user",
        status: "Active",
      };

      const response = await axios.post(
        API_URL,
        data,
        {
          headers: getHeaders(),
        }
      );

      return response.data.user;
    } catch (error) {
      console.error("Error adding user:", error);

      throw new Error(
        error.response?.data?.message ||
          "Failed to add user"
      );
    }
  },

  updateUser: async (userId, updatedFields) => {
    try {
      const response = await axios.patch(
        `${API_URL}/${userId}`,
        updatedFields,
        {
          headers: getHeaders(),
        }
      );

      return response.data.user;
    } catch (error) {
      console.error("Error updating user:", error);

      throw new Error(
        error.response?.data?.message ||
          "Failed to update user"
      );
    }
  },

  deleteUser: async (userId) => {
    try {
      const response = await axios.delete(
        `${API_URL}/${userId}`,
        {
          headers: getHeaders(),
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error deleting user:", error);

      throw new Error(
        error.response?.data?.message ||
          "Failed to delete user"
      );
    }
  },
};