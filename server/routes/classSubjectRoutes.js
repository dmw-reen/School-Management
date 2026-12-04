const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  getClassSubjects,
  assignClassSubject,
  updateClassSubject,
  deleteClassSubject
} = require("../controllers/classSubjectController");

router.use(verifyToken);

// Get all class-subject assignments
router.get("/", getClassSubjects);

// Assign a subject to a class
router.post(
  "/",
  allowRoles("admin"),
  assignClassSubject
);

// Update a class-subject assignment
router.put(
  "/:id",
  allowRoles("admin"),
  updateClassSubject
);

// Remove a subject assignment
router.delete(
  "/:id",
  allowRoles("admin"),
  deleteClassSubject
);

module.exports = router;