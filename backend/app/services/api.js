
import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://scientific-research-backend.onrender.com"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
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

export const getWorkflowHistory = async () => {
  const response = await api.get("/api/langgraph/history");
  return response.data;
};

export default api;
