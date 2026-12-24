import { useState } from "react";
import ConnectionStatus from "../components/ConnectionStatus.jsx";
import StatCard from "../components/StatCard.jsx";
import RecentDocuments from "../components/RecentDocuments.jsx";
import UploadForm from "../components/UploadForm.jsx";

// SAMPLE VALUES: real numbers come once PostgreSQL is connected.
const sampleStats = [
  { label: "Total documents", value: "128" },
  { label: "Uploaded this month", value: "23" },
  { label: "Categories", value: "6" },
  { label: "Storage used", value: "412 MB" },
];

export default function Dashboard() {
  // Bumping this number tells RecentDocuments to reload.
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Overview of your document vault</p>
        </div>
        <input className="search" type="search" placeholder="Search documents (coming soon)" disabled />
      </header>

      <ConnectionStatus />

      <div className="notice">
        Statistics and documents below are sample data. Real records arrive when we connect PostgreSQL.
      </div>

      <section className="stats-grid">
        {sampleStats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} hint="Sample value" />
        ))}
      </section>

      <UploadForm onUploaded={() => setRefreshKey((key) => key + 1)} />

      <RecentDocuments refreshKey={refreshKey} />
    </main>
  );
}