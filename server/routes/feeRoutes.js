
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
  getFees,
  getStudentFeeBalances,
  addFee,
  updateFee,  
  deleteFee,
} = require("../controllers/feeController");

router.use(verifyToken);

// GET all fees
router.get(
  "/",
  allowRoles("admin", "accountant", "receptionist"),
  getFees
);

router.get(
  "/balances",
  allowRoles("admin", "accountant", "receptionist"),
  getStudentFeeBalances
);

//POST a new fee
router.post("/", allowRoles("admin", "accountant"), addFee);

//PUT a fee
router.put("/:id", allowRoles("admin", "accountant"), updateFee);

//DELETE a fee
router.delete("/:id", allowRoles("admin", "accountant"), deleteFee);

module.exports = router;
