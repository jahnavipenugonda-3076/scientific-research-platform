
import { useEffect, useState } from "react";

import {
  FlaskConical,
  Bot,
  Database,
  Activity
} from "lucide-react";

import {
  getWorkflowHistory,
  getDatasets
} from "../services/api.js";

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [datasetCount, setDatasetCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      // Load workflow history and datasets independently
      const results = await Promise.allSettled([
        getWorkflowHistory(),
        getDatasets()
      ]);

      const workflowResult = results[0];
      const datasetResult = results[1];

      if (workflowResult.status === "fulfilled") {
        const data = workflowResult.value;

        const workflowList = Array.isArray(data)
          ? data
          : data?.history || [];

        setHistory(workflowList);
      } else {
        console.error(
          "Workflow history error:",
          workflowResult.reason
        );

        setHistory([]);
      }

      if (datasetResult.status === "fulfilled") {
        const data = datasetResult.value;

        const datasetList = Array.isArray(data)
          ? data
          : data?.datasets || data?.files || [];

        const count = Array.isArray(datasetList)
          ? datasetList.length
          : Number(data?.count || 0);

        setDatasetCount(count);
      } else {
        console.error(
          "Dataset loading error:",
          datasetResult.reason
        );

        setDatasetCount(0);
      }

      if (
        workflowResult.status === "rejected" &&
        datasetResult.status === "rejected"
      ) {
        setError("Unable to load dashboard data. Please try again.");
      } else if (
        workflowResult.status === "rejected" ||
        datasetResult.status === "rejected"
      ) {
        setError("Some dashboard data could not be loaded.");
      }

    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const completed = history.filter(
    (item) => item.status === "completed"
  ).length;

  const cards = [
    {
      title: "Research Runs",
      value: history.length,
      icon: FlaskConical
    },
    {
      title: "Completed Runs",
      value: completed,
      icon: Activity
    },
    {
      title: "AI Agents",
      value: 7,
      icon: Bot
    },
    {
      title: "Datasets",
      value: datasetCount,
      icon: Database
    }
  ];

  return (
    <div className="page">

      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome to your scientific research workspace.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="error">{error}</p>
      )}

      <div className="stats-grid">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className="stat-card"
              key={card.title}
            >
              <div className="stat-icon">
                <Icon size={23} />
              </div>

              <p>{card.title}</p>
              <h2>{card.value}</h2>
            </div>
          );
        })}

      </div>

      <section className="panel">

        <h2>Recent Research Activity</h2>

        {loading && history.length === 0 ? (
          <p>Loading research activity...</p>
        ) : history.length === 0 ? (
          <p>No research runs available yet.</p>
        ) : (

          <div className="table-wrap">

            <table>
              <thead>
                <tr>
                  <th>Research Topic</th>
                  <th>Status</th>
                  <th>Agents Completed</th>
                </tr>
              </thead>

              <tbody>
                {history.slice(0, 8).map((item) => (
                  <tr key={item.id}>
                    <td>{item.topic}</td>

                    <td>
                      <span
                        className={`status ${item.status}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {item.completed_agents}/
                      {item.total_agents || 7}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

      </section>

    </div>
  );
}
