import api from "../api/axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

export const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("auth/signup", { name, email, password });
      alert("Successfully signed up");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.msg || "signup failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Sign up</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            placeholder="Name.."
            onChange={(e) => {
              setName(e.target.value);
            }}
            required
          />
          <input
            type="email"
            value={email}
            placeholder="Email@example.com"
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            required
          />
          <input
            type="password"
            value={password}
            placeholder="securepassword123"
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            required
          />
          <button type="submit">Sign Up</button>
        </form>

        <Link to={"/login"}>Already have an Account? Log in</Link>
      </div>
    </div>
  );
};

export default Signup;
