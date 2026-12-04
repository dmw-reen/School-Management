const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getAttendance,
  saveAttendance,
  getMonthlyAttendanceReport,
  getTodayAttendanceStats,
} = require("../controllers/attendanceController");

router.use(verifyToken);

router.get("/", getAttendance);
router.get(
  "/monthly-report",
  allowRoles("admin", "teacher", "accountant"),
  getMonthlyAttendanceReport
);
router.get("/today-stats", allowRoles("admin", "teacher", "accountant"), getTodayAttendanceStats);
router.post("/", allowRoles("admin", "teacher"), saveAttendance);

module.exports = router;