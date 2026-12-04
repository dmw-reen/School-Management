const express = require("express");
const router = express.Router();

const {
  login,
  changePassword,
  uploadProfilePicture,
  removeProfilePicture,
} = require("../controllers/authController");

const upload = require("../middleware/profileUpload");

const verifyToken = require("../middleware/authMiddleware");

// Login route
router.post("/login", login);

// Change password route
router.put("/change-password", verifyToken, changePassword);

// Upload or update profile picture
router.put(
  "/profile-picture",
  verifyToken,
  upload.single("profilePicture"),
  uploadProfilePicture,
  removeProfilePicture
);

// Remove profile picture
router.delete(
  "/profile-picture",
  verifyToken,
  removeProfilePicture
);

module.exports = router;