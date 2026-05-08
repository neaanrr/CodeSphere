import React, { useState, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "";

const STATUS_META = {
  "Accepted":     { badge: "badge-ok",   icon: "✓" },
  "Wrong Answer": { badge: "badge-fail", icon: "✗" },
  "Runtime Error":{ badge: "badge-warn", icon: "!" },
};

export default function ResultsDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/api/results`);
      setResults(data);
    } catch {
      setErr("Couldn't load results. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const total    = results.length;
  const accepted = results.filter(r => r.status === "Accepted").length;
  const rate     = total > 0 ? Math.round((accepted / total) * 100) : 0;

  return (
    <div className="page">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Progress</p>
          <h1 style={{ fontSize: "1.75rem" }}>My Results</h1>
          <p style={{ color: "var(--text-2)", marginTop: "0.3rem", fontSize: "0.9rem" }}>
            Your complete submission history.
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={load}>↺ Refresh</button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
        {[
          { label: "Submissions", value: total,            icon: "📝" },
          { label: "Accepted",    value: accepted,         icon: "✅" },
          { label: "Rejected",    value: total - accepted, icon: "❌" },
          { label: "Success rate",value: `${rate}%`,       icon: "🎯" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: "1.25rem" }}>
            <div style={{ fontSize: "1.25rem", marginBottom: "0.4rem" }}>{s.icon}</div>
            <div style={{
              fontSize: "1.7rem", fontWeight: 800, letterSpacing: "-0.02em",
              color: i === 1 ? "var(--teal)" : i === 2 ? "var(--crimson)" : i === 3 ? "var(--indigo-lt)" : "var(--text-1)",
            }}>{s.value}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-2)", marginTop: "0.15rem" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="card" style={{ padding: "1.1rem 1.25rem", marginBottom: "1.75rem" }}>
          <div className="row g-2" style={{ justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.82rem" }}>
            <span style={{ color: "var(--text-2)" }}>Success rate</span>
            <span style={{
              fontWeight: 700,
              color: rate >= 70 ? "var(--teal)" : rate >= 40 ? "var(--amber)" : "var(--crimson)"
            }}>{rate}%</span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 100, height: 8 }}>
            <div style={{
              width: `${rate}%`, height: "100%", borderRadius: 100,
              background: rate >= 70 ? "var(--teal)" : rate >= 40 ? "var(--amber)" : "var(--crimson)",
              transition: "width 0.8s ease",
              boxShadow: rate >= 70 ? "0 0 10px rgba(15,191,140,0.4)" : "none",
            }} />
          </div>
        </div>
      )}

      {err && <div className="alert alert-error" style={{ marginBottom: "1.25rem" }}>⚠ {err}</div>}

      {/* List */}
      {loading && (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spin" style={{ width: 32, height: 32 }} />
        </div>
      )}

      {!loading && results.length === 0 && !err && (
        <div className="empty">
          <div className="empty-icon">🏁</div>
          <p>You haven't submitted anything yet.<br />
            <a href="/instant-test" style={{ color: "var(--indigo-lt)", fontWeight: 600 }}>
              Solve a challenge →
            </a>
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="stack g-2">
          {results.map(r => {
            const meta = STATUS_META[r.status];
            return (
              <div key={r.id} className="card" style={{ padding: "1.1rem 1.25rem" }}>
                <div
                  className="row g-2 wrap"
                  style={{ justifyContent: "space-between", cursor: "pointer" }}
                  onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                >
                  <div className="row g-2">
                    <span className={`badge ${meta?.badge || "badge-info"}`}>
                      {meta?.icon} {r.status}
                    </span>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.question_title}</span>
                      <span style={{ color: "var(--text-3)", fontSize: "0.78rem", marginLeft: "0.4rem" }}>· {r.language}</span>
                    </div>
                  </div>
                  <div className="row g-2">
                    <span style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
                      {new Date(r.created_at).toLocaleString()}
                    </span>
                    <span style={{ color: "var(--text-3)", fontSize: "0.8rem" }}>
                      {expanded === r.id ? "▲" : "▼"}
                    </span>
                  </div>
                </div>

                {expanded === r.id && (
                  <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--line)" }}>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.4rem" }}>
                      Your code
                    </p>
                    <pre className="output-block" style={{ marginBottom: "0.85rem" }}>{r.code}</pre>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.4rem" }}>
                      Output
                    </p>
                    <pre className="output-block">{r.output || "(no output)"}</pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
