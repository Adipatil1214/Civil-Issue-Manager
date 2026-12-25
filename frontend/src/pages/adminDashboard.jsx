import { useState, useEffect } from "react";
import "./adminDashboard.css";
import api from "../api/axios";

export const AdminDashboard = () => {
  const [issues, setIssue] = useState([]);
  const [dept, setDept] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchData = async () => {
    const issRes = await api.get("/iss");
    setIssue(issRes.data);

    const deptRes = await api.get("/dept");
    setDept(deptRes.data["list of department"] || []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdate = async (issue_id, updates) => {
    try {
      const res = await api.put(`/iss/${issue_id}`, updates);
      fetchData();
    } catch (error) {
      alert(`error: ${error}`);
    }
  };

  const handleDelete = async (issue_id) => {
    try {
      if (!window.confirm("Delete this issue?")) return;
      const res = await api.delete(`/iss/${issue_id}`);
      fetchData();
    } catch (error) {
      alert(`error:${error}`);
    }
  };
  const filteredIssues = issues.filter((iss) => {
    const matchStatus = statusFilter === "all" || iss.status === statusFilter;
    const matchType = typeFilter === "all" || iss.type === typeFilter;
    return matchStatus && matchType;
  });
  return (
    <div style={{ padding: "24px" }}>
      <h2>Issue</h2>
      <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="pothole">Pothole</option>
          <option value="streetlight">Streetlight</option>
          <option value="garbage">Garbage</option>
          <option value="water">Water</option>
          <option value="other">Other</option>
        </select>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>corroboration</th>
            <th>department</th>
            <th>status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredIssues.map((iss) => (
            <tr key={iss._id}>
              <td>{iss.title}</td>
              <td>{iss.type}</td>
              <td>{iss.corroboration_count}</td>
              <td>
                <select
                  value={iss.assigned_department_id || ""}
                  onChange={(e) =>
                    handleUpdate(iss._id, {
                      assigned_department_id: e.target.value,
                    })
                  }
                >
                  <option value="">Unassigned</option>
                  {dept.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <select
                  value={iss.status}
                  onChange={(e) => {
                    const note = window.prompt(
                      "Add a note for status change(optional):",
                    );
                    if (note == null) return;
                    handleUpdate(iss._id, { status: e.target.value, note });
                  }}
                >
                  <option value="submitted">Submitted</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </td>
              <td>
                <button
                  onClick={(e) => handleDelete(iss._id)}
                  style={{
                    backgroundColor: "red",
                    color: "white",
                    borderRadius: "4px",
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDashboard;
