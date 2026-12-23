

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

  useEffect(() => {
    getResearchList()
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.value || [];

        setRecords(list);
      })
      .catch(() => {
        setError("Unable to load research records.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Find selected research
  const getSelectedResearch = () => {
    return records.find(
      (record) => String(record.id) === selected
    );
  };
  const handleDownloadError = (error) => {
  console.error("Report download error:", error);
  setError("Report download failed. Please check console.");
};
  // Download TXT Report
  const downloadReport = () => {
  try {
    const item = getSelectedResearch();

    if (!item) {
      setError("Please select a research topic first.");
      return;
    }

    const report = `
SCIENTIFIC RESEARCH PLATFORM
RESEARCH REPORT

Research ID: ${item.id}
Research Topic: ${item.topic}
Status: ${item.status}
Created At: ${item.created_at || "Not available"}

This report contains research submission metadata.
`;

    const blob = new Blob([report], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `research-report-${item.id}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setError("");

  } catch (error) {
    handleDownloadError(error);
  }
};

  // Download PDF Report
  const downloadPDF = () => {
    const item = getSelectedResearch();

    if (!item) return;

    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);

    doc.text(
      "Scientific Research Platform",
      20,
      20
    );

    doc.setFontSize(15);

    doc.text("Research Report", 20, 35);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    doc.text(
      `Research ID: ${item.id}`,
      20,
      55
    );

    const topicLines = doc.splitTextToSize(
      `Research Topic: ${item.topic}`,
      170
    );

    doc.text(topicLines, 20, 70);

    let currentY = 70 + topicLines.length * 7 + 10;

    doc.text(
      `Status: ${item.status}`,
      20,
      currentY
    );

    currentY += 15;

    doc.text(
      `Created At: ${item.created_at || "Not available"}`,
      20,
      currentY
    );

    currentY += 20;

    const noteLines = doc.splitTextToSize(
      "Note: This report contains research submission metadata, not verified scientific findings.",
      170
    );

    if (currentY + noteLines.length * 7 > 270) {
      doc.addPage();
      currentY = 25;
    }

    doc.text(noteLines, 20, currentY);

    doc.save(`research-report-${item.id}.pdf`);
  };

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
                {item.topic}
              </option>
            ))}
          </select>
        )}

        {selected && (
          <div className="report-preview">
            <h3>Selected Research Details</h3>

            <p>
              <strong>Research ID:</strong>{" "}
              {getSelectedResearch()?.id}
            </p>

            <p>
              <strong>Topic:</strong>{" "}
              {getSelectedResearch()?.topic}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {getSelectedResearch()?.status}
            </p>
          </div>
        )}

        <div className="report-actions">

          <button
            className="primary-button"
            onClick={downloadReport}
            disabled={!selected || loading}
          >
            <Download size={18} />
            Download TXT Report
          </button>

          <button
            className="primary-button"
            onClick={downloadPDF}
            disabled={!selected || loading}
          >
            <FileDown size={18} />
            Download PDF Report
          </button>

        </div>

      </section>

    </div>
  );
}
