import axios from "axios";

// Render backend URL
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://scientific-research-backend.onrender.com";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    Accept: "application/json",
  },
});

// Common error handler
const handleError = (error) => {
  const message =
    error.response?.data?.detail ||
    error.response?.data?.message ||
    error.message ||
    "Something went wrong";

  console.error("API Error:", message);
  throw new Error(message);
};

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
      message: error.message,
    };
  }
};

// ----------------------------------
// Research
// ----------------------------------

export const runResearch = async (topic) => {
  try {
    const response = await api.post("/api/research", {
      topic: topic.trim(),
    });

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ----------------------------------
// LangGraph AI Agents
// ----------------------------------

export const runLangGraph = async (topic) => {
  try {
    const response = await api.post(
      "/api/langgraph/run",
      {
        topic: topic.trim(),
      }
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ----------------------------------
// Dataset Management
// ----------------------------------

export const getDatasets = async () => {
  try {
    const response = await api.get("/api/data/list");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const uploadDataset = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      "/api/data/upload",
      formData
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const cleanDataset = async (datasetId) => {
  try {
    const response = await api.post(
      /api/data/clean/${datasetId}
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getCorrelation = async (datasetId) => {
  try {
    const response = await api.get(
      /api/data/correlation/${datasetId}
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ----------------------------------
// Workflow History
// ----------------------------------

export const getWorkflowHistory = async () => {
  try {
    const response = await api.get(
      "/api/langgraph/history"
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getWorkflowDetails = async (runId) => {
  try {
    const response = await api.get(
      /api/langgraph/history/${runId}
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ----------------------------------
// Default Export
// ----------------------------------

export default api;
