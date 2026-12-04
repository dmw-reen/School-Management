const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  getSchoolSettings,
  updateSchoolSettings,
} = require("../controllers/schoolSettingsController");

// Public route: allows the Login page to load school branding
router.get("/", getSchoolSettings);

// Protected route: only admins can update school information
router.put(
  "/",
  verifyToken,
  allowRoles("admin"),
  updateSchoolSettings
);

module.exports = router;