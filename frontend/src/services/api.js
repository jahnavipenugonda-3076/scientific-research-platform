
import axios from "axios";

// ----------------------------------
// Backend URL
// ----------------------------------

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://scientific-research-backend.onrender.com"
).replace(/\/+$/, "");

console.log("Connected Backend URL:", API_BASE_URL);

// ----------------------------------
// Axios Instance
// ----------------------------------

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ----------------------------------
// Authentication Token
// ----------------------------------

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ----------------------------------
// Backend Connection
// ----------------------------------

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
      message:
        error.response?.data?.detail ||
        error.message ||
        "Backend connection failed",
    };
  }
};

// ----------------------------------
// Authentication APIs
// ----------------------------------

export const registerUser = async (userData) => {
  const response = await api.post("/api/register", userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/api/login", credentials);
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/api/profile");
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.put("/api/profile", profileData);
  return response.data;
};

export const updateProfilePhoto = async (photoData) => {
  const response = await api.put("/api/profile-photo", photoData);
  return response.data;
};

// ----------------------------------
// Scientific Data APIs
// ----------------------------------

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

export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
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

// ----------------------------------
// LangGraph Research APIs
// ----------------------------------

export const runResearch = async (topic) => {
  const response = await api.post(
    "/api/langgraph/run",
    { topic }
  );

  return response.data;
};

export const runLangGraphResearch = async (topic, userId) => {
  const response = await api.post(
    "/api/langgraph/run",
    { topic }
  );

  return response.data;
};

// ----------------------------------
// Research Results / History
// ----------------------------------

export const getResearchList = async () => {
  const response = await api.get(
    "/api/langgraph/history"
  );

  return response.data;
};

export const getWorkflowHistory = async () => {
  const response = await api.get(
    "/api/langgraph/history"
  );

  return response.data;
};

export const getWorkflowDetails = async (runId) => {
  const response = await api.get(
    `/api/langgraph/history/${runId}`
  );

  return response.data;
};

// ----------------------------------
// Export Axios Instance
// ----------------------------------

export default api;
