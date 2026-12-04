const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  getStudents,
  getStudentById,
  getStudentsByClass,
  addStudent,
  updateStudent,
  deleteStudent
} = require("../controllers/studentController");

// All student routes require authentication
router.use(verifyToken);

// GET all students
router.get("/", getStudents);

// GET students in a particular class
router.get("/class/:classId", getStudentsByClass);

// GET one student
router.get("/:id", getStudentById);

// Add a new student
router.post("/", allowRoles("admin", "receptionist"), addStudent);

// Update a student
router.put("/:id", allowRoles("admin", "receptionist"), updateStudent);

// Delete a student
router.delete("/:id", allowRoles("admin", "receptionist"), deleteStudent);

module.exports = router;