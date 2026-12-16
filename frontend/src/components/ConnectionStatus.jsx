import { useCallback, useEffect, useState } from "react";
import { checkHealth } from "../services/api.js";

// Turns one service's state into a dot colour and a label.
function describe(state) {
  if (state === "loading") return { dot: "loading", label: "Checking…" };
  if (state === "up") return { dot: "connected", label: "Connected" };
  if (state === "down") return { dot: "disconnected", label: "Disconnected" };
  return { dot: "unknown", label: "Unknown" };
}

function ServiceRow({ name, state }) {
  const { dot, label } = describe(state);
  return (
    <div className="status-row">
      <span className={`status-dot ${dot}`} />
      <strong>{name}</strong>
      <span className="muted">{label}</span>
    </div>
  );
}

export default function ConnectionStatus() {
  // phase: "loading" | "done" (we got a report) | "unreachable" (couldn't contact the API)
  const [phase, setPhase] = useState("loading");
  const [report, setReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const loadHealth = useCallback(async () => {
    try {
      const data = await checkHealth();
      setReport(data);
      setPhase("done");
    } catch (error) {
      setReport(null);
      setErrorMessage(error.message);
      setPhase("unreachable");
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  function retry() {
    setPhase("loading");
    loadHealth();
  }

  // If we can't reach the API at all, we can't know the database's state.
  const apiState = phase === "loading" ? "loading" : phase === "done" ? report.services.api.status : "down";
  const dbState = phase === "loading" ? "loading" : phase === "done" ? report.services.database.status : "unknown";

  return (
    <section className="card">
      <div className="status-header">
        <h2>System status</h2>
        <button className="btn-secondary" onClick={retry} disabled={phase === "loading"}>
          Check again
        </button>
      </div>

      <ServiceRow name="API" state={apiState} />
      <ServiceRow name="Database" state={dbState} />

      {phase === "done" && (
        <p className="muted">
          {report.service} · {report.environment} · up {report.uptimeSeconds}s · checked{" "}
          {new Date(report.timestamp).toLocaleTimeString()}
        </p>
      )}

      {phase === "done" && dbState === "down" && (
        <p className="muted">The API is running but cannot reach PostgreSQL. Check that the database service is running.</p>
      )}

      {phase === "unreachable" && (
        <p className="muted">{errorMessage}. Is the backend running? (cd backend, then npm run dev)</p>
      )}
    </section>
  );
}