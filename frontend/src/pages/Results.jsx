
import { useEffect, useState } from "react";
import {
  RefreshCw,
  FileText,
  Bot,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";

import { getWorkflowHistory } from "../services/api";

export default function Results() {
  const [records, setRecords] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResults = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getWorkflowHistory();

      const history = Array.isArray(response)
        ? response
        : response?.history || [];
      console.log("LATEST RESEARCH HISTORY:", history.slice(0, 3).map(item => ({
  run_id: item.id,
  research_id: item.research_id,
  topic: item.topic
})));
      setWorkflows(history);
      setRecords(history);

    } catch (err) {
      console.error("Research Results API error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load research results."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  return (
    <div className="page">

      <div className="page-heading">
        <div>
          <h1>Research Results</h1>
          <p>Research submissions and AI workflow outputs.</p>
        </div>

        <button
          className="primary-button"
          onClick={loadResults}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {/* Research Submissions */}

      <section className="panel">
        <h2>
          <FileText size={21} /> Research Submissions
        </h2>

        {loading && <p>Loading submissions...</p>}

        {!loading && records.length === 0 && (
          <p>No research submissions available.</p>
        )}

        {!loading && records.map((item) => (
          <div className="agent-result" key={item.id}>
            <h3>{item.topic}</h3>

            <p>
              Research ID: {item.research_id ?? "N/A"}
            </p>

            <p>Status: {item.status}</p>

            <p>
              Completed Agents: {item.completed_agents}/
              {item.total_agents || 7}
            </p>

            <p>
              Created: {item.created_at || "Not available"}
            </p>
          </div>
        ))}
      </section>

      {/* AI Workflow History */}

      <section className="panel">
        <h2>
          <Bot size={22} /> AI Workflow Execution History
        </h2>

        {loading && <p>Loading workflow history...</p>}

        {!loading && workflows.length === 0 && (
          <p>No workflow history available.</p>
        )}

        {!loading && workflows.map((item) => (
          <div className="agent-result" key={item.id}>

            <h3>{item.topic}</h3>

            <p>
              Run ID: {item.id}
            </p>

            <p>
              Research ID: {item.research_id ?? "N/A"}
            </p>

            <p>
              Status:{" "}
              {item.status === "completed" ? (
                <span style={{ color: "green" }}>
                  <CheckCircle size={15} /> Completed
                </span>
              ) : (
                <span>
                  <Clock size={15} /> {item.status}
                </span>
              )}
            </p>

            <p>
              Completed Agents: {item.completed_agents}/
              {item.total_agents || 7}
            </p>

            <p>
              Created: {item.created_at || "Not available"}
            </p>

            {item.error && (
              <p className="error">
                <AlertCircle size={16} /> {item.error}
              </p>
            )}

            <h4>Agent Outputs</h4>

            {Object.entries(item.results || {}).map(
              ([name, output]) => (
                <details className="agent-result" key={name}>
                  <summary>
                    {name.replaceAll("_", " ")}
                  </summary>

                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      overflowX: "auto"
                    }}
                  >
                    {JSON.stringify(output, null, 2)}
                  </pre>
                </details>
              )
            )}

            {Object.keys(item.results || {}).length === 0 && (
              <p>Agent outputs are not available.</p>
            )}

          </div>
        ))}
      </section>

    </div>
  );
}
