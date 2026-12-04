
const bcrypt = require("bcryptjs");
const db = require("../database/db");

// Get all users
function getUsers(req, res) {
  try {
    const users = db.prepare(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY created_at DESC
    `).all();

    res.json(users);

  } catch (error) {
    console.error("Get users error:", error);

    res.status(500).json({
      message: "Failed to retrieve users.",
    });
  }
}

// Add a new user
async function addUser(req, res) {
  try {
    const { name, email, password, role } = req.body;

    const allowedRoles = [
      "admin",
      "accountant",
      "teacher",
      "receptionist",
    ];

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid user role.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = db.prepare(
      "SELECT id FROM users WHERE email = ?"
    ).get(email.trim());

    if (existingUser) {
      return res.status(409).json({
        message: "A user with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(name.trim(), email.trim().toLowerCase(), hashedPassword, role);

    res.status(201).json({
      message: "User created successfully.",
    });

  } catch (error) {
    console.error("Add user error:", error);

    res.status(500).json({
      message: "Failed to create user.",
    });
  }
}

// Update an existing user
function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const allowedRoles = [
      "admin",
      "accountant",
      "teacher",
      "receptionist",
    ];

    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email and role are required.",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid user role.",
      });
    }

    const existingUser = db.prepare(
      "SELECT id FROM users WHERE id = ?"
    ).get(id);

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    db.prepare(`
      UPDATE users
      SET name = ?, email = ?, role = ?
      WHERE id = ?
    `).run(name.trim(), email.trim().toLowerCase(), role, id);

    res.json({
      message: "User updated successfully.",
    });

  } catch (error) {
    console.error("Update user error:", error);

    res.status(500).json({
      message: "Failed to update user.",
    });
  }
}

// Delete a user
function deleteUser(req, res) {
  try {
    const { id } = req.params;

    const user = db.prepare(
      "SELECT id, role FROM users WHERE id = ?"
    ).get(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Prevent deleting the currently logged-in user
    if (Number(id) === req.user.id) {
      return res.status(400).json({
        message: "You cannot delete your own account.",
      });
    }

    db.prepare("DELETE FROM users WHERE id = ?").run(id);

    res.json({
      message: "User deleted successfully.",
    });

  } catch (error) {
    console.error("Delete user error:", error);

    res.status(500).json({
      message: "Failed to delete user.",
    });
  }
}

module.exports = {
  getUsers,
  addUser,
  updateUser,
  deleteUser,
};