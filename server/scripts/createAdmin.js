
const bcrypt = require("bcryptjs");
const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({
  path: path.join(__dirname, "../.env"),
});

// Connect to database
const db = require("../database/db");

async function createAdmin() {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    // Validate environment variables
    if (!name || !email || !password) {
      throw new Error("Administrator details are missing from .env");
    }

    // Check if administrator already exists
    const existingUser = db.prepare(
      "SELECT id FROM users WHERE email = ?"
    ).get(email);

    if (existingUser) {
      console.log("Administrator account already exists.");
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Save administrator
    db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(name, email, hashedPassword, "admin");

    console.log("Administrator account created successfully!");

  } catch (error) {
    console.error("Error creating administrator:", error.message);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}

createAdmin();
