
import { useState } from "react";
import { runResearch } from "../services/api";

export default function Research() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanTopic = topic.trim();

    if (cleanTopic.length < 3) {
      setError("Enter a topic with at least 3 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await runResearch(cleanTopic);

      // Support both direct and nested API responses
      const data = response?.data || response;

      setResult({
        id: data?.run_id ?? data?.id ?? response?.run_id ?? response?.id ?? "N/A",
        topic: data?.topic ?? response?.topic ?? cleanTopic,
        status: data?.status ?? response?.status ?? "Completed",
        message:
          response?.message ||
          "Research workflow executed successfully.",
        completedAgents:
          data?.completed_agents ?? data?.completedAgents ?? null,
        totalAgents:
          data?.total_agents ?? data?.totalAgents ?? null,
      });

    } catch (err) {
      console.error("Research API error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to run research workflow."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>New Research</h1>
      <p>Enter a scientific topic to start your research.</p>

      <form
        className="panel research-form"
        onSubmit={handleSubmit}
      >
        <label>Research Topic</label>

        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Applications of AI in Healthcare"
          rows={5}
          maxLength={500}
          required
        />

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          {loading ? "Running AI Workflow..." : "Start Research"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <section className="panel">
          <h2>Research Submission Result</h2>

          <p>
            <strong>Research ID:</strong> {result.id}
          </p>

          <p>
            <strong>Topic:</strong> {result.topic}
          </p>

          <p>
            <strong>Status:</strong> {result.status}
          </p>

          <p>
            <strong>Message:</strong> {result.message}
          </p>

          {result.completedAgents !== null && (
            <p>
              <strong>Completed Agents:</strong>{" "}
              {result.completedAgents}/{result.totalAgents}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
