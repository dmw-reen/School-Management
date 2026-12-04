const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getStudentEnrollment,
} = require("../controllers/dashboardController");

const verifyToken = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/", getDashboardStats);
router.get("/enrollment", getStudentEnrollment);

module.exports = router;