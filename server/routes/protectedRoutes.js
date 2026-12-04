
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

// Protected test route
router.get("/profile", verifyToken, (req, res) => {
  res.json({
    message: "You have accessed a protected route!",
    user: req.user,
  });
});

// Verify current session
router.get("/verify", verifyToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

module.exports = router;
