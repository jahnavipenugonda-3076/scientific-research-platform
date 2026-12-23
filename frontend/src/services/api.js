
import axios from "axios";

const api = axios.create({
  baseURL: baseURL: "https://scientific-research-backend.onrender.com",
  timeout: 15000
});

// Backend connection
export const checkBackend = async () => {
  const response = await api.get("/openapi.json");
  return {
    connected: true,
    data: response.data
  };
};

// Workflow history

export const getWorkflowHistory = async () => {
  const response = await api.get("/api/langgraph/history");
  return response.data;
};


// Run research



export const runResearch = async (topic) => {
  const response = await api.post(
    "/api/langgraph/run",
    {
      topic: topic
    }
  );

  return response.data;
};


// Upload dataset
export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    "/api/data/upload",
    formData
  );

  return response.data;
};

// Clean dataset
export const cleanDataset = async (fileId) => {
  const response = await api.post(
    `/api/data/clean/${fileId}`
  );

  return response.data;
};

// Correlation analysis
export const getCorrelation = async (fileId) => {
  const response = await api.get(
    `/api/data/correlation/${fileId}`
  );

  return response.data;
};
// Fetch saved research records
export const getResearchRecords = async () => {
  const response = await api.get("/api/research");
  return response.data;
};
export const getResearchList = async () => {
  const response = await api.get("/api/research");
  return response.data;
};

export const runLangGraphResearch = async (topic) => {
  const response = await api.post("/api/langgraph/run", {
    topic
  });

  return response.data;
};
// Fetch uploaded datasets
export const getDatasets = async () => {
  const response = await api.get("/api/data/list");
  return response.data;
};
export default api;
