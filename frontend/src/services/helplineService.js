import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${BASE_URL}/helplines`;

export const helplineService = {
  getHelplines: async () => {
    const response = await axios.get(API_URL);
    return (response.data.helplines || []).map((item) => ({
      ...item,
      id: item._id || item.id,
    }));
  },
};
