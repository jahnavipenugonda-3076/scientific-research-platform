
import { useState } from "react";
import { Search, BookOpen, ExternalLink } from "lucide-react";

export default function Literature() {
  const [topic, setTopic] = useState("");
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!topic.trim()) return;

    setLoading(true);
    setError("");
    setPapers([]);

    try {
      const url = new URL(
        "https://api.openalex.org/works"
      );

      url.searchParams.set("search", topic);
      url.searchParams.set("per-page", "10");

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Unable to fetch research papers.");
      }

      const data = await response.json();
      setPapers(data.results || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Literature Review</h1>
      <p>Discover scientific publications and research papers.</p>

      <section className="panel">
        <h2>Search Research Papers</h2>

        <form onSubmit={handleSearch}>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Example: Artificial Intelligence in Healthcare"
          />

          <button className="primary-button" disabled={loading}>
            <Search size={18} />
            {loading ? "Searching..." : "Search Papers"}
          </button>
        </form>
      </section>

      {error && <p className="error">{error}</p>}
      

      {papers.length > 0 && (
        <section className="panel">
          <h2>Research Gap Identification</h2>

          <p>
            Review the publication years and topics of
            the retrieved papers to identify areas
            that may need further investigation.
          </p>

          <h3>Research observations</h3>

          <ul>
            <li>
              Compare publication years to identify
              recently explored research areas.
            </li>
            <li>
              Compare paper titles to find recurring topics.
            </li>
            <li>
              Look for topics that need further investigation.
            </li>
          </ul>

          <h3>Retrieved Publications</h3>
          <p>Total papers: {papers.length}</p>
        </section>
      )}
      
      {papers.length > 0 && (
        <section className="panel">
          <h2>Literature Summary</h2>

          {papers.map((paper) => {
            const abstract = paper.abstract_inverted_index;

            let summary = "Abstract not available.";

            if (abstract) {
              const words = [];

              Object.entries(abstract).forEach(
                ([word, positions]) => {
                  positions.forEach((position) => {
                    words[position] = word;
                  });
                }
              );

              summary = words.filter(Boolean).join(" ");
            }

            return (
              <div className="agent-result" key={paper.id}>
                <h3>{paper.title}</h3>

                <p>
                  {summary === "Abstract not available."
                    ? summary
                    : summary.slice(0, 600) +
                      (summary.length > 600 ? "..." : "")}
                </p>

                <hr />
              </div>
            );
          })}
        </section>
      )}

      {papers.map((paper) => (
        <section className="panel" key={paper.id}>
          <h3>{paper.title}</h3>

          <p>
            Publication Year: {paper.publication_year || "Unknown"}
          </p>

          <p>
            Journal: {paper.primary_location?.source?.display_name || "Not available"}
          </p>

          <a
            href={paper.doi || paper.id}
            target="_blank"
            rel="noreferrer"
          >
            View Research Paper <ExternalLink size={14} />
          </a>
        </section>
      ))}

      {!loading && papers.length === 0 && !error && (
        <section className="panel">
          <BookOpen size={25} />
          <p>Search for scientific papers to see results here.</p>
        </section>
      )}
    </div>
  );
}
