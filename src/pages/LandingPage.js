import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const challenges = [
  { icon: "🔺", name: "Floyd's Triangle",   diff: "Easy",   color: "var(--teal)" },
  { icon: "🔷", name: "Pascal's Triangle",  diff: "Medium", color: "var(--indigo-lt)" },
  { icon: "⭐", name: "Star Pyramid",        diff: "Easy",   color: "var(--teal)" },
  { icon: "💎", name: "Diamond Pattern",     diff: "Medium", color: "var(--indigo-lt)" },
  { icon: "⬜", name: "Hollow Square",       diff: "Hard",   color: "var(--amber)" },
  { icon: "🔢", name: "Number Pyramid",      diff: "Easy",   color: "var(--teal)" },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="page" style={{ paddingBottom: "6rem" }}>
      
      {/* Premium Hero Section */}
      <section style={{ 
        position: "relative",
        padding: "4rem 2rem",
        borderRadius: "var(--r-xl)",
        background: "linear-gradient(135deg, rgba(90,103,242,0.1) 0%, rgba(15,191,140,0.05) 100%)",
        border: "1px solid var(--line)",
        marginBottom: "4rem",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center"
      }}>
        {/* Decorative background glow */}
        <div style={{
          position: "absolute",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          height: "150%",
          background: "radial-gradient(circle at center, rgba(90,103,242,0.15) 0%, transparent 70%)",
          zIndex: 0,
          pointerEvents: "none"
        }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <p className="eyebrow" style={{ marginBottom: "1rem", justifyContent: "center" }}>
            The Ultimate Arena for Patterns
          </p>
          <h1 className="display" style={{ marginBottom: "1.25rem", color: "var(--text-1)" }}>
            Hey {firstName} <span style={{ animation: "wave 2s infinite" }}>👋</span>
          </h1>
          <p style={{ 
            color: "var(--text-2)", 
            maxWidth: 600, 
            fontSize: "1.1rem", 
            lineHeight: 1.7,
            margin: "0 auto 2.5rem"
          }}>
            Master the art of logic through patterns. Challenge yourself with complex structures and build your algorithm intuition in JavaScript, Python, or Java.
          </p>
          
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button 
              className="btn btn-primary btn-lg" 
              onClick={() => navigate("/test")}
              style={{ boxShadow: "var(--shadow-lg), var(--glow-indigo)" }}
            >
              🚀 Start Practicing
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate("/scheduled-test")}>
              📅 View Schedule
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid Actions */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
        gap: "1.5rem", 
        marginBottom: "4.5rem" 
      }}>
        
        {/* Practice Card */}
        <div
          className="card card-interactive"
          onClick={() => navigate("/test")}
          style={{ padding: "2.25rem", cursor: "pointer", border: "1px solid rgba(15,191,140,0.2)" }}
        >
          <div style={{
            width: 56, height: 56, borderRadius: "var(--r-md)",
            background: "rgba(15,191,140,0.1)", display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: "1.75rem", marginBottom: "1.5rem"
          }}>⚡</div>
          <h2 style={{ marginBottom: "0.75rem", color: "var(--teal)" }}>Test Arena</h2>
          <p style={{ color: "var(--text-2)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
            Real-time coding environment with instant feedback. Solve patterns from simple triangles to complex diamonds.
          </p>
          <div style={{ color: "var(--teal)", fontWeight: 700, fontSize: "0.9rem" }}>
            Explore Challenges →
          </div>
        </div>

        {/* Results Card */}
        <div
          className="card card-interactive"
          onClick={() => navigate("/results")}
          style={{ padding: "2.25rem", cursor: "pointer", border: "1px solid rgba(90,103,242,0.2)" }}
        >
          <div style={{
            width: 56, height: 56, borderRadius: "var(--r-md)",
            background: "rgba(90,103,242,0.1)", display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: "1.75rem", marginBottom: "1.5rem"
          }}>📊</div>
          <h2 style={{ marginBottom: "0.75rem", color: "var(--indigo-lt)" }}>Submission History</h2>
          <p style={{ color: "var(--text-2)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
            Track your progress, review your past code, and monitor your success rate across all languages.
          </p>
          <div style={{ color: "var(--indigo-lt)", fontWeight: 700, fontSize: "0.9rem" }}>
            Check Progress →
          </div>
        </div>

      </div>

      {/* Questions Showcase */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>Curated Question Bank</p>
            <h2 style={{ fontSize: "1.5rem" }}>Popular Challenges</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate("/instant-test")}>
            Browse Full Library
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem" }}>
          {challenges.map((c, i) => (
            <div
              key={i}
              className="card card-interactive"
              onClick={() => navigate("/instant-test")}
              style={{ 
                padding: "1.5rem", 
                cursor: "pointer", 
                textAlign: "center",
                background: "var(--bg-raised)",
                transition: "transform 0.3s var(--ease), box-shadow 0.3s var(--ease)"
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: "0.75rem", display: "inline-block", transition: "transform 0.3s" }}>
                {c.icon}
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "0.5rem", color: "var(--text-1)" }}>
                {c.name}
              </div>
              <span
                className={c.diff === "Easy" ? "badge badge-ok" : c.diff === "Medium" ? "badge badge-info" : "badge badge-warn"}
                style={{ fontSize: "0.65rem", padding: "0.15rem 0.6rem" }}
              >
                {c.diff}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          20%, 60% { transform: rotate(-10deg); }
          40%, 80% { transform: rotate(10deg); }
        }
      `}</style>
    </div>
  );
}
