import axios from "axios";
import { getAuthToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/guardians`;

const getHeaders = () => ({
  Authorization: `Bearer ${getAuthToken("user")}`,
});

const formatGuardian = (guardian) => ({
  ...guardian,
  id: guardian._id,
});

export const guardianService = {
  getGuardians: async () => {
    const token = getAuthToken("user");
    if (!token) return [];

    try {
      const response = await axios.get(API_URL, { headers: getHeaders() });
      return response.data.guardians.map(formatGuardian);
    } catch (error) {
      if (error.response?.status === 401) return [];
      return [];
    }
  },

  addGuardian: async (guardianData) => {
    try {
      const response = await axios.post(
        API_URL,
        {
          name: guardianData.name,
          phone: guardianData.phone,
          email: guardianData.email || "",
          relationship: guardianData.relationship || "Friend",
          isPrimary: Boolean(guardianData.isPrimary),
        },
        { headers: getHeaders() }
      );
      return formatGuardian(response.data.guardian);
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to add guardian");
    }
  },

  updateGuardian: async (id, guardianData) => {
    try {
      const { id: ignored, _id: ignoredId, ...data } = guardianData;
      const response = await axios.put(`${API_URL}/${id}`, data, {
        headers: getHeaders(),
      });
      return formatGuardian(response.data.guardian);
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to update guardian");
    }
  },

  deleteGuardian: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, {
        headers: getHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to delete guardian");
    }
  },

  setPrimaryGuardian: async (id) => {
    try {
      const response = await axios.patch(
        `${API_URL}/${id}/primary`,
        {},
        { headers: getHeaders() }
      );
      return response.data.guardians.map(formatGuardian);
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to set primary guardian");
    }
  },

  testAlert: async (id) => {
    try {
      const response = await axios.post(
        `${API_URL}/${id}/test-alert`,
        {},
        { headers: getHeaders() }
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to send test alert");
    }
  },
};
