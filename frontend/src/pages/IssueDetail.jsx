import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../api/axios.js";

export const IssueDetail = () => {
  const { id } = useParams();
  const [issue, setIssue] = useState();
  const [updates, setUpdates] = useState([]);
  const [error, setError] = useState();
  const [loading, setLoading] = useState(true);
  const [corroborated, setCorroborated] = useState(false);

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        const res = await api.get(`/iss/${id}`);
        setIssue(res.data.issue);
        setUpdates(res.data.updates);
        const myCorros = await api.get("/corr"); // your getYourCorroborations route
        const hasCorro = myCorros.data.list?.some((c) => c.issue_id === id);
        setCorroborated(Boolean(hasCorro));
      } catch (error) {
        setError("failed to load Issue");
      } finally {
        setLoading(false);
      }
    };
    fetchIssue();
  }, [id]);
  if (loading) return <p>Loading...</p>;
  if (!issue) return <p>Issue not found</p>;

  const handleToggleCorro = async () => {
    const res = await api.post("/corr/toggle", { issue_id: issue._id });
    setCorroborated(res.data.corroborated);
    setIssue((prev) => ({
      ...prev,
      corroboration_count: res.data.issue.corroboration_count,
    }));
  };

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "24px auto",
        padding: "20px",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
      }}
    >
      <Link to="/">Back to Map</Link>
      <h2>{issue.title}</h2>
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
        <span
          style={{
            padding: "4px 10px",
            background: "#f3f4f6",
            borderRadius: "999px",
            fontSize: "0.85rem",
          }}
        >
          {issue.status}
        </span>
        <span
          style={{
            padding: "4px 10px",
            background: "#f3f4f6",
            borderRadius: "999px",
            fontSize: "0.85rem",
          }}
        >
          {issue.type}
        </span>
        <span
          style={{
            padding: "4px 10px",
            background: "#f3f4f6",
            borderRadius: "999px",
            fontSize: "0.85rem",
          }}
        >
          Severity: {issue.severity_reported}
        </span>

        <button onClick={handleToggleCorro}>{corroborated?"Corroborated ✓":"Corroborate (+1)"} ({issue.corroboration_count || 0 })</button>
      </div>

      <h3>Description</h3>
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "12px",
          flexDirection: "column",
        }}
      >
        <p>{issue.description}</p>
        <p>
          <strong>Location:</strong>
          {issue.address_text}
        </p>
        <p>
          <strong>Reported by:</strong>
          {issue.submitter_id?.name}
        </p>
      </div>
      <div
        style={{
          borderLeft: "2px solid #d1d5db",
          paddingLeft: "16px",
          marginTop: "8px",
        }}
      >
        <h3>Status Timeline</h3>
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px",flexDirection:"column"}}>
          {updates.map((u) => (
            <div key={u._id}>
              <strong>
                {u.from_status
                  ? `${u.from_status} -> ${u.to_status}`
                  : `${u.to_status}`}
              </strong>

              <div style={{ fontSize: "0.85rem", color: "#666" }}>
                by {u.actor_id?.name || "Unknown"} , Time:
                {new Date(u.createdAt).toLocaleString()}
                {u.note && <p><strong>Note:</strong>{u.note}</p>}
              </div>
              
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
