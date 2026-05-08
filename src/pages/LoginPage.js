import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]   = useState({ email: "", password: "" });
  const [err, setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const u = await login(form.email, form.password);
      navigate(u.role === "admin" ? "/admin" : "/");
    } catch (e) {
      setErr(e?.response?.data?.error || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap" style={{ minHeight: "100vh", padding: 0 }}>
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", 
        width: "100%", 
        minHeight: "100vh" 
      }}>
        
        {/* Left: Branding & Info (Hidden on mobile maybe, but let's keep it responsive) */}
        <div style={{ 
          background: "var(--bg-sunken)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "4rem",
          position: "relative",
          overflow: "hidden",
          borderRight: "1px solid var(--line)"
        }}>
          {/* Decorative shapes */}
          <div style={{
            position: "absolute",
            width: "300px", height: "300px",
            background: "var(--indigo)",
            filter: "blur(120px)",
            opacity: 0.15,
            top: "10%", left: "-10%",
            animation: "float-alt 10s infinite"
          }} />
          <div style={{
            position: "absolute",
            width: "200px", height: "200px",
            background: "var(--teal)",
            filter: "blur(100px)",
            opacity: 0.1,
            bottom: "10%", right: "-10%",
            animation: "float-alt 15s infinite reverse"
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "3rem" }}>
              <span style={{ width: 12, height: 12, background: "var(--teal)", borderRadius: "50%", boxShadow: "0 0 12px var(--teal)" }} />
              <span style={{ fontWeight: 900, fontSize: "1.5rem", letterSpacing: "-0.03em" }}>
                Code<span style={{ color: "var(--indigo-lt)" }}>Sphere</span>
              </span>
            </div>

            <h1 className="display" style={{ marginBottom: "1.5rem", fontSize: "3rem" }}>
              Master the <br />
              <span className="grad-text">Art of Patterns.</span>
            </h1>
            <p style={{ color: "var(--text-2)", fontSize: "1.1rem", lineHeight: 1.8, maxWidth: 450 }}>
              Join thousands of students mastering logic and algorithm intuition through visual pattern coding.
            </p>

            <div style={{ marginTop: "4rem", display: "flex", gap: "2rem" }}>
              <div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)" }}>50+</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-3)", textTransform: "uppercase", fontWeight: 700 }}>Challenges</div>
              </div>
              <div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)" }}>3</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-3)", textTransform: "uppercase", fontWeight: 700 }}>Languages</div>
              </div>
              <div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-1)" }}>Instant</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-3)", textTransform: "uppercase", fontWeight: 700 }}>Feedback</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Login Form */}
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          padding: "2rem",
          background: "var(--bg)"
        }}>
          <div className="auth-card glass shimmer" style={{ 
            width: "100%", 
            maxWidth: "420px", 
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
          }}>
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <h2 style={{ fontWeight: 800, fontSize: "1.75rem" }}>Sign In</h2>
              <p style={{ color: "var(--text-2)", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                Enter your credentials to access your arena
              </p>
            </div>

            {err && <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>{err}</div>}

            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div className="field">
                <label className="label">Email Address</label>
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={e => handle("email", e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="label">Password</label>
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => handle("password", e.target.value)}
                  required
                />
              </div>

              <button
                id="login-submit"
                type="submit"
                className="btn btn-primary btn-full btn-lg"
                disabled={loading}
                style={{ marginTop: "0.5rem", borderRadius: "var(--r-md)" }}
              >
                {loading ? <span className="spin" /> : null}
                {loading ? "Verifying..." : "Continue to Dashboard"}
              </button>
            </form>

            <div className="hr" style={{ margin: "2rem 0" }} />

            <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-2)" }}>
              New to CodeSphere?{" "}
              <Link to="/register" style={{ color: "var(--indigo-lt)", fontWeight: 700, textDecoration: "none" }}>
                Join for free
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
