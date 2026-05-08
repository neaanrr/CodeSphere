require("dotenv").config();
const mysql  = require("mysql2/promise");
const bcrypt = require("bcryptjs");

let pool = null;

async function getDB() {
  if (pool) return pool;

  pool = mysql.createPool({
    host:            process.env.DB_HOST     || "localhost",
    port:            parseInt(process.env.DB_PORT || "3306"),
    user:            process.env.DB_USER     || "root",
    password:        process.env.DB_PASSWORD || "",
    database:        process.env.DB_NAME     || "codesphere_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit:      0,
    timezone:        "+00:00",
  });

  // Verify connection
  const conn = await pool.getConnection();
  console.log("✅ MySQL connected.");
  conn.release();

  return pool;
}

// ── Schema + seed (called once on server start) ──────────────────────────────
async function initSchema() {
  const db = await getDB();

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT          PRIMARY KEY AUTO_INCREMENT,
      name          VARCHAR(120) NOT NULL,
      email         VARCHAR(191) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role          VARCHAR(20)  NOT NULL DEFAULT 'student',
      created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS questions (
      id               INT          PRIMARY KEY AUTO_INCREMENT,
      title            VARCHAR(255) NOT NULL,
      description      TEXT         NOT NULL,
      expected_pattern TEXT         NOT NULL,
      difficulty       VARCHAR(20)  DEFAULT 'Easy',
      languages        VARCHAR(255) DEFAULT 'javascript,python,java,c,cpp',
      section          VARCHAR(20)  DEFAULT 'instant',
      created_at       DATETIME     DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Add section and timing columns if they don't exist
  try { await db.query(`ALTER TABLE questions ADD COLUMN section VARCHAR(20) DEFAULT 'instant'`); } catch {}
  try { await db.query(`ALTER TABLE questions ADD COLUMN start_time DATETIME DEFAULT NULL`); } catch {}
  try { await db.query(`ALTER TABLE questions ADD COLUMN end_time DATETIME DEFAULT NULL`); } catch {}

  await db.query(`
    CREATE TABLE IF NOT EXISTS submissions (
      id          INT     PRIMARY KEY AUTO_INCREMENT,
      user_id     INT     NOT NULL,
      question_id INT     NOT NULL,
      language    VARCHAR(20)  NOT NULL,
      code        LONGTEXT     NOT NULL,
      status      VARCHAR(30)  NOT NULL,
      output      TEXT,
      exec_time   INT          DEFAULT 0,
      created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Seed admin if not exists
  const [rows] = await db.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (rows.length === 0) {
    const hash = await bcrypt.hash("admin@123", 10);
    await db.execute(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ["Admin", "admin@codesphere.com", hash, "admin"]
    );
    console.log("✅ Default admin seeded: admin@codesphere.com / admin@123");
  }
}

module.exports = { getDB, initSchema };
