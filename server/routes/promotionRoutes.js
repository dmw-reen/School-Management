const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const {
  previewPromotion,
  promoteStudents
} = require("../controllers/promotionController");

router.use(verifyToken, allowRoles("admin"));

router.get("/preview", previewPromotion);
router.post("/promote", promoteStudents);

module.exports = router;