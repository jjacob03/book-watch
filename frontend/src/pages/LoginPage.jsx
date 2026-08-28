import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { theme } from "../theme";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.colors.paper,
        fontFamily: theme.fonts.body,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <form
        onSubmit={handleSubmit}
        style={{
          background: theme.colors.white,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: "10px",
          padding: "36px 34px",
          width: "360px",
          boxShadow: "0 8px 30px rgba(22, 35, 61, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "26px" }}>
          <Shield size={22} strokeWidth={1.75} color={theme.colors.amber} />
          <div style={{ fontFamily: theme.fonts.display, fontSize: "20px", fontWeight: 500, color: theme.colors.navy }}>
            Book Watch
          </div>
        </div>

        <label style={labelStyle}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
          style={inputStyle}
        />

        <label style={labelStyle}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        {error && (
          <div style={{ color: theme.colors.brick, background: theme.colors.brickBg, padding: "9px 12px", borderRadius: "5px", fontSize: "13px", marginBottom: "14px" }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          style={{
            width: "100%",
            background: theme.colors.navy,
            color: theme.colors.paper,
            border: "none",
            borderRadius: "5px",
            padding: "11px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.7 : 1,
            fontFamily: theme.fonts.body,
          }}
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: 600,
  color: theme.colors.mutedText,
  marginBottom: "6px",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  fontSize: "14px",
  borderRadius: "5px",
  border: `1px solid ${theme.colors.borderStrong}`,
  marginBottom: "16px",
  fontFamily: theme.fonts.body,
  boxSizing: "border-box",
};
