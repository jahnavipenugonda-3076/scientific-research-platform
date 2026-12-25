
import { useEffect, useState } from "react";
import { getResearchList } from "../services/api";
import {
  FileText,
  Download,
  FileDown
} from "lucide-react";
import jsPDF from "jspdf";

export default function Reports() {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load research workflow records
  const loadResearch = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getResearchList();

      const list = Array.isArray(response)
        ? response
        : response?.history || [];

      setRecords(list);

    } catch (err) {
      console.error("Research records error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load research records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResearch();
  }, []);

  // Find selected research
  const getSelectedResearch = () => {
    return records.find(
      (record) =>
        String(record.id) === selected
    );
  };

  // Generate complete report text
  const generateReportText = (item) => {
    const outputs = Object.entries(
      item.results || {}
    )
      .map(([name, output]) => {
        return `
${name.toUpperCase()}

${typeof output === "string"
  ? output
  : JSON.stringify(output, null, 2)}
`;
      })
      .join("\n");

    return `
SCIENTIFIC RESEARCH PLATFORM
RESEARCH REPORT

================================

Research ID: ${item.id}
Research Topic: ${item.topic}
Status: ${item.status}
Completed Agents: ${item.completed_agents}/${item.total_agents}
Created At: ${item.created_at || "Not available"}

================================

AI WORKFLOW AGENT OUTPUTS

${outputs || "Agent outputs are not available."}

================================

Note:
This report contains AI-generated workflow outputs.
Please independently verify scientific claims and references.
`;
  };

  // Download TXT Report
  const downloadReport = () => {
    try {
      const item = getSelectedResearch();

      if (!item) {
        setError("Please select a research topic first.");
        return;
      }

      const report = generateReportText(item);

      const blob = new Blob(
        [report],
        { type: "text/plain;charset=utf-8" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `research-report-${item.id}.txt`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setError("");

    } catch (err) {
      console.error("TXT download error:", err);
      setError("TXT report download failed.");
    }
  };

  // Download PDF Report
  const downloadPDF = () => {
    try {
      const item = getSelectedResearch();

      if (!item) {
        setError("Please select a research topic first.");
        return;
      }

      const doc = new jsPDF();

      const report = generateReportText(item);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      const lines = doc.splitTextToSize(
        report,
        170
      );

      let y = 20;

      lines.forEach((line) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }

        doc.text(line, 20, y);
        y += 6;
      });

      doc.save(`research-report-${item.id}.pdf`);

      setError("");

    } catch (err) {
      console.error("PDF download error:", err);
      setError("PDF report download failed.");
    }
  };

  const selectedResearch = getSelectedResearch();

  return (
    <div className="page">

      <div className="page-heading">
        <div>
          <h1>Research Reports</h1>
          <p>
            Generate and download scientific research reports.
          </p>
        </div>
      </div>

      <section className="panel">

        <FileText size={30} />

        <h2>Select Research</h2>

        {loading ? (
          <p>Loading research records...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : records.length === 0 ? (
          <p>No research records available.</p>
        ) : (
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">
              Select a research topic
            </option>

            {records.map((item) => (
              <option
                key={item.id}
                value={String(item.id)}
              >
                Run #{item.id} - {item.topic}
              </option>
            ))}
          </select>
        )}

        {selectedResearch && (
          <div className="report-preview">
            <h3>Selected Research Details</h3>

            <p>
              <strong>Research ID:</strong>{" "}
              {selectedResearch.id}
            </p>

            <p>
              <strong>Topic:</strong>{" "}
              {selectedResearch.topic}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {selectedResearch.status}
            </p>

            <p>
              <strong>Completed Agents:</strong>{" "}
              {selectedResearch.completed_agents}/
              {selectedResearch.total_agents}
            </p>
          </div>
        )}

        {error && (
          <p className="error">{error}</p>
        )}

        <div className="report-actions">

          <button
            className="primary-button"
            onClick={downloadReport}
            disabled={!selectedResearch || loading}
          >
            <Download size={18} />
            Download TXT Report
          </button>

          <button
            className="primary-button"
            onClick={downloadPDF}
            disabled={!selectedResearch || loading}
          >
            <FileDown size={18} />
            Download PDF Report
          </button>

        </div>

      </section>

    </div>
  );
}
