import { useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/login", { email, password });
      if (res.data.msg) {
        setError(res.data.msg);
        return;
      }

      login(res.data.user, res.data.token);

      alert("login successful");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.msg || "login Failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>login</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div>
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            ></input>
          </div>

          <div>
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            ></input>
          </div>

          <button type="submit">Login</button>
        </form>

        <Link to={"/signup"}>Don't have a account: Signup</Link>

        <div
          style={{
            marginTop: "16px",
            padding: "10px",
            background: "#f8fafc",
            borderRadius: "6px",
            fontSize: "0.85rem",
            color: "#475569",
          }}
        >
          <strong>Demo Accounts:</strong>
          <br />
          Admin: <code>admin@demo.com</code> / <code>admin123</code>
          <br />
          Citizen: <code>user@demo.com</code> / <code>user123</code>
        </div>
      </div>
    </div>
  );
};

export default Login;
