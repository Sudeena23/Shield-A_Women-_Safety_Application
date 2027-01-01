import axios from "axios";
import { getAuthToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/helplines`;

const getHeaders = () => ({
  headers: {
    Authorization: `Bearer ${getAuthToken("admin")}`,
    "Content-Type": "application/json",
  },
});

const formatHelpline = (item) => ({
  ...item,
  id: item._id || item.id,
});

export const helplineService = {
  getHelplines: async () => {
    const response = await axios.get(API_URL);
    return (response.data.helplines || []).map(formatHelpline);
  },

  addHelpline: async (helplineData) => {
    try {
      const response = await axios.post(API_URL, helplineData, getHeaders());
      return formatHelpline(response.data.helpline);
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to add emergency helpline"
      );
    }
  },

  updateHelpline: async (id, helplineData) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        helplineData,
        getHeaders()
      );
      return formatHelpline(response.data.helpline);
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to update emergency helpline"
      );
    }
  },

  deleteHelpline: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, getHeaders());
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to delete emergency helpline"
      );
    }
  },
};
