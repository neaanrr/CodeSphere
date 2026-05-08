import React, { useState, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "";

const DEFAULTS = [
  { title: "Right Triangle of Numbers", description: "Print a right-angled triangle using numbers.\n\nFor n = 5 the output must be exactly:\n1\n1 2\n1 2 3\n1 2 3 4\n1 2 3 4 5\n\nHint: Use nested loops. Print space-separated numbers per row.", expected_pattern: "1\n1 2\n1 2 3\n1 2 3 4\n1 2 3 4 5", section: "instant" },
  { title: "Floyd's Triangle",           description: "Print Floyd's Triangle with 5 rows. Numbers increase continuously.\n\nExpected output:\n1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15", expected_pattern: "1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15", section: "instant" },
  { title: "Star Pyramid",               description: "Print a centred star pyramid with n = 5.\n\nExpected output:\n    *\n   ***\n  *****\n *******\n*********", expected_pattern: "    *\n   ***\n  *****\n *******\n*********", section: "instant" },
  { title: "Hollow Square",              description: "Print a 5×5 hollow square of stars.\n\nExpected output:\n*****\n*   *\n*   *\n*   *\n*****", expected_pattern: "*****\n*   *\n*   *\n*   *\n*****", section: "scheduled" },
  { title: "Number Diamond",             description: "Print a number diamond pattern.\n\nExpected output:\n  1\n 121\n12321\n 121\n  1", expected_pattern: "  1\n 121\n12321\n 121\n  1", section: "scheduled" },
];

export default function AdminPanel({ tab: initTab = "dashboard" }) {
  const [nowClock, setNowClock] = useState(new Date());

  // Update clock every second
  useEffect(() => {
    const t = setInterval(() => setNowClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const [tab, setTab]             = useState(initTab);
  const [questions, setQuestions] = useState([]);
  const [students,  setStudents]  = useState([]);
  const [allSubs,   setAllSubs]   = useState([]);
  const [form, setForm]           = useState({ title: "", description: "", expected_pattern: "", section: "instant", start_time: "", end_time: "" });
  const [formErr, setFormErr]     = useState("");
  const [formOk,  setFormOk]      = useState("");
  const [saving,  setSaving]      = useState(false);
  const [seeding, setSeeding]     = useState(false);
  const [expanded, setExpanded]   = useState(null);
  const [filterSection, setFilterSection] = useState("all");

  useEffect(() => { loadAll(); }, []);

  // keep the tab in sync when parent route changes prop
  useEffect(() => { setTab(initTab); }, [initTab]);

  const loadAll = async () => {
    try {
      const [qRes, sRes, subRes] = await Promise.all([
        axios.get(`${API}/api/questions`),
        axios.get(`${API}/api/admin/students`),
        axios.get(`${API}/api/admin/submissions`),
      ]);
      setQuestions(qRes.data);
      setStudents(sRes.data);
      setAllSubs(subRes.data);
    } catch {}
  };

  const handleForm = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const addQuestion = async (e) => {
    e.preventDefault();
    setFormErr(""); setFormOk("");
    if (!form.title.trim() || !form.description.trim() || !form.expected_pattern.trim()) {
      setFormErr("All three fields are required."); return;
    }
    setSaving(true);
    try {
      await axios.post(`${API}/api/questions`, form);
      setFormOk(`"${form.title}" added to ${form.section === "instant" ? "Instant Challenges" : "Scheduled Tests"}.`);
      setForm({ title: "", description: "", expected_pattern: "", section: "instant", start_time: "", end_time: "" });
      loadAll();
    } catch (e) {
      setFormErr(e?.response?.data?.error || "Failed to save question.");
    } finally { setSaving(false); }
  };

  const deleteQuestion = async (id) => {
    if (!window.confirm("Delete this question? Student submissions will be orphaned.")) return;
    try {
      await axios.delete(`${API}/api/questions/${id}`);
      loadAll();
    } catch {}
  };

  const toggleSection = async (q) => {
    const newSection = q.section === "instant" ? "scheduled" : "instant";
    try {
      await axios.put(`${API}/api/questions/${q.id}`, { section: newSection });
      loadAll();
    } catch {}
  };

  const seed = async () => {
    setSeeding(true);
    for (const q of DEFAULTS) {
      try { await axios.post(`${API}/api/questions`, q); } catch {}
    }
    await loadAll();
    setSeeding(false);
    setFormOk("Sample questions loaded (3 instant + 2 scheduled).");
  };

  const statColor = (s) =>
    s === "Accepted" ? "badge-ok" : s === "Wrong Answer" ? "badge-fail" : "badge-warn";

  const sectionBadge = (sec) =>
    sec === "scheduled"
      ? <span className="badge badge-purple" style={{ fontSize: "0.6rem" }}>📅 Scheduled</span>
      : <span className="badge badge-ok" style={{ fontSize: "0.6rem" }}>⚡ Instant</span>;

  const accepted = allSubs.filter(s => s.status === "Accepted").length;
  const instantQs   = questions.filter(q => q.section !== "scheduled").length;
  const scheduledQs = questions.filter(q => q.section === "scheduled").length;

  const filteredQuestions = filterSection === "all"
    ? questions
    : questions.filter(q => (q.section || "instant") === filterSection);

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2.5rem", flexWrap: "wrap", gap: "1.5rem" }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Administrative Control</p>
          <h1 style={{ fontSize: "2rem", fontWeight: 900 }}>Admin Panel</h1>
          <p style={{ color: "var(--text-2)", marginTop: "0.3rem", fontSize: "0.9rem" }}>
            Manage questions, view student activity, and monitor submissions.
          </p>
        </div>
        <div className="card glass shimmer" style={{ padding: "0.85rem 1.5rem", display: "flex", alignItems: "center", gap: "1.25rem", borderRadius: "var(--r-lg)" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.68rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>Current System Time</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--indigo-lt)", fontFamily: "JetBrains Mono" }}>
              {nowClock.toLocaleTimeString([], { hour12: false })}
            </div>
          </div>
          <div style={{ width: 1, height: 35, background: "var(--line)" }} />
          <div style={{ fontSize: "1.5rem", animation: "rotating 10s linear infinite" }}>⚙️</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: "dashboard",   label: "Dashboard" },
          { id: "questions",   label: `Questions (${questions.length})` },
          { id: "submissions", label: `Submissions (${allSubs.length})` },
        ].map(t => (
          <button
            key={t.id}
            className={`tab${tab === t.id ? " active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Dashboard ─────────────────────────────── */}
      {tab === "dashboard" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: "1rem", marginBottom: "2.5rem" }}>
            {[
              { label: "Questions",     value: questions.length, badge: "badge-info",   icon: "📝" },
              { label: "Instant",       value: instantQs,        badge: "badge-ok",     icon: "⚡" },
              { label: "Scheduled",     value: scheduledQs,      badge: "badge-purple", icon: "📅" },
              { label: "Students",      value: students.length,  badge: "badge-ok",     icon: "👥" },
              { label: "Submissions",   value: allSubs.length,   badge: "badge-purple", icon: "📤" },
              { label: "Accepted",      value: accepted,         badge: "badge-ok",     icon: "✅" },
            ].map((s, i) => (
              <div key={i} className="card" style={{ padding: "1.4rem" }}>
                <div style={{ fontSize: "1.4rem", marginBottom: "0.5rem" }}>{s.icon}</div>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, marginBottom: "0.2rem", letterSpacing: "-0.02em" }}>{s.value}</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-2)" }}>{s.label}</div>
              </div>
            ))}
          </div>

          <p className="eyebrow" style={{ marginBottom: "1rem" }}>Recent students</p>
          {students.length === 0
            ? <div className="empty"><p>No students registered yet.</p></div>
            : (
              <div className="stack g-2">
                {students.slice(0, 8).map(s => (
                  <div key={s.id} className="card" style={{ padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.85rem" }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: "rgba(90,103,242,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 700, fontSize: "0.85rem", flexShrink: 0,
                    }}>
                      {s.name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{s.name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>{s.email}</div>
                    </div>
                    <div style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--text-3)" }}>
                      {new Date(s.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      {/* ── Questions ───────────────────────────────── */}
      {tab === "questions" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "1.5rem", alignItems: "start" }}>

          {/* List */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div className="row g-1">
                <p className="eyebrow" style={{ marginRight: "0.75rem" }}>Question bank</p>
                {/* Section filter */}
                {["all", "instant", "scheduled"].map(f => (
                  <button
                    key={f}
                    className="btn btn-sm"
                    onClick={() => setFilterSection(f)}
                    style={{
                      background: filterSection === f ? "rgba(90,103,242,0.15)" : "var(--surface)",
                      color: filterSection === f ? "var(--indigo-lt)" : "var(--text-2)",
                      border: `1px solid ${filterSection === f ? "rgba(90,103,242,0.3)" : "var(--line)"}`,
                      fontWeight: filterSection === f ? 700 : 500,
                      fontSize: "0.72rem",
                      textTransform: "capitalize",
                    }}
                  >
                    {f === "all" ? "All" : f === "instant" ? "⚡ Instant" : "📅 Scheduled"}
                  </button>
                ))}
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={seed}
                disabled={seeding}
              >
                {seeding ? <span className="spin" /> : "🌱"}
                {seeding ? "Loading…" : "Load samples"}
              </button>
            </div>
            {filteredQuestions.length === 0
              ? <div className="empty"><div className="empty-icon">📭</div><p>No questions in this section. Add one using the form →</p></div>
              : (
                <div className="stack g-2">
                  {filteredQuestions.map(q => (
                    <div key={q.id} className="card" style={{ padding: "1.25rem" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                            <span className="badge badge-info">#{q.id}</span>
                            {sectionBadge(q.section)}
                            <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{q.title}</span>
                          </div>
                          <p style={{ color: "var(--text-2)", fontSize: "0.82rem", lineHeight: 1.7, whiteSpace: "pre-line" }}>
                            {q.description}
                          </p>
                          {q.section === "scheduled" && (q.start_time || q.end_time) && (
                            <div style={{ marginTop: "0.75rem", display: "flex", gap: "1rem", fontSize: "0.75rem", color: "var(--text-3)", flexWrap: "wrap" }}>
                              {q.start_time && <span>🟢 Starts: {new Date(q.start_time).toLocaleString([], { hour12: false })}</span>}
                              {q.end_time && <span>🔴 Ends: {new Date(q.end_time).toLocaleString([], { hour12: false })}</span>}
                            </div>
                          )}
                        </div>
                        <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => toggleSection(q)}
                            title={`Move to ${q.section === "instant" ? "Scheduled" : "Instant"}`}
                            style={{ fontSize: "0.72rem" }}
                          >
                            {q.section === "instant" ? "→ 📅" : "→ ⚡"}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteQuestion(q.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="hr" />
                      <p style={{ fontSize: "0.72rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.4rem" }}>
                        Expected output
                      </p>
                      <pre className="output-block" style={{ fontSize: "0.78rem", minHeight: "auto" }}>
                        {q.expected_pattern}
                      </pre>
                    </div>
                  ))}
                </div>
              )
            }
          </div>

          {/* Add form */}
          <div className="card glass shimmer" style={{ padding: "1.75rem", position: "sticky", top: 80, border: "1px solid rgba(255,255,255,0.08)" }}>
            <h3 style={{ fontWeight: 800, marginBottom: "1.5rem", fontSize: "1.2rem" }}>Add New Question</h3>

            {formErr && <div className="alert alert-error"  style={{ marginBottom: "1.25rem" }}>{formErr}</div>}
            {formOk  && <div className="alert alert-success" style={{ marginBottom: "1.25rem" }}>{formOk}</div>}

            <form onSubmit={addQuestion} className="stack g-3">
              {/* Section selector */}
              <div className="field">
                <label className="label">Placement</label>
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "1fr 1fr", 
                  gap: "0.5rem",
                  background: "var(--bg-sunken)",
                  padding: "0.25rem",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--line)"
                }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleForm("section", "instant")}
                    style={{
                      background: form.section === "instant" ? "var(--teal)" : "transparent",
                      color: form.section === "instant" ? "#042215" : "var(--text-2)",
                      boxShadow: form.section === "instant" ? "var(--shadow-sm)" : "none",
                      fontWeight: 700,
                    }}
                  >
                    ⚡ Instant
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleForm("section", "scheduled")}
                    style={{
                      background: form.section === "scheduled" ? "#a78bfa" : "transparent",
                      color: form.section === "scheduled" ? "#0c0f1d" : "var(--text-2)",
                      boxShadow: form.section === "scheduled" ? "var(--shadow-sm)" : "none",
                      fontWeight: 700,
                    }}
                  >
                    📅 Scheduled
                  </button>
                </div>
              </div>

              <div className="field">
                <label className="label">Problem Title</label>
                <input
                  className="input"
                  placeholder="e.g. Diamond Pattern (n=5)"
                  value={form.title}
                  onChange={e => handleForm("title", e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label">Description</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: 110 }}
                  placeholder="Explain the pattern clearly. Include hints and examples."
                  value={form.description}
                  onChange={e => handleForm("description", e.target.value)}
                />
              </div>
              <div className="field">
                <label className="label">Expected Output (exact)</label>
                <textarea
                  className="code-input"
                  style={{ minHeight: 130 }}
                  placeholder={"Paste the exact expected output.\nEvery character must match.\n\nExample:\n1\n2 3\n4 5 6"}
                  value={form.expected_pattern}
                  onChange={e => handleForm("expected_pattern", e.target.value)}
                />
                <span style={{ fontSize: "0.73rem", color: "var(--text-3)", marginTop: "0.3rem" }}>
                  Student output is compared to this after trimming leading/trailing whitespace.
                </span>
              </div>
              {form.section === "scheduled" && (
                <div className="stack g-3" style={{
                  background: "rgba(139,92,246,0.05)",
                  padding: "1.5rem",
                  borderRadius: "var(--r-lg)",
                  border: "1px solid rgba(139,92,246,0.15)",
                }}>
                  <div className="field">
                    <div className="row" style={{ justifyContent: "space-between", marginBottom: "0.2rem" }}>
                      <label className="label" style={{ color: "#a78bfa" }}>📅 Start Time</label>
                      <button 
                        type="button" 
                        className="btn btn-sm btn-ghost" 
                        style={{ fontSize: "0.65rem", padding: "0.2rem 0.5rem" }}
                        onClick={() => {
                          const d = new Date();
                          const pad = (n) => n.toString().padStart(2, '0');
                          const localISO = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                          handleForm("start_time", localISO);
                        }}
                      >
                        Set to Now
                      </button>
                    </div>
                    <input
                      type="datetime-local"
                      className="input"
                      style={{ fontSize: "0.9rem", height: "45px", background: "var(--bg-sunken)", borderColor: "rgba(139,92,246,0.3)" }}
                      value={form.start_time}
                      onChange={e => handleForm("start_time", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <div className="row" style={{ justifyContent: "space-between", marginBottom: "0.2rem" }}>
                      <label className="label" style={{ color: "var(--crimson)" }}>⌛ End Time</label>
                      <div className="row g-1">
                        <button 
                          type="button" 
                          className="btn btn-sm btn-ghost" 
                          style={{ fontSize: "0.65rem", padding: "0.2rem 0.4rem" }}
                          onClick={() => {
                            if (!form.start_time) return;
                            const d = new Date(form.start_time);
                            d.setHours(d.getHours() + 1);
                            const pad = (n) => n.toString().padStart(2, '0');
                            const localISO = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                            handleForm("end_time", localISO);
                          }}
                        >
                          +1 Hr
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-sm btn-ghost" 
                          style={{ fontSize: "0.65rem", padding: "0.2rem 0.4rem" }}
                          onClick={() => {
                            if (!form.start_time) return;
                            const d = new Date(form.start_time);
                            d.setDate(d.getDate() + 1);
                            const pad = (n) => n.toString().padStart(2, '0');
                            const localISO = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                            handleForm("end_time", localISO);
                          }}
                        >
                          +1 Day
                        </button>
                      </div>
                    </div>
                    <input
                      type="datetime-local"
                      className="input"
                      style={{ fontSize: "0.9rem", height: "45px", background: "var(--bg-sunken)", borderColor: "rgba(232,74,95,0.3)" }}
                      value={form.end_time}
                      onChange={e => handleForm("end_time", e.target.value)}
                    />
                  </div>

                  {form.start_time && form.end_time && (
                    <div style={{ fontSize: "0.75rem", color: "var(--text-3)", textAlign: "center", borderTop: "1px solid var(--line)", paddingTop: "0.75rem" }}>
                      ⏱ Duration: {Math.round((new Date(form.end_time) - new Date(form.start_time)) / 60000)} minutes
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setForm({ title: "", description: "", expected_pattern: "", section: "instant", start_time: "", end_time: "" })}
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? <span className="spin" /> : null}
                  {saving ? "Saving…" : "Save Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Submissions ─────────────────────────────── */}
      {tab === "submissions" && (
        <div>
          <p className="eyebrow" style={{ marginBottom: "1rem" }}>All student submissions</p>
          {allSubs.length === 0
            ? <div className="empty"><div className="empty-icon">📭</div><p>No submissions yet.</p></div>
            : (
              <div className="stack g-2">
                {allSubs.map(s => (
                  <div key={s.id} className="card" style={{ padding: "1.1rem 1.25rem" }}>
                    <div
                      className="row g-2 wrap"
                      style={{ justifyContent: "space-between", cursor: "pointer" }}
                      onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                    >
                      <div className="row g-2">
                        <span className={`badge ${statColor(s.status)}`}>
                          {s.status === "Accepted" ? "✓" : s.status === "Wrong Answer" ? "✗" : "!"} {s.status}
                        </span>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{s.user_name}</span>
                          <span style={{ color: "var(--text-3)", fontSize: "0.78rem" }}> — {s.question_title}</span>
                        </div>
                        {s.question_section && (
                          <span className={s.question_section === "scheduled" ? "badge badge-purple" : "badge badge-ok"} style={{ fontSize: "0.58rem" }}>
                            {s.question_section === "scheduled" ? "📅" : "⚡"}
                          </span>
                        )}
                      </div>
                      <div className="row g-2">
                        <span className="badge badge-purple">{s.language}</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
                          {new Date(s.created_at).toLocaleString()}
                        </span>
                        <span style={{ color: "var(--text-3)", fontSize: "0.8rem" }}>{expanded === s.id ? "▲" : "▼"}</span>
                      </div>
                    </div>
                    {expanded === s.id && (
                      <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--line)" }}>
                        <p style={{ fontSize: "0.72rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.4rem" }}>Code</p>
                        <pre className="output-block" style={{ marginBottom: "0.85rem" }}>{s.code}</pre>
                        <p style={{ fontSize: "0.72rem", color: "var(--text-3)", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.4rem" }}>Output</p>
                        <pre className="output-block">{s.output || "(no output)"}</pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}
    </div>
  );
}
