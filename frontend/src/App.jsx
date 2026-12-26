import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "./api/axios.js";
import { useAuth } from "./context/AuthContext.jsx";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import { MapView } from "./pages/MapView.jsx";
import MyIssues from "./pages/MyIssues.jsx";
import AdminDashboard from "./pages/adminDashboard.jsx";
import "leaflet/dist/leaflet.css";
import IssueDetail from "./pages/IssueDetail.jsx";
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={"/login"} replace />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to={"/"} replace />;
  }

  return children;
};

function App() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNoti, setShowNoti] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchNoti = ()=>{
      api
        .get("/notifications")
        .then((res) => setNotifications(res.data))
        .catch(() => {});
    }
    fetchNoti();
    const interval = setInterval(fetchNoti, 15000); // re-check every 15s

    return () => clearInterval(interval); // cleanup on logout
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.sent_at).length;
  const handleRead = async (id) => {
    await api.put(`/notifications/${id}`);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, sent_at: new Date() } : n)),
    );
    setShowNoti(false);
  };

  return (
    <>
      <BrowserRouter>
        {user && (
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "12px 24px",
              background: "#1e293b",
              color: "white",
            }}
          >
            <Link
              to="/"
              style={{
                color: "white",
                textDecoration: "none",
                fontWeight: "500",
              }}
            >
              Map
            </Link>
            {user.role == "admin" && (
              <Link
                to="/admin"
                style={{
                  color: "white",
                  textDecoration: "none",
                  fontWeight: "500",
                }}
              >
                Admin
              </Link>
            )}

            {user && (
              <Link
                to="/myIss"
                style={{
                  textDecoration: "none",
                  fontWeight: "500",
                  color: "white",
                }}
              >
                My Issues
              </Link>
            )}

            <div style={{ position: "relative", marginLeft: "auto" }}>
              <button
                onClick={() => setShowNoti(!showNoti)}
                style={{
                  background: "#334155",
                  color: "white",
                  border: "none",
                  borderRadius: "999px",
                  padding: "8px 14px",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
                  fontWeight: "600",
                }}
              >
                🔔 {unreadCount > 0 && `(${unreadCount})`}
              </button>

              {showNoti && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 8px)",
                    width: "300px",
                    maxHeight: "360px",
                    overflowY: "auto",
                    background: "#ffffff",
                    borderRadius: "12px",
                    padding: "10px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
                    zIndex: 1000,
                  }}
                >
                  {notifications.length === 0 ? (
                    <p style={{ margin: 0 }}>No notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n._id}
                        to={`/issues/${n.issue_id}`}
                        onClick={() => handleRead(n._id)}
                        style={{
                          display: "block",
                          padding: "10px 12px",
                          marginBottom: "8px",
                          borderRadius: "8px",
                          textDecoration: "none",
                          color: "#0f172a",
                          background: n.sent_at ? "#f8fafc" : "#eff6ff",
                          border: "1px solid #e2e8f0",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                          fontWeight: n.sent_at ? "normal" : "600",
                        }}
                      >
                        {n.payload}
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              onClick={logout}
              style={{
               
                padding: "6px 14px",
                background: "#ef4444",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </nav>
        )}

        <Routes>
          <Route path="/login" element={user ? <MapView /> : <Login />}></Route>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MapView></MapView>
              </ProtectedRoute>
            }
          ></Route>
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard></AdminDashboard>
              </ProtectedRoute>
            }
          ></Route>

          <Route path="/signup" element={user ? <login /> : <Signup />}></Route>
          <Route
            path="/myIss"
            element={
              <ProtectedRoute>
                <MyIssues />
              </ProtectedRoute>
            }
          ></Route>
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="*" element={<Navigate to={"/"} replace />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
