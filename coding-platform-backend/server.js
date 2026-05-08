require("dotenv").config();

const express    = require("express");
const cors       = require("cors");
const bodyParser = require("body-parser");
const jwt        = require("jsonwebtoken");
const bcrypt     = require("bcryptjs");
const helmet     = require("helmet");
const compression = require("compression");
const rateLimit  = require("express-rate-limit");
const { execSync } = require("child_process");
const fs         = require("fs");
const path       = require("path");
const { getDB, initSchema } = require("./db");

const app    = express();
const SECRET = process.env.JWT_SECRET || "codesphere_secret_2024";
const PORT   = parseInt(process.env.PORT || "5000");
const TEMP_DIR = path.join(__dirname, "temp");
const IS_PROD  = process.env.NODE_ENV === "production";

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

/* ─── Security & Performance ───────────────────── */
app.use(helmet({
  contentSecurityPolicy: false,   // allow inline scripts from React
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());

/* ─── Rate limiting on auth routes ─────────────── */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 30,                   // 30 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
});

/* ─── CORS (production-ready) ───────────────────── */
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map(o => o.trim())
  : ["http://localhost:3000"];

// Always allow the server's own origin (same-origin hosting)
allowedOrigins.push(`http://localhost:${PORT}`);

app.use(cors({
  origin: (origin, cb) => {
    // Allow same-origin (no origin header) and allowed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, false); // silently deny rather than throwing (avoids 500)
  },
  credentials: true,
}));
app.use(bodyParser.json({ limit: "2mb" }));

/* ─── Serve React build in production ──────────── */
const BUILD_DIR = path.join(__dirname, "..", "build");
if (fs.existsSync(BUILD_DIR)) {
  app.use(express.static(BUILD_DIR));
  console.log("📦 Serving React build from", BUILD_DIR);
}

/* ─── Auth Middleware ───────────────────────────── */
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });
  try {
    req.user = jwt.verify(header.split(" ")[1], SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== "admin")
    return res.status(403).json({ error: "Admin access required" });
  next();
}

/* ─── Auth Routes ───────────────────────────────── */
app.post("/api/auth/register", authLimiter, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields are required" });
  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const db = await getDB();
    const [exists] = await db.execute("SELECT id FROM users WHERE email = ?", [email]);
    if (exists.length) return res.status(409).json({ error: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'student')",
      [name, email, hash]
    );
    const id = result.insertId;
    const token = jwt.sign({ id, name, email, role: "student" }, SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id, name, email, role: "student" } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required" });

  try {
    const db = await getDB();
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      SECRET, { expiresIn: "7d" }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

/* ─── Question Routes ───────────────────────────── */
app.get("/api/questions", authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    const section = req.query.section; // optional filter: 'instant' or 'scheduled'
    let query = "SELECT id, title, description, expected_pattern, difficulty, languages, section, start_time, end_time FROM questions";
    const params = [];
    if (section) {
      query += " WHERE section = ?";
      params.push(section);
    }
    query += " ORDER BY id ASC";
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});

app.post("/api/questions", authMiddleware, adminOnly, async (req, res) => {
  const { title, description, expected_pattern, difficulty = "Easy", languages, section = "instant", start_time, end_time } = req.body;
  if (!title || !description || !expected_pattern)
    return res.status(400).json({ error: "All fields are required" });
  // Validate section value
  const validSection = ["instant", "scheduled"].includes(section) ? section : "instant";
  try {
    const db = await getDB();
    const langs = languages || "javascript,python,java,c,cpp";
    const [result] = await db.execute(
      "INSERT INTO questions (title, description, expected_pattern, difficulty, languages, section, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [title, description, expected_pattern, difficulty, langs, validSection, start_time || null, end_time || null]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: "Failed to create question" });
  }
});

app.put("/api/questions/:id", authMiddleware, adminOnly, async (req, res) => {
  const { title, description, expected_pattern, difficulty, languages, section, start_time, end_time } = req.body;
  try {
    const db = await getDB();
    const fields = [];
    const params = [];
    if (title !== undefined)            { fields.push("title = ?");            params.push(title); }
    if (description !== undefined)      { fields.push("description = ?");      params.push(description); }
    if (expected_pattern !== undefined)  { fields.push("expected_pattern = ?"); params.push(expected_pattern); }
    if (difficulty !== undefined)       { fields.push("difficulty = ?");       params.push(difficulty); }
    if (languages !== undefined)        { fields.push("languages = ?");        params.push(languages); }
    if (section !== undefined)          { fields.push("section = ?");          params.push(section); }
    if (start_time !== undefined)       { fields.push("start_time = ?");       params.push(start_time); }
    if (end_time !== undefined)         { fields.push("end_time = ?");         params.push(end_time); }

    if (fields.length === 0) return res.status(400).json({ error: "No fields to update" });

    params.push(req.params.id);
    await db.execute(`UPDATE questions SET ${fields.join(", ")} WHERE id = ?`, params);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update question" });
  }
});

app.delete("/api/questions/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const db = await getDB();
    await db.execute("DELETE FROM questions WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete question" });
  }
});

app.post("/api/questions/seed", authMiddleware, adminOnly, async (req, res) => {
  const defaults = [
    {
      title: "Right Triangle of Numbers",
      description: "Print a right-angled triangle using numbers.\n\nFor n = 5, the expected output is:\n1\n1 2\n1 2 3\n1 2 3 4\n1 2 3 4 5\n\nHint: Use nested loops.",
      expected_pattern: "1\n1 2\n1 2 3\n1 2 3 4\n1 2 3 4 5",
      difficulty: "Easy",
      section: "instant",
    },
    {
      title: "Floyd's Triangle",
      description: "Print Floyd's Triangle up to 5 rows. Numbers increase continuously.\n\nExpected output:\n1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15",
      expected_pattern: "1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15",
      difficulty: "Easy",
      section: "instant",
    },
    {
      title: "Star Pyramid",
      description: "Print a pyramid of stars for n = 5.\n\nExpected output (each row centered):\n    *\n   ***\n  *****\n *******\n*********",
      expected_pattern: "    *\n   ***\n  *****\n *******\n*********",
      difficulty: "Medium",
      section: "instant",
    },
    {
      title: "Hollow Square",
      description: "Print a 5×5 hollow square of stars.\n\nExpected output:\n*****\n*   *\n*   *\n*   *\n*****",
      expected_pattern: "*****\n*   *\n*   *\n*   *\n*****",
      difficulty: "Medium",
      section: "scheduled",
    },
    {
      title: "Number Diamond",
      description: "Print a number diamond pattern.\n\nExpected output:\n  1\n 121\n12321\n 121\n  1",
      expected_pattern: "  1\n 121\n12321\n 121\n  1",
      difficulty: "Hard",
      section: "scheduled",
    },
  ];

  try {
    const db = await getDB();
    for (const q of defaults) {
      await db.execute(
        "INSERT INTO questions (title, description, expected_pattern, difficulty, languages, section) VALUES (?, ?, ?, ?, ?, ?)",
        [q.title, q.description, q.expected_pattern, q.difficulty, "javascript,python,java,c,cpp", q.section]
      );
    }
    res.json({ success: true, count: defaults.length });
  } catch (err) {
    res.status(500).json({ error: "Seeding failed" });
  }
});

/* ─── Code Execution Engine ─────────────────────── */
function cleanupFiles(files) {
  for (const f of files) {
    try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch {}
  }
}

function runCode(language, code, uid) {
  const base    = path.join(TEMP_DIR, `cs_${uid}_${Date.now()}`);
  const toClean = [];
  let output = "";
  let status = "Error";
  const TIMEOUT = language === "java" ? 12000 : 8000; // Java JVM needs extra time

  try {
    if (language === "javascript") {
      const file = base + ".js";
      toClean.push(file);
      fs.writeFileSync(file, code, "utf8");
      output = execSync(`node "${file}"`, { timeout: TIMEOUT, encoding: "utf8" });
      status = "ok";

    } else if (language === "python") {
      const file = base + ".py";
      toClean.push(file);
      fs.writeFileSync(file, code, "utf8");
      output = execSync(`python "${file}"`, { timeout: TIMEOUT, encoding: "utf8" });
      status = "ok";

    } else if (language === "java") {
      // Wrap code in a class if user didn't write one
      const hasClass = /public\s+class\s+\w+/.test(code);
      const className = `Solution${uid}`;
      const javaCode = hasClass
        ? code.replace(/public\s+class\s+\w+/, `public class ${className}`)
        : `public class ${className} {\n  public static void main(String[] args) {\n${code}\n  }\n}`;

      const srcFile   = path.join(TEMP_DIR, `${className}.java`);
      const classFile = path.join(TEMP_DIR, `${className}.class`);
      toClean.push(srcFile, classFile);
      fs.writeFileSync(srcFile, javaCode, "utf8");

      // Compile
      try {
        execSync(`javac "${srcFile}"`, { timeout: 15000, cwd: TEMP_DIR, encoding: "utf8" });
      } catch (compErr) {
        const errOut = (compErr.stdout || "") + (compErr.stderr || compErr.message || "");
        return { output: errOut.trim(), status: "Compilation Error" };
      }

      // Run
      output = execSync(`java -cp "${TEMP_DIR}" ${className}`, { timeout: TIMEOUT, encoding: "utf8" });
      status = "ok";

    } else if (language === "cpp" || language === "c") {
      // No g++ / gcc — return unsupported message
      return {
        output: `${language === "cpp" ? "C++" : "C"} compilation requires g++/gcc which is not installed on this server. Please use JavaScript, Python, or Java.`,
        status: "Runtime Error",
      };
    } else {
      return { output: "Unsupported language.", status: "Runtime Error" };
    }

    return { output: output.trim(), status: "ok" };

  } catch (runErr) {
    const errOut = (runErr.stdout || "") + "\n" + (runErr.stderr || runErr.message || "");
    return { output: errOut.trim(), status: "Runtime Error" };
  } finally {
    cleanupFiles(toClean);
  }
}

/* ─── Submission Route ──────────────────────────── */
app.post("/api/submit", authMiddleware, async (req, res) => {
  const { questionId, language, code } = req.body;
  const userId = req.user.id;

  if (!questionId || !language || !code)
    return res.status(400).json({ error: "questionId, language, and code are required" });

  try {
    const db = await getDB();
    const [qRows] = await db.execute("SELECT * FROM questions WHERE id = ?", [questionId]);
    if (!qRows.length) return res.status(404).json({ error: "Question not found" });
    const question = qRows[0];

    const start = Date.now();
    const { output, status: runStatus } = runCode(language, code, userId);
    const execTime = Date.now() - start;

    let finalStatus;
    if (runStatus === "Compilation Error") {
      finalStatus = "Compilation Error";
    } else if (runStatus === "Runtime Error") {
      finalStatus = "Runtime Error";
    } else {
      finalStatus = output.trim() === question.expected_pattern.trim() ? "Accepted" : "Wrong Answer";
    }

    const [result] = await db.execute(
      "INSERT INTO submissions (user_id, question_id, language, code, status, output, exec_time) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [userId, questionId, language, code, finalStatus, output, execTime]
    );

    res.json({ success: true, submissionId: result.insertId, status: finalStatus, output, execTime });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Submission failed" });
  }
});

/* ─── Results Routes ────────────────────────────── */
app.get("/api/results", authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    const [rows] = await db.execute(
      `SELECT s.*, q.title AS question_title, q.section AS question_section
       FROM submissions s
       JOIN questions q ON q.id = s.question_id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

app.get("/api/admin/submissions", authMiddleware, adminOnly, async (req, res) => {
  try {
    const db = await getDB();
    const [rows] = await db.execute(
      `SELECT s.*, q.title AS question_title, q.section AS question_section, u.name AS user_name, u.email AS user_email
       FROM submissions s
       JOIN questions q ON q.id = s.question_id
       JOIN users u ON u.id = s.user_id
       ORDER BY s.created_at DESC`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

app.get("/api/admin/students", authMiddleware, adminOnly, async (req, res) => {
  try {
    const db = await getDB();
    const [rows] = await db.execute(
      "SELECT id, name, email, created_at FROM users WHERE role = 'student' ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

/* ─── Health check ──────────────────────────────── */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", ts: new Date().toISOString() });
});

/* ─── SPA Fallback (must be last) ──────────────── */
if (fs.existsSync(BUILD_DIR)) {
  app.get("{*path}", (req, res) => {
    res.sendFile(path.join(BUILD_DIR, "index.html"));
  });
}

/* ─── Start ─────────────────────────────────────── */
app.listen(PORT, async () => {
  try {
    await initSchema();
    console.log(`🚀 Server running on port ${PORT}`);
    if (fs.existsSync(BUILD_DIR)) {
      console.log(`🌐 App available at http://localhost:${PORT}`);
    }
  } catch (err) {
    console.error("❌ Startup failed:", err.message);
    process.exit(1);
  }
});
