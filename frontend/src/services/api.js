
import axios from "axios";

// Backend URL
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

console.log("Connected Backend URL:", API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});
// Automatically attach login token to every API request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
// -------------------------
// Backend Connection
// -------------------------

export const checkBackend = async () => {
  try {
    const response = await api.get("/openapi.json");

    return {
      connected: true,
      message: "Backend connected successfully",
      data: response.data,
    };
  } catch (error) {
    return {
      connected: false,
      message: error.message,
    };
  }
};

// -------------------------
// Research
// -------------------------

export const runResearch = async (topic) => {
  const response = await api.post("/api/langgraph/run", {
    topic,
    user_id: Number(localStorage.getItem("userId")),
  });
  return response.data;
};

// -------------------------
// LangGraph
// -------------------------

export const runLangGraphResearch = async (topic, userId) => {
  const response = await api.post("/api/langgraph/run", {
    topic,
    user_id: userId,
  });

  return response.data;
};

// -------------------------
// Dataset Management
// -------------------------

export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
  return response.data;
};
// -------------------------

// -------------------------
// Workflow History
// -------------------------

// -------------------------
// Workflow History
// -------------------------

export const getWorkflowHistory = async () => {
  const response = await api.get("/api/langgraph/history");
  return response.data;
};
export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    "/api/data/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const cleanDataset = async (datasetId) => {
  const response = await api.post(
    `/api/data/clean/${datasetId}`
  );

  return response.data;
};

export const getCorrelation = async (datasetId) => {
  const response = await api.get(
    `/api/data/correlation/${datasetId}`
  );

  return response.data;
};
// -------------------------
// Research List
// -------------------------

export const getResearchList = async () => {
  const response = await api.get("/api/research");
  return response.data;
};
// -------------------------
// Export
// -------------------------

export default api;
