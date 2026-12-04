
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher
} = require("../controllers/teacherController");

// Protect all teacher routes
router.use(verifyToken);

// GET all teachers
router.get("/", getTeachers);

// ADD a teacher
router.post("/", allowRoles("admin"), addTeacher);

// UPDATE a teacher
router.put("/:id", allowRoles("admin"), updateTeacher);

// DELETE a teacher
router.delete("/:id", allowRoles("admin"), deleteTeacher);

module.exports = router;
