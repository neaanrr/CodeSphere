import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "";

const LANG_META = {
  javascript: { label: "JavaScript", color: "#f0db4f", bg: "rgba(240,219,79,0.12)" },
  python:     { label: "Python",     color: "#4b9cd3", bg: "rgba(75,156,211,0.12)" },
  java:       { label: "Java",       color: "#f89820", bg: "rgba(248,152,32,0.12)" },
};

const STARTERS = {
  javascript: `// JavaScript — use console.log() to print output\n`,
  python: `# Python — use print() to produce output\n`,
  java: `// Java — write your logic inside main()\n// (The class wrapper is added automatically)\n`,
};

const STATUS_META = {
  "Accepted":          { cls: "status-ok",   badge: "badge-ok",   icon: "✓", msg: "Your output matches the expected pattern!" },
  "Wrong Answer":      { cls: "status-fail", badge: "badge-fail", icon: "✗", msg: "Output doesn't match. Check spacing, newlines, and logic." },
  "Runtime Error":     { cls: "status-warn", badge: "badge-warn", icon: "!", msg: "Your code threw a runtime error. Check the output." },
  "Compilation Error": { cls: "status-fail", badge: "badge-fail", icon: "⚙", msg: "Compilation failed. Check the error output below." },
};

export default function ScheduledTest() {
  const navigate = useNavigate();
  const [questions, setQuestions]     = useState([]);
  const [selected, setSelected]       = useState(null);
  const [lang, setLang]               = useState("javascript");
  const [code, setCode]               = useState(STARTERS.javascript);
  const [output, setOutput]           = useState("");
  const [status, setStatus]           = useState(null);
  const [execTime, setExecTime]       = useState(null);
  const [running, setRunning]         = useState(false);
  const [showExpected, setShowExpected] = useState(false);
  const [fetchErr, setFetchErr]       = useState("");
  const [loading, setLoading]         = useState(true);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/api/questions?section=scheduled`);
      const now = new Date();
      // Filter: Only show tests that are active (within the window)
      // If no window is set, it's always visible.
      const activeOnly = data.filter(q => {
        const start = q.start_time ? new Date(q.start_time) : null;
        const end = q.end_time ? new Date(q.end_time) : null;
        if (!start && !end) return true;
        if (start && now < start) return false;
        if (end && now > end) return false;
        return true;
      });
      setQuestions(activeOnly);
      if (activeOnly.length) setSelected(activeOnly[0]);
    } catch {
      setFetchErr("Cannot reach the backend. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const switchLang = (l) => {
    setLang(l);
    setCode(STARTERS[l] || "");
    setOutput(""); setStatus(null); setExecTime(null); setShowExpected(false);
  };

  const pickQuestion = (q) => {
    setSelected(q);
    setIsStarted(false); // Reset start state when switching questions
    setOutput(""); setStatus(null); setExecTime(null); setShowExpected(false);
  };

  const run = async () => {
    if (!selected) return;
    setRunning(true); setOutput(""); setStatus(null); setExecTime(null); setShowExpected(false);
    try {
      const { data } = await axios.post(`${API}/api/submit`, {
        questionId: selected.id, language: lang, code,
      });
      setOutput(data.output || "");
      setStatus(data.status);
      setExecTime(data.execTime ?? null);
    } catch (e) {
      setOutput(e?.response?.data?.error || "Server error");
      setStatus("Runtime Error");
    } finally {
      setRunning(false);
    }
  };

  const tabKey = (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const s = e.target.selectionStart, en = e.target.selectionEnd;
    const v = e.target.value;
    e.target.value = v.substring(0, s) + "  " + v.substring(en);
    e.target.selectionStart = e.target.selectionEnd = s + 2;
    setCode(e.target.value);
  };

  const meta = status ? STATUS_META[status] : null;

  // ── Empty state: no scheduled tests ──────────────────────
  if (!loading && questions.length === 0 && !fetchErr) {
    return (
      <div className="page" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <div style={{ fontSize: "5rem", marginBottom: "1.5rem", animation: "float 4s ease-in-out infinite" }}>📅</div>
        <h1 style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "1rem" }}>Scheduled Assessments</h1>
        <p style={{ color: "var(--text-2)", lineHeight: 1.8, fontSize: "1rem", marginBottom: "2rem", maxWidth: 500, margin: "0 auto 2rem" }}>
          No scheduled tests are open right now. Your instructor will post a test when it's time.
          Check back soon or practice with Instant Challenges in the meantime!
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-teal" onClick={() => navigate("/instant-test")}>
            ⚡ Try Instant Challenges
          </button>
          <button className="btn btn-ghost" onClick={() => navigate("/results")}>
            📊 View My Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ marginBottom: "2rem" }}>
        <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Assessment Center</p>
        <h1 style={{ fontSize: "1.75rem" }}>Scheduled Tests</h1>
        <p style={{ color: "var(--text-2)", marginTop: "0.3rem", fontSize: "0.9rem" }}>
          Access your timed examinations. Content is hidden until you click "Start Test".
        </p>
      </div>

      {fetchErr && (
        <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>⚠ {fetchErr}</div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spin" style={{ width: 32, height: 32 }} />
        </div>
      )}

      {questions.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "1.5rem", alignItems: "start" }}>

          {/* Question list (Names only) */}
          <div className="stack g-2">
            <p className="eyebrow" style={{ marginBottom: "0.25rem" }}>Available Tests</p>
            {questions.map(q => {
              const now = new Date();
              const start = q.start_time ? new Date(q.start_time) : null;
              const end = q.end_time ? new Date(q.end_time) : null;
              const isLocked = start && now < start;
              const isExpired = end && now > end;

              return (
                <div
                  key={q.id}
                  className={`q-item${selected?.id === q.id ? " selected" : ""}${isLocked || isExpired ? " disabled" : ""}`}
                  onClick={() => !isLocked && pickQuestion(q)}
                  style={{ opacity: isLocked || isExpired ? 0.6 : 1, cursor: isLocked ? "not-allowed" : "pointer" }}
                >
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", color: selected?.id === q.id ? "var(--indigo-lt)" : "var(--text-1)" }}>
                    {q.title}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.5rem" }}>
                    {isLocked && <span className="badge badge-warn" style={{ fontSize: "0.58rem" }}>🔒 Opens {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>}
                    {isExpired && <span className="badge badge-fail" style={{ fontSize: "0.58rem" }}>⌛ Closed</span>}
                    {!isLocked && !isExpired && <span className="badge badge-ok" style={{ fontSize: "0.58rem" }}>🔓 Active</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Panel */}
          <div className="stack g-3">
            {!isStarted ? (
              <div className="card glass shimmer" style={{ padding: "3rem 2rem", textAlign: "center", border: "1px solid var(--line)" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>📝</div>
                <h2 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>{selected?.title}</h2>
                <p style={{ color: "var(--text-2)", maxWidth: 500, margin: "0 auto 2rem", lineHeight: 1.8 }}>
                  This is a scheduled assessment. Once you click "Start Test", the question description and code editor will be revealed. 
                  Ensure you have a stable connection.
                </p>
                
                {(() => {
                  const now = new Date();
                  const start = selected?.start_time ? new Date(selected.start_time) : null;
                  const end = selected?.end_time ? new Date(selected.end_time) : null;
                  const isLocked = start && now < start;
                  const isExpired = end && now > end;

                  if (isLocked) return <div className="badge badge-warn" style={{ padding: "0.5rem 1rem" }}>Locked until {start.toLocaleString()}</div>;
                  if (isExpired) return <div className="badge badge-fail" style={{ padding: "0.5rem 1rem" }}>Test Session Expired</div>;
                  
                  return (
                    <button 
                      className="btn btn-primary btn-lg" 
                      onClick={() => setIsStarted(true)}
                      style={{ padding: "1rem 2.5rem", fontSize: "1.1rem", boxShadow: "var(--shadow-lg), var(--glow-indigo)" }}
                    >
                      🚀 Start Test Now
                    </button>
                  );
                })()}
              </div>
            ) : (
              // The actual test arena (visible only after 'Start' is clicked)
              <div className="stack g-3" style={{ animation: "fadeIn 0.4s var(--ease)" }}>
                
                {/* Problem statement */}
                <div className="card" style={{ padding: "1.5rem", borderColor: "rgba(90,103,242,0.3)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                    <h2 style={{ fontSize: "1.2rem", fontWeight: 800 }}>{selected.title}</h2>
                    <button className="btn btn-ghost btn-sm" onClick={() => setIsStarted(false)}>✕ Close Test</button>
                  </div>
                  <p style={{ color: "var(--text-2)", fontSize: "0.95rem", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {selected.description}
                  </p>
                  <div className="hr" />
                  <div className="row g-2">
                    <span style={{ fontSize: "0.8rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase" }}>Target Pattern:</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowExpected(!showExpected)}>
                      {showExpected ? "Hide Pattern" : "Show Pattern"}
                    </button>
                  </div>
                  {showExpected && (
                    <pre className="output-block" style={{ marginTop: "1rem", borderStyle: "dashed", borderColor: "var(--indigo-lt)" }}>
                      {selected.expected_pattern}
                    </pre>
                  )}
                </div>

                {/* Code editor */}
                <div className="card" style={{ padding: "1.5rem" }}>
                  <div className="row g-2" style={{ marginBottom: "1rem", justifyContent: "space-between" }}>
                    <p className="eyebrow">Implementation</p>
                    <div className="row g-1">
                      {Object.entries(LANG_META).map(([key, lm]) => (
                        <button
                          key={key}
                          onClick={() => switchLang(key)}
                          className="btn btn-sm"
                          style={{
                            background: lang === key ? lm.bg : "transparent",
                            color:      lang === key ? lm.color : "var(--text-3)",
                            border:     `1px solid ${lang === key ? lm.color + "44" : "transparent"}`,
                            fontWeight: lang === key ? 700 : 500,
                          }}
                        >
                          {lm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    id="code-editor-scheduled"
                    className="code-input"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    onKeyDown={tabKey}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    style={{ minHeight: "350px", background: "var(--bg-sunken)" }}
                  />

                  <div className="row g-2 wrap" style={{ marginTop: "1.25rem" }}>
                    <button
                      id="run-btn-scheduled"
                      className="btn btn-primary"
                      onClick={run}
                      disabled={running || (selected.end_time && new Date() > new Date(selected.end_time))}
                      style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}
                    >
                      {running ? <span className="spin" /> : "▶ Submit Solution"}
                    </button>
                    {meta && (
                      <span className={`badge ${meta.badge}`} style={{ marginLeft: "auto", padding: "0.4rem 0.8rem" }}>
                        {meta.icon} {status}
                      </span>
                    )}
                  </div>
                </div>

                {/* Output */}
                <div className="card" style={{ padding: "1.5rem" }}>
                  <p className="eyebrow" style={{ marginBottom: "1rem" }}>Console Output</p>
                  {meta && (
                    <div className={meta.cls} style={{ marginBottom: "1rem" }}>
                      {meta.msg}
                    </div>
                  )}
                  <pre className="output-block" style={{ minHeight: "100px" }}>
                    {running ? "Executing..." : output || "Waiting for execution..."}
                  </pre>
                </div>

              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
