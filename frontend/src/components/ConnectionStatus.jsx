import { useEffect, useState } from "react";
import { checkHealth } from "../services/api.js";

const labels = {
  loading: "Checking backend…",
  connected: "Backend connected",
  disconnected: "Backend disconnected",
};

export default function ConnectionStatus() {
  const [status, setStatus] = useState("loading");
  const [details, setDetails] = useState(null);

  async function runCheck() {
    setStatus("loading");
    try {
      const data = await checkHealth();
      setDetails(data);
      setStatus("connected");
    } catch (error) {
      setDetails({ message: error.message });
      setStatus("disconnected");
    }
  }

  // Run the check once, when the component first appears.
  useEffect(() => {
    runCheck();
  }, []);

  return (
    <section className="card">
      <div className="status-row">
        <span className={`status-dot ${status}`} />
        <strong>{labels[status]}</strong>
        <button className="btn-secondary" onClick={runCheck} disabled={status === "loading"}>
          Check again
        </button>
      </div>

      {status === "connected" && (
        <p className="muted">
          {details.service} · {details.environment} · up {details.uptimeSeconds}s · checked{" "}
          {new Date(details.timestamp).toLocaleTimeString()}
        </p>
      )}

      {status === "disconnected" && (
        <p className="muted">
          {details.message}. Is the backend running? (cd backend, then npm run dev)
        </p>
      )}
    </section>
  );
}