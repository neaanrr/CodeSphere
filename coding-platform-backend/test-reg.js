const axios = require("axios");

(async () => {
  try {
    const email = `test_${Date.now()}@example.com`;
    console.log(`Testing registration with ${email}...`);
    const res = await axios.post("http://localhost:5000/api/auth/register", {
      name: "Test User",
      email: email,
      password: "password123"
    });
    console.log("Registration successful!");
    console.log("User:", res.data.user);
    process.exit(0);
  } catch (err) {
    console.error("Registration failed!");
    if (err.response) {
      console.error("Status:", err.response.status);
      console.error("Data:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }
    process.exit(1);
  }
})();
