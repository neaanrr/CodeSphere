import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]   = useState({ name: "", email: "", password: "", confirm: "" });
  const [err, setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (form.password !== form.confirm) { setErr("Passwords don't match."); return; }
    if (form.password.length < 6)       { setErr("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (e) {
      setErr(e?.response?.data?.error || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap" style={{ animation: "fadeIn 0.5s var(--ease)" }}>
      <div className="auth-card" style={{ boxShadow: "var(--shadow-lg), var(--glow-teal)" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.4rem" }}>
            <span style={{ width: 8, height: 8, background: "var(--teal)", borderRadius: "50%", boxShadow: "0 0 8px var(--teal)", display: "inline-block" }} />
            <span style={{ fontWeight: 800, fontSize: "1.2rem" }}>
              Code<span style={{ color: "var(--indigo-lt)" }}>Sphere</span>
            </span>
          </div>
          <h2 style={{ fontWeight: 700, fontSize: "1.4rem", marginTop: "1.2rem" }}>Create your account</h2>
          <p style={{ color: "var(--text-2)", fontSize: "0.88rem", marginTop: "0.3rem" }}>
            Join CodeSphere and start practising today
          </p>
        </div>

        {err && <div className="alert alert-error" style={{ marginBottom: "1.25rem" }}>{err}</div>}

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="field">
            <label className="label">Full Name</label>
            <input
              id="reg-name"
              className="input"
              type="text"
              placeholder="Your name"
              value={form.name}
              onChange={e => handle("name", e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input
              id="reg-email"
              className="input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => handle("email", e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="field">
            <label className="label">Password</label>
            <input
              id="reg-password"
              className="input"
              type="password"
              placeholder="min. 6 characters"
              value={form.password}
              onChange={e => handle("password", e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="label">Confirm Password</label>
            <input
              id="reg-confirm"
              className="input"
              type="password"
              placeholder="repeat password"
              value={form.confirm}
              onChange={e => handle("confirm", e.target.value)}
              required
            />
          </div>

          <button
            id="reg-submit"
            type="submit"
            className="btn btn-teal btn-full"
            disabled={loading}
            style={{ marginTop: "0.5rem", padding: "0.75rem" }}
          >
            {loading ? <span className="spin" style={{ borderTopColor: "#042215" }} /> : null}
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="hr" />

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-2)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--indigo-lt)", fontWeight: 600, textDecoration: "none" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
