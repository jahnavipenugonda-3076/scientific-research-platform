
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 120000,
  headers: {
    "Content-Type": "application/json"
  }
});

// Backend connection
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
      message: error.response?.data?.detail || error.message
    };
  }
};

// Normal research
export const runResearch = async (topic) => {
  const response = await api.post("/api/research", {
    topic: topic.trim()
  });

  return response.data;
};

// LangGraph research
export const runLangGraphResearch = async (topic, userId) => {
  const response = await api.post("/api/langgraph/run", {
    topic: topic.trim(),
    user_id: userId
  });

  return response.data;
};

// Get datasets
export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
  return response.data;
};

// Workflow history
export const getWorkflowHistory = async () => {
  const response = await api.get("/api/langgraph/history");
  return response.data;
};

// Workflow details
export const getWorkflowDetails = async (runId) => {
  const response = await api.get(
    `/api/langgraph/history/${runId}`
  );

  return response.data;
};

// Dataset upload
export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    "/api/data/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data;
};

export default api;
