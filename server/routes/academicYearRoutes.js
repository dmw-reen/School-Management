const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getAcademicYears,
  getCurrentAcademicYear,
  addAcademicYear,
  setCurrentAcademicYear
} = require("../controllers/academicYearController");

router.use(verifyToken);

router.get("/", getAcademicYears);
router.get("/current", getCurrentAcademicYear);
router.post("/", allowRoles("admin"), addAcademicYear);
router.put("/:id/current", allowRoles("admin"), setCurrentAcademicYear);

module.exports = router;
