import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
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
              <Link to="/myIss" style={{textDecoration:"none",fontWeight:"500",color:"white"}}>My Issues
              </Link>)}
            

            <button
              onClick={logout}
              style={{
                marginLeft: "auto",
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
            element={<ProtectedRoute><MyIssues /></ProtectedRoute>}
          ></Route>
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="*" element={<Navigate to={"/"} replace />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
