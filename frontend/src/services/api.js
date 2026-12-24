
import axios from "axios";

// Backend URL
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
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
  const response = await api.post("/api/research", { topic });
  return response.data;
};

// -------------------------
// LangGraph
// -------------------------

export const runLangGraph = async (topic) => {
  const response = await api.post("/api/langgraph/run", {
    topic,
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

export const getWorkflowHistory = async () => {
  const response = await api.get("/api/research");

  return {
    history: response.data
  };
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
// Export
// -------------------------

export default api;
