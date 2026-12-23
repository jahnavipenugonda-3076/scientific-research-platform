
import { useState } from "react";
import {
  uploadDataset,
  cleanDataset,
  getCorrelation
} from "../services/api";

export default function Dataset() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [correlation, setCorrelation] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a CSV or Excel file.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await uploadDataset(file);
      setFileId(data.file_id);
      setAnalysis(data.analysis);
      setCorrelation(null);
      setMessage("Dataset uploaded successfully.");
    } catch (err) {
      setMessage(
        err.response?.data?.detail || "Upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClean = async () => {
    try {
      const data = await cleanDataset(fileId);
      setMessage(
        `Cleaning completed. Rows: ${data.rows_after_cleaning}`
      );
    } catch (err) {
      setMessage(
        err.response?.data?.detail || "Cleaning failed."
      );
    }
  };

  const handleCorrelation = async () => {
    try {
      const data = await getCorrelation(fileId);
      setCorrelation(data.correlation);
    } catch (err) {
      setMessage(
        err.response?.data?.detail || "Correlation failed."
      );
    }
  };

  return (
    <div className="page">
      <h1>Dataset Management</h1>
      <p>Upload and analyze your research datasets.</p>

      <section className="panel">
        <label>Select CSV or Excel Dataset</label>

        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button
          className="primary-button"
          onClick={handleUpload}
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload Dataset"}
        </button>

        {message && <p>{message}</p>}
      </section>

      {analysis && (
        <section className="panel">
          <h2>Dataset Summary</h2>
          <p>Rows: {analysis.rows}</p>
          <p>Columns: {analysis.columns}</p>
          <p>Duplicates: {analysis.duplicate_rows}</p>

          <h3>Missing Values</h3>
          <pre>{JSON.stringify(analysis.missing_values, null, 2)}</pre>

          <div className="button-row">
            <button className="primary-button" onClick={handleClean}>
              Clean Dataset
            </button>

            <button className="secondary-button" onClick={handleCorrelation}>
              Calculate Correlation
            </button>
          </div>
        </section>
      )}

      {correlation && (
        <section className="panel">
          <h2>Correlation Results</h2>
          <pre>{JSON.stringify(correlation, null, 2)}</pre>
        </section>
      )}
    </div>
  );
}
