const axios = require("axios");

(async () => {
  try {
    console.log("Testing login...");
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      email: "admin@codesphere.com",
      password: "admin@123"
    });
    console.log("Login successful!");
    console.log("User:", res.data.user);
    console.log("Token:", res.data.token ? "Received" : "MISSING");
  } catch (err) {
    console.error("Login failed!");
    if (err.response) {
      console.error("Status:", err.response.status);
      console.error("Data:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }
  }
})();
