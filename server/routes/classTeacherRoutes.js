const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  getClassTeachers,
  assignClassTeacher
} = require("../controllers/classTeacherController");

router.use(verifyToken);

router.get("/", getClassTeachers);

router.post(
  "/",
  allowRoles("admin"),
  assignClassTeacher
);

module.exports = router;