/**
 * init-db.js — Run once to create the MySQL database.
 * Usage:  node init-db.js
 */
require("dotenv").config();
const mysql  = require("mysql2/promise");
const bcrypt = require("bcryptjs");

(async () => {
  const cfg = {
    host:     process.env.DB_HOST     || "localhost",
    port:     parseInt(process.env.DB_PORT || "3306"),
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD || "",
  };

  let conn;
  try {
    conn = await mysql.createConnection(cfg);
    const dbName = process.env.DB_NAME || "codesphere_db";

    console.log(`🔧 Creating database '${dbName}' if it doesn't exist...`);
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${dbName}\``);

    console.log("🔧 Creating tables...");

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            INT          PRIMARY KEY AUTO_INCREMENT,
        name          VARCHAR(120) NOT NULL,
        email         VARCHAR(191) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role          VARCHAR(20)  NOT NULL DEFAULT 'student',
        created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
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

    await conn.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id          INT      PRIMARY KEY AUTO_INCREMENT,
        user_id     INT      NOT NULL,
        question_id INT      NOT NULL,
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

    // Seed admin
    const [existing] = await conn.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (existing.length === 0) {
      const hash = await bcrypt.hash("admin@123", 10);
      await conn.execute(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        ["Admin", "admin@codesphere.com", hash, "admin"]
      );
      console.log("✅ Admin account seeded: admin@codesphere.com / admin@123");
    } else {
      console.log("ℹ️  Admin already exists, skipping seed.");
    }

    console.log("✅ Database initialised successfully!");
  } catch (err) {
    console.error("❌ Init failed:", err.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
})();
