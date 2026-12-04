
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getSubjects,
  addSubject,
  updateSubject,
  deleteSubject
} = require("../controllers/subjectController");

// Protect all subject routes
router.use(verifyToken);

// GET all subjects
router.get("/", getSubjects);

// ADD a subject
router.post("/", allowRoles("admin", "teacher"), addSubject);

// UPDATE a subject
router.put("/:id", allowRoles("admin", "teacher"), updateSubject);

// DELETE a subject
router.delete("/:id", allowRoles("admin", "teacher"), deleteSubject);

module.exports = router;
