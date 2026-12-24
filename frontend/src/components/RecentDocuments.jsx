import { useCallback, useEffect, useState } from "react";
import { getDocuments } from "../services/api.js";
import { formatBytes, formatDate } from "../utils/format.js";

export default function RecentDocuments({ refreshKey }) {
  const [phase, setPhase] = useState("loading"); // "loading" | "ready" | "error"
  const [documents, setDocuments] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await getDocuments();
      setDocuments(data.documents);
      setPhase("ready");
    } catch (error) {
      setErrorMessage(error.message);
      setPhase("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  function retry() {
    setPhase("loading");
    load();
  }

  return (
    <section className="card">
      <h2>Recent documents</h2>

      {phase === "loading" && <p className="muted">Loading documents…</p>}

      {phase === "error" && (
        <div>
          <p className="muted">{errorMessage}</p>
          <button className="btn-secondary" onClick={retry}>Try again</button>
        </div>
      )}

      {phase === "ready" && documents.length === 0 && (
        <p className="muted">No documents yet.</p>
      )}

      {phase === "ready" && documents.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Status</th>
                <th>Added</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.name}</td>
                  <td>{doc.category ? <span className="tag">{doc.category}</span> : <span className="muted">Uncategorised</span>}</td>
                  <td>{doc.status}</td>
                  <td>{formatDate(doc.createdAt)}</td>
                  <td>{formatBytes(doc.fileSizeBytes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
