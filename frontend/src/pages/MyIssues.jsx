import { useState, useEffect } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";
export const MyIssues = () => {
  const [issues, setIssues] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchissues = async () => {
      const res = await api.get("/iss/");
      setIssues(res.data);
    };
    fetchissues();
  }, []);

  const myIss = issues.filter((iss) => iss.submitter_id == user.id);

  return (
    <div>
      <h2>My Reported Issue</h2>

      {myIss.length == 0 ? (
        <p>You haven't reported any issues</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
          {myIss.map((iss) => (
            <div
              key={iss._id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "16px",
                width: "280px",
              }}
            >
              {iss.image_url && (
                <img
                  src={iss.image_url.startsWith("http") ? iss.image_url : `http://localhost:5005${iss.image_url}`}
                  alt={iss.title}
                  style={{
                    width: "100%",
                    height: "140px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              )}
              <h3>{iss.title}</h3>
              <p>{iss.description}</p>
              <p>
                <strong>Type:</strong>
                {iss.type}
              </p>
              <p>
                <strong>Status:</strong>
                {iss.status}
              </p>
              <p>
                <strong>Corroborations:</strong> {iss.corroboration_count}
              </p>
              <Link to={`/issues/${iss._id}`}>View Details</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyIssues;
