const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  getTeacherSubjects,
  assignTeacherSubject,
  updateTeacherSubject,
  deleteTeacherSubject
} = require("../controllers/teacherSubjectController");

router.use(verifyToken);

// Get all teacher-subject assignments
router.get("/", getTeacherSubjects);

// Assign a subject to a teacher
router.post(
  "/",
  allowRoles("admin"),
  assignTeacherSubject
);

// Update a teacher-subject assignment
router.put(
  "/:teacher_id/:subject_id",
  allowRoles("admin"),
  updateTeacherSubject
);

// Remove a subject from a teacher
router.delete(
  "/:teacher_id/:subject_id",
  allowRoles("admin"),
  deleteTeacherSubject
);

module.exports = router;