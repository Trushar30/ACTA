import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export default function Dashboard() {
  const [apiEndpoints, setApiEndpoints] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [meetingCount, setMeetingCount] = useState(0);
  const [analysisData, setAnalysisData] = useState({});
  const [envContent, setEnvContent] = useState("");
  const [envMessage, setEnvMessage] = useState("");
  const [adminSecret, setAdminSecret] = useState("");

  useEffect(() => {
    // Example endpoints, replace with your actual backend endpoints
    setApiEndpoints([
      "/api/users",
      "/api/meetings",
      "/api/analysis",
      "/api/login",
      "/api/schedule",
      "/api/transcribe",
      "/api/speaker-id",
      "/api/admin/env",
      "/api/users/count",
      "/api/meetings/count"
    ]);

    // Fetch user count
    axios.get(`${API_URL}/api/users/count`).then(res => setUserCount(res.data.count)).catch(() => setUserCount(0));
    // Fetch meeting count
    axios.get(`${API_URL}/api/meetings/count`).then(res => setMeetingCount(res.data.count)).catch(() => setMeetingCount(0));
    // Fetch analysis data
    axios.get(`${API_URL}/api/analysis`).then(res => setAnalysisData(res.data)).catch(() => setAnalysisData({}));
    // Fetch .env content
    axios.get(`${API_URL}/api/admin/env`).then(res => setEnvContent(res.data.content)).catch(() => setEnvContent(""));
  }, []);

  const handleLoadEnv = () => {
    axios.get(`${API_URL}/api/admin/env`, { headers: adminSecret ? { "x-admin-secret": adminSecret } : {} })
      .then(res => {
        setEnvContent(res.data.content);
        setEnvMessage("");
      })
      .catch(() => setEnvMessage("Unauthorized or failed to load .env"));
  };

  const handleEnvSave = () => {
    axios.post(
      `${API_URL}/api/admin/env`,
      { content: envContent },
      { headers: adminSecret ? { "x-admin-secret": adminSecret } : {} }
    )
      .then(() => setEnvMessage("Environment variables updated successfully"))
      .catch(() => setEnvMessage("Failed to update environment variables"));
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Admin Dashboard</h1>
      <section>
        <h2>API Endpoints</h2>
        <ul>
          {apiEndpoints.map((ep) => (
            <li key={ep}>{ep}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Stats</h2>
        <p>Users Present: {userCount}</p>
        <p>Meetings Done: {meetingCount}</p>
      </section>
      <section>
        <h2>Analysis Data</h2>
        <pre>{JSON.stringify(analysisData, null, 2)}</pre>
      </section>
      <section>
        <h2>Environment Variables (.env)</h2>
        <div style={{ marginBottom: "0.75rem" }}>
          <input
            type="password"
            placeholder="Admin Secret (x-admin-secret)"
            value={adminSecret}
            onChange={(e) => setAdminSecret(e.target.value)}
            style={{ marginRight: "0.5rem", padding: "0.25rem 0.5rem" }}
          />
          <button onClick={handleLoadEnv}>Load .env</button>
        </div>
        <textarea
          value={envContent}
          onChange={(e) => setEnvContent(e.target.value)}
          rows={20}
          cols={80}
          style={{ width: "100%", fontFamily: "monospace" }}
        />
        <br />
        <button onClick={handleEnvSave}>Save Changes</button>
        {envMessage && <p>{envMessage}</p>}
      </section>
    </div>
  );
}
