require("dotenv").config();
const { getDB } = require("./db");

(async () => {
  try {
    const db = await getDB();
    const [rows] = await db.execute("SELECT id, name, email, role FROM users");
    console.log("Users in DB:");
    console.table(rows);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
