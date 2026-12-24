
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const checkBackend = async () => {
  try {
    const response = await api.get("/openapi.json");
    return {
      connected: true,
      message: "Backend connected successfully",
      data: response.data
    };
  } catch (error) {
    return {
      connected: false,
      message: error.message
    };
  }
};
export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
  return response.data;
};
export default api;
