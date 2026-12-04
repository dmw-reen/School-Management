const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const uploadSchoolLogo = require("../middleware/schoolLogoUpload");

const {
  uploadSchoolLogo: saveSchoolLogo,
  removeSchoolLogo,
} = require("../controllers/schoolLogoController");

router.use(verifyToken);
router.use(allowRoles("admin"));

router.post(
  "/",
  uploadSchoolLogo.single("schoolLogo"),
  saveSchoolLogo
);

router.delete("/", removeSchoolLogo);

module.exports = router;