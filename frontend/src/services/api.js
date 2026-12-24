
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://scientific-research-backend.onrender.com";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Authentication
export const login = async (data) => {
  const response = await api.post("/api/auth/login", data);
  return response.data;
};

export const register = async (data) => {
  const response = await api.post("/api/auth/register", data);
  return response.data;
};

// Backend health check
export const checkBackend = async () => {
  try {
    const response = await api.get("/");
    return {
      connected: true,
      data: response.data,
    };
  } catch (error) {
    return {
      connected: false,
      message: error.message,
    };
  }
};

// Research
export const runResearch = async (topic) => {
  const response = await api.post("/api/langgraph/run", {
    topic: topic.trim(),
  });
  return response.data;
};

// LangGraph
export const runLangGraph = async (topic) => {
  const response = await api.post("/api/langgraph/run", {
    topic: topic.trim(),
  });
  return response.data;
};

export const getWorkflowHistory = async () => {
  const response = await api.get("/api/langgraph/history");
  return response.data;
};

export const getWorkflowDetails = async (runId) => {
  const response = await api.get(
    `/api/langgraph/history/${runId}`
  );
  return response.data;
};

// Dataset management
export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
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

// Reports
export const getResearchHistory = async () => {
  const response = await api.get("/api/history");
  return response.data;
};

export const downloadReport = async (runId, format = "pdf") => {
  const response = await api.get(
    `/api/reports/${runId}/${format}`,
    { responseType: "blob" }
  );

  return response.data;
};

export default api;
