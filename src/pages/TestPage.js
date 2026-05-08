import React from "react";
import { useNavigate } from "react-router-dom";

export default function TestPage() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div style={{ marginBottom: "3rem" }}>
        <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Practice</p>
        <h1>Choose a mode</h1>
        <p style={{ color: "var(--text-2)", marginTop: "0.4rem" }}>
          Pick how you want to practise today.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", maxWidth: 820 }}>
        <div
          className="card card-interactive"
          onClick={() => navigate("/instant-test")}
          style={{ padding: "2rem", cursor: "pointer", border: "1px solid rgba(15,191,140,0.15)" }}
        >
          <div style={{
            width: 52, height: 52, borderRadius: "var(--r-md)",
            background: "rgba(15,191,140,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.6rem", marginBottom: "1.25rem"
          }}>⚡</div>
          <h3 style={{ color: "var(--teal)", marginBottom: "0.5rem" }}>Instant Challenge</h3>
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
            Choose any pattern problem from the question bank, write your solution in JavaScript or Python, and get graded on the spot.
          </p>
          <div className="row g-1 wrap" style={{ marginBottom: "1.5rem" }}>
            {["Floyd's Triangle", "Star Pyramid", "Hollow Square"].map(t => (
              <span key={t} className="badge badge-ok" style={{ fontSize: "0.65rem" }}>{t}</span>
            ))}
          </div>
          <button className="btn btn-teal btn-sm">Start →</button>
        </div>

        <div
          className="card card-interactive"
          onClick={() => navigate("/scheduled-test")}
          style={{ padding: "2rem", cursor: "pointer" }}
        >
          <div style={{
            width: 52, height: 52, borderRadius: "var(--r-md)",
            background: "rgba(90,103,242,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.6rem", marginBottom: "1.25rem"
          }}>📅</div>
          <h3 style={{ color: "var(--indigo-lt)", marginBottom: "0.5rem" }}>Scheduled Assessment</h3>
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
            Timed exams set by your instructor. These are announced in advance and scored for evaluation.
          </p>
          <div className="row g-1 wrap" style={{ marginBottom: "1.5rem" }}>
            {["Timed", "Admin-set", "Graded"].map(t => (
              <span key={t} className="badge badge-info" style={{ fontSize: "0.65rem" }}>{t}</span>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm">Check →</button>
        </div>
      </div>

      <p style={{ color: "var(--text-3)", fontSize: "0.82rem", marginTop: "2.5rem" }}>
        💡 New here? Start with Instant Challenges to build your pattern intuition.
      </p>
    </div>
  );
}
