const express = require("express");
const router = express.Router();

const {
  getRecentActivities,
} = require("../controllers/activityController");

const verifyToken = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/", getRecentActivities);

module.exports = router;