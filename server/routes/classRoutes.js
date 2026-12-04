
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getClasses,
  addClass,
  updateClass,
  deleteClass
} = require("../controllers/classController");

// Protect all class routes
router.use(verifyToken);

// GET all classes
router.get("/", getClasses);

// ADD a class
router.post("/", allowRoles("admin", "teacher"), addClass);

// UPDATE a class
router.put("/:id", allowRoles("admin", "teacher"), updateClass);

// DELETE a class
router.delete("/:id", allowRoles("admin", "teacher"), deleteClass);

module.exports = router;
