import React, { useState, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "";

const LANG_META = {
  javascript: { label: "JavaScript", color: "#f0db4f", bg: "rgba(240,219,79,0.12)", ext: "js" },
  python:     { label: "Python",     color: "#4b9cd3", bg: "rgba(75,156,211,0.12)", ext: "py" },
  java:       { label: "Java",       color: "#f89820", bg: "rgba(248,152,32,0.12)",  ext: "java" },
  cpp:        { label: "C++",        color: "#00599c", bg: "rgba(0,89,156,0.12)",    ext: "cpp" },
  c:          { label: "C",          color: "#a8b9cc", bg: "rgba(168,185,204,0.12)", ext: "c" },
};

const STARTERS = {
  javascript: `// JavaScript — use console.log() to print output
for (let i = 1; i <= 5; i++) {
  let row = "";
  for (let j = 1; j <= i; j++) row += j + " ";
  console.log(row.trim());
}
`,
  python: `# Python — use print() to produce output
for i in range(1, 6):
    print(" ".join(str(j) for j in range(1, i+1)))
`,
  java: `// Java — write your logic inside main()
// (The class wrapper is added automatically)
for (int i = 1; i <= 5; i++) {
    StringBuilder row = new StringBuilder();
    for (int j = 1; j <= i; j++) {
        if (j > 1) row.append(" ");
        row.append(j);
    }
    System.out.println(row);
}
`,
  cpp: `// C++ — use cout to print output
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        for (int j = 1; j <= i; j++) {
            if (j > 1) cout << " ";
            cout << j;
        }
        cout << endl;
    }
    return 0;
}
`,
  c: `// C — use printf to print output
#include <stdio.h>

int main() {
    for (int i = 1; i <= 5; i++) {
        for (int j = 1; j <= i; j++) {
            if (j > 1) printf(" ");
            printf("%d", j);
        }
        printf("\\n");
    }
    return 0;
}
`,
};

const STATUS_META = {
  "Accepted":          { cls: "status-ok",   badge: "badge-ok",      icon: "✓", msg: "Your output matches the expected pattern!" },
  "Wrong Answer":      { cls: "status-fail", badge: "badge-fail",    icon: "✗", msg: "Output doesn't match. Check spacing, newlines, and logic." },
  "Runtime Error":     { cls: "status-warn", badge: "badge-warn",    icon: "!", msg: "Your code threw a runtime error. Check the output." },
  "Compilation Error": { cls: "status-fail", badge: "badge-fail",    icon: "⚙", msg: "Compilation failed. Check the error output below." },
};

export default function InstantTest() {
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

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const { data } = await axios.get(`${API}/api/questions?section=instant`);
      setQuestions(data);
      if (data.length) setSelected(data[0]);
    } catch {
      setFetchErr("Cannot reach the backend. Make sure the server is running.");
    }
  };

  const switchLang = (l) => {
    setLang(l);
    setCode(STARTERS[l] || "");
    setOutput(""); setStatus(null); setExecTime(null); setShowExpected(false);
  };

  const pickQuestion = (q) => {
    setSelected(q);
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

  return (
    <div className="page">
      <div style={{ marginBottom: "1.75rem" }}>
        <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Instant Challenge</p>
        <h1 style={{ fontSize: "1.75rem" }}>Pattern Coding Arena</h1>
        <p style={{ color: "var(--text-2)", marginTop: "0.3rem", fontSize: "0.9rem" }}>
          Pick a question, write your code in any language, and submit. Graded instantly.
        </p>
      </div>

      {fetchErr && (
        <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>⚠ {fetchErr}</div>
      )}

      {questions.length === 0 && !fetchErr && (
        <div className="empty">
          <div className="empty-icon">📭</div>
          <p>No questions available yet. Ask your admin to add some.</p>
        </div>
      )}

      {questions.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.25rem", alignItems: "start" }}>

          {/* Question list */}
          <div className="stack g-1">
            <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Questions</p>
            {questions.map(q => (
              <div
                key={q.id}
                className={`q-item${selected?.id === q.id ? " selected" : ""}`}
                onClick={() => pickQuestion(q)}
              >
                <div style={{ fontWeight: 600, fontSize: "0.85rem", color: selected?.id === q.id ? "var(--indigo-lt)" : "var(--text-1)" }}>
                  #{q.id} — {q.title}
                </div>
                {q.difficulty && (
                  <span className={
                    q.difficulty === "Easy"   ? "badge badge-ok btn-sm"   :
                    q.difficulty === "Medium" ? "badge badge-info btn-sm" : "badge badge-warn btn-sm"
                  } style={{ marginTop: "0.35rem", fontSize: "0.62rem" }}>
                    {q.difficulty}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Editor panel */}
          <div className="stack g-3">

            {/* Problem statement */}
            {selected && (
              <div className="card" style={{ padding: "1.5rem" }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.75rem" }}>
                  {selected.title}
                </h2>
                <p style={{ color: "var(--text-2)", fontSize: "0.9rem", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                  {selected.description}
                </p>
                <div className="hr" />
                <div className="row g-2">
                  <span style={{ fontSize: "0.8rem", color: "var(--text-3)" }}>Expected output:</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowExpected(!showExpected)}>
                    {showExpected ? "Hide" : "Peek"}
                  </button>
                </div>
                {showExpected && (
                  <pre className="output-block" style={{ marginTop: "0.75rem", borderColor: "rgba(15,191,140,0.2)" }}>
                    {selected.expected_pattern}
                  </pre>
                )}
              </div>
            )}

            {/* Code editor */}
            <div className="card" style={{ padding: "1.25rem" }}>
              <div className="row g-2" style={{ marginBottom: "0.85rem", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <p className="eyebrow">Code Editor</p>
                <div className="row g-1" style={{ flexWrap: "wrap", gap: "0.35rem" }}>
                  {Object.entries(LANG_META).map(([key, lm]) => (
                    <button
                      key={key}
                      id={`lang-${key}`}
                      onClick={() => switchLang(key)}
                      className="btn btn-sm"
                      style={{
                        background: lang === key ? lm.bg : "var(--surface)",
                        color:      lang === key ? lm.color : "var(--text-2)",
                        border:     `1px solid ${lang === key ? lm.color + "55" : "var(--line)"}`,
                        fontWeight: lang === key ? 700 : 500,
                        transition: "all 0.15s",
                      }}
                    >
                      {lm.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="code-editor"
                className="code-input"
                value={code}
                onChange={e => setCode(e.target.value)}
                onKeyDown={tabKey}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
              />

              <div className="row g-2 wrap" style={{ marginTop: "1rem" }}>
                <button
                  id="run-btn"
                  className="btn btn-teal"
                  onClick={run}
                  disabled={running || !selected}
                >
                  {running ? <span className="spin" style={{ borderTopColor: "#042215" }} /> : "▶"}
                  {running ? "Running…" : "Run & Submit"}
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setCode(STARTERS[lang] || ""); setOutput(""); setStatus(null); }}
                >
                  Reset
                </button>
                {meta && (
                  <span className={`badge ${meta.badge}`} style={{ marginLeft: "auto" }}>
                    {meta.icon} {status}
                  </span>
                )}
                {execTime !== null && (
                  <span style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
                    {execTime}ms
                  </span>
                )}
              </div>
            </div>

            {/* Output */}
            <div className="card" style={{ padding: "1.25rem" }}>
              <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>Output</p>
              {meta && (
                <div className={meta.cls} style={{ marginBottom: "0.75rem" }}>
                  {meta.icon} {meta.msg}
                </div>
              )}
              <pre className="output-block">
                {running
                  ? "Running your code…"
                  : output || "Your output will appear here after you click Run & Submit."}
              </pre>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
