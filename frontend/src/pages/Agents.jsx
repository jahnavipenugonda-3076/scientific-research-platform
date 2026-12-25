
import { useEffect, useState } from "react";
import {
  getWorkflowHistory,
  runLangGraphResearch
} from "../services/api";
import { Bot, RefreshCw, Play } from "lucide-react";

const agents = [
  "Research Planning Agent",
  "Literature Review Agent",
  "Data Analysis Agent",
  "Scientific Writing Agent",
  "Citation Management Agent",
  "Research Validation Agent",
  "Report Generation Agent"
];

export default function Agents() {
  const [history, setHistory] = useState([]);
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const data = await getWorkflowHistory();
      setHistory(data.history || []);
    } catch (err) {
      setError("Unable to load workflow history.");
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleRun = async () => {
    if (topic.trim().length < 3) {
      setError("Enter a research topic (minimum 3 characters).");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    const storedUser = JSON.parse(
  localStorage.getItem("user") || "null"
);

const userId = storedUser?.id;

if (!userId) {
  setError("User session not found. Please log in again.");
  setLoading(false);
  return;
}
    try {
      const data = await runLangGraphResearch(
  topic.trim(),
  userId
);

setResult(data.data);
await loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Workflow execution failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const latest = history[0];

  return (
    <div className="page">
      <h1>AI Agents</h1>
      <p>Seven specialized research agents.</p>

      <section className="panel">
        <h2>Run Research Workflow</h2>

        <input
          type="text"
          placeholder="Enter your research topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />

        <button
          className="primary-button"
          onClick={handleRun}
          disabled={loading}
        >
          <Play size={18} />
          {loading ? "Running Agents..." : "Run AI Agents"}
        </button>

        {error && <p className="error">{error}</p>}

        
{result && (
  <section className="panel">
    <h2>Complete Agent Results</h2>

    <p>Topic: {result.topic}</p>
    <p>Status: {result.status}</p>
    <p>
      Completed: {result.completed_agents}/
      {result.total_agents}
    </p>

    {Object.entries(result.results || {}).map(
      ([name, data]) => (
        <div className="agent-result" key={name}>
          <h3>{data.agent || name}</h3>
          <p>Status: {data.status}</p>

          <pre style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere"
          }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )
    )}
  </section>
)}

      </section>

      <button
        className="primary-button"
        onClick={loadHistory}
      >
        <RefreshCw size={17} /> Refresh History
      </button>

      <div className="stats-grid">
        {agents.map((agent, index) => (
          <div className="stat-card" key={agent}>
            <Bot size={25} />
            <h2>Agent {index + 1}</h2>
            <p>{agent}</p>
            <span className="status">Configured</span>
          </div>
        ))}
      </div>

      <section className="panel">
        <h2>Latest Workflow</h2>
        {latest ? (
          <>
            <p>Topic: {latest.topic}</p>
            <p>Status: {latest.status}</p>
            <p>
              Completed Agents: {latest.completed_agents}/
              {latest.total_agents}
            </p>
          </>
        ) : (
          <p>No workflow history available.</p>
        )}
      </section>
    </div>
  );
}
