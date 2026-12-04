
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const fs = require("fs");
const path = require("path");

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    // Find user by email
    const user = db.prepare(
      "SELECT * FROM users WHERE email = ?"
    ).get(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Compare password with hashed password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
   const token = jwt.sign(
  {
    id: user.id,
    email: user.email,
    role: user.role,
    tokenVersion: user.token_version,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

    // Send successful response
    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_picture: user.profile_picture,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Something went wrong during login.",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Both passwords are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters.",
      });
    }

    const user = db.prepare(
      "SELECT * FROM users WHERE id = ?"
    ).get(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    db.prepare(
  `UPDATE users
   SET password = ?, token_version = token_version + 1
   WHERE id = ?`
).run(hashedPassword, req.user.id);

const newToken = jwt.sign(
  {
    id: user.id,
    email: user.email,
    role: user.role,
    tokenVersion: user.token_version + 1,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

    res.json({
      message: "Password changed successfully.",  
    token: newToken,
    });

  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      message: "Something went wrong while changing your password.",
    });
  }
};

const uploadProfilePicture = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a profile picture.",
      });
    }

    // Get the user's current profile picture
    const oldUser = db.prepare(
      "SELECT profile_picture FROM users WHERE id = ?"
    ).get(req.user.id);

    const oldPicture = oldUser?.profile_picture;

    // Save the new picture path
    const profilePicture = `/uploads/profile-pictures/${req.file.filename}`;

    db.prepare(
      "UPDATE users SET profile_picture = ? WHERE id = ?"
    ).run(profilePicture, req.user.id);

    // Delete the old picture file
    if (oldPicture?.startsWith("/uploads/profile-pictures/")) {
      const filename = path.basename(oldPicture);
      const oldFilePath = path.join(
        __dirname,
        "../uploads/profile-pictures",
        filename
      );

      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    const user = db.prepare(
      `SELECT id, name, email, role, profile_picture
       FROM users WHERE id = ?`
    ).get(req.user.id);

    res.json({
      message: "Profile picture updated successfully.",
      user,
    });

  } catch (error) {
    console.error("Profile picture upload error:", error);

    res.status(500).json({
      message: "Could not update profile picture.",
    });
  }
};
const removeProfilePicture = (req, res) => {
  try {
    const user = db.prepare(
      "SELECT profile_picture FROM users WHERE id = ?"
    ).get(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const oldPicture = user.profile_picture;

    db.prepare(
      "UPDATE users SET profile_picture = NULL WHERE id = ?"
    ).run(req.user.id);

    // Delete the old image file
    if (oldPicture?.startsWith("/uploads/profile-pictures/")) {
      const filename = path.basename(oldPicture);

      const filePath = path.join(
        __dirname,
        "../uploads/profile-pictures",
        filename
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    const updatedUser = db.prepare(
      `SELECT id, name, email, role, profile_picture
       FROM users WHERE id = ?`
    ).get(req.user.id);

    res.json({
      message: "Profile picture removed successfully.",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Profile picture removal error:", error);

    res.status(500).json({
      message: "Could not remove profile picture.",
    });
  }
};

module.exports = {
  login,
  changePassword,
  uploadProfilePicture,
  removeProfilePicture,
};
