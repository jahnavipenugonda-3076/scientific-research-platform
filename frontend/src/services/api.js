
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000",

  timeout: 180000,

  headers: {
    "Content-Type": "application/json"
  }
});


export const checkBackend = async () => {
  try {
    const response = await api.get("/health");

    return {
      connected: true,
      message: "Backend connected successfully",
      data: response.data
    };

  } catch (error) {
    return {
      connected: false,
      message:
        error.response?.data?.detail ||
        error.message
    };
  }
};


export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
  return response.data;
};


export const runLangGraphResearch = async (topic, userId) => {
  const response = await api.post(
    "/api/langgraph/run",
    {
      topic: topic,
      user_id: Number(userId)
    }
  );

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


export default api;
