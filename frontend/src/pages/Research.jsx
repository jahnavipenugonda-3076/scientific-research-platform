

import { useState } from "react";
import { runResearch } from "../services/api";

export default function Research() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (topic.trim().length < 3) {
      setError("Enter a topic with at least 3 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await runResearch(topic.trim());
      setResult(data);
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
          {loading ? "Submitting..." : "Start Research"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <section className="panel">
          <h2>Research Submission Result</h2>

          <p><strong>Research ID:</strong> {result.id}</p>
          <p><strong>Topic:</strong> {result.topic}</p>
          <p><strong>Status:</strong> {result.status}</p>
          <p><strong>Message:</strong> {result.message}</p>
        </section>
      )}
    </div>
  );
}
