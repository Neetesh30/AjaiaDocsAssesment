import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("owner@test.com");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (demoEmail = email, demoPassword = password) => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/login", { email: demoEmail, password: demoPassword });
      localStorage.setItem("ajaia_token", data.token);
      localStorage.setItem("ajaia_user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Ajaia Docs</h1>
      <p style={{ color: "#4b5563", marginBottom: 24 }}>
        A lightweight collaborative document workspace for creation, editing, and sharing.
      </p>

      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 20, boxShadow: "0 8px 24px rgba(15,23,42,0.08)" }}>
        <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />

        <label style={{ display: "block", marginTop: 12, marginBottom: 6, fontWeight: 600 }}>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />

        {error ? <p style={{ color: "#b91c1c", marginTop: 12 }}>{error}</p> : null}

        <button onClick={() => handleLogin()} disabled={loading} style={primaryButton}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <button onClick={() => handleLogin("owner@test.com", "password")} style={chipButton}>Demo Owner</button>
          <button onClick={() => handleLogin("editor@test.com", "password")} style={chipButton}>Demo Editor</button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #d1d5db",
  boxSizing: "border-box",
};

const primaryButton = {
  width: "100%",
  marginTop: 16,
  padding: "10px 14px",
  border: "none",
  borderRadius: 10,
  background: "linear-gradient(135deg, #0f766e, #2563eb)",
  color: "white",
  fontWeight: 700,
  cursor: "pointer",
};

const chipButton = {
  border: "1px solid #cbd5e1",
  borderRadius: 999,
  background: "#eff6ff",
  padding: "8px 12px",
  cursor: "pointer",
};