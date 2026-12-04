
const db = require("../database/db");

// Get all fee payments
const getFees = (req, res) => {
  try {
    const fees = db.prepare(`
      SELECT
        fees.id,
        fees.student_id,
        students.name,
        students.admission_number,
        fees.amount,
        fees.payment_date,
        fees.payment_method,
        fees.reference_number
      FROM fees
      JOIN students
        ON fees.student_id = students.id
      ORDER BY fees.payment_date DESC, fees.id DESC
    `).all();

    return res.json(fees);

  } catch (error) {
    console.error("Get fees error:", error);

    return res.status(500).json({
      message: "Failed to retrieve fee payments.",
    });
  }
};

// Get fee balances for all students
const getStudentFeeBalances = (req, res) => {
  try {
    const balances = db.prepare(`
      SELECT
        students.id AS student_id,
        students.name,
        students.admission_number,
        students.expected_fees,
        COALESCE(SUM(fees.amount), 0) AS total_paid,
        MAX(
          students.expected_fees - COALESCE(
            (SELECT SUM(f2.amount)
             FROM fees f2
             WHERE f2.student_id = students.id),
            0
          ),
          0
        ) AS balance
      FROM students
      LEFT JOIN fees
        ON students.id = fees.student_id
      GROUP BY students.id
      ORDER BY students.name ASC
    `).all();

    return res.json(balances);

  } catch (error) {
    console.error("Get student fee balances error:", error);

    return res.status(500).json({
      message: "Failed to retrieve student fee balances.",
    });
  }
};

// Add a new fee payment
const addFee = (req, res) => {
  try {
    const {
      student_id,
      amount,
      payment_date,
      payment_method,
      reference_number,
    } = req.body;

    if (
      !student_id ||
      !amount ||
      !payment_date ||
      !payment_method
    ) {
      return res.status(400).json({
        message: "Please provide all required payment details.",
      });
    }

    if (
      !Number.isInteger(Number(student_id)) ||
      !Number.isInteger(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid student ID or payment amount.",
      });
    }

    const validMethods = ["M-Pesa", "Bank", "Cash"];

    if (!validMethods.includes(payment_method)) {
      return res.status(400).json({
        message: "Invalid payment method.",
      });
    }

    const currentYear = db.prepare(`
      SELECT year, start_date, end_date
      FROM academic_years
      WHERE is_current = 1
    `).get();

    if (!currentYear) {
      return res.status(400).json({
        message: "No current academic year is configured.",
      });
    }

    if (
      payment_date < currentYear.start_date ||
      payment_date > currentYear.end_date
    ) {
      return res.status(403).json({
        message: "Payments can only be recorded within the current academic year.",
      });
    }

    const student = db.prepare(`
      SELECT students.id, classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.id = ?
    `).get(Number(student_id));

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (
      Number(student.academic_year) !== Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Payments can only be recorded for students in the current academic year.",
      });
    }

    const result = db.prepare(`
      INSERT INTO fees (
        student_id,
        amount,
        payment_date,
        payment_method,
        reference_number
      )
      VALUES (?, ?, ?, ?, ?)
    `).run(
      Number(student_id),
      Number(amount),
      payment_date,
      payment_method,
      reference_number || null
    );

    return res.status(201).json({
      message: "Fee payment recorded successfully.",
      id: result.lastInsertRowid,
    });

  } catch (error) {
    console.error("Add fee error:", error);

    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This payment reference number already exists.",
      });
    }

    return res.status(500).json({
      message: "Failed to record fee payment.",
    });
  }
};

// Update an existing fee payment
const updateFee = (req, res) => {
  try {
    const { id } = req.params;

    const {
      student_id,
      amount,
      payment_date,
      payment_method,
      reference_number,
    } = req.body;

    if (
      !student_id ||
      !amount ||
      !payment_date ||
      !payment_method
    ) {
      return res.status(400).json({
        message: "Please provide all required payment details.",
      });
    }

    if (
      !Number.isInteger(Number(student_id)) ||
      !Number.isInteger(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid student ID or payment amount.",
      });
    }

    const validMethods = ["M-Pesa", "Bank", "Cash"];

    if (!validMethods.includes(payment_method)) {
      return res.status(400).json({
        message: "Invalid payment method.",
      });
    }

    const currentYear = db.prepare(`
      SELECT year, start_date, end_date
      FROM academic_years
      WHERE is_current = 1
    `).get();

    if (!currentYear) {
      return res.status(400).json({
        message: "No current academic year is configured.",
      });
    }

    const existingPayment = db.prepare(`
      SELECT id, payment_date
      FROM fees
      WHERE id = ?
    `).get(id);

    if (!existingPayment) {
      return res.status(404).json({
        message: "Fee payment not found.",
      });
    }

    if (
      existingPayment.payment_date < currentYear.start_date ||
      existingPayment.payment_date > currentYear.end_date
    ) {
      return res.status(403).json({
        message: "Previous academic year fee payments cannot be edited.",
      });
    }

    if (
      payment_date < currentYear.start_date ||
      payment_date > currentYear.end_date
    ) {
      return res.status(403).json({
        message: "Payments can only be updated within the current academic year.",
      });
    }

    const student = db.prepare(`
      SELECT students.id, classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.id = ?
    `).get(Number(student_id));

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (
      Number(student.academic_year) !== Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Payments can only be assigned to students in the current academic year.",
      });
    }

    db.prepare(`
      UPDATE fees
      SET
        student_id = ?,
        amount = ?,
        payment_date = ?,
        payment_method = ?,
        reference_number = ?
      WHERE id = ?
    `).run(
      Number(student_id),
      Number(amount),
      payment_date,
      payment_method,
      reference_number || null,
      id
    );

    return res.json({
      message: "Fee payment updated successfully.",
    });

  } catch (error) {
    console.error("Update fee error:", error);

    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This payment reference number already exists.",
      });
    }

    return res.status(500).json({
      message: "Failed to update fee payment.",
    });
  }
};

// Delete a fee payment
const deleteFee = (req, res) => {
  try {
    const { id } = req.params;

    const currentYear = db.prepare(`
      SELECT start_date, end_date
      FROM academic_years
      WHERE is_current = 1
    `).get();

    if (!currentYear) {
      return res.status(400).json({
        message: "No current academic year is configured.",
      });
    }

    const existingPayment = db.prepare(`
      SELECT id, payment_date
      FROM fees
      WHERE id = ?
    `).get(id);

    if (!existingPayment) {
      return res.status(404).json({
        message: "Fee payment not found.",
      });
    }

    if (
      existingPayment.payment_date < currentYear.start_date ||
      existingPayment.payment_date > currentYear.end_date
    ) {
      return res.status(403).json({
        message: "Previous academic year fee payments cannot be deleted.",
      });
    }

    db.prepare(`
      DELETE FROM fees
      WHERE id = ?
    `).run(id);

    return res.json({
      message: "Fee payment deleted successfully.",
    });

  } catch (error) {
    console.error("Delete fee error:", error);

    return res.status(500).json({
      message: "Failed to delete fee payment.",
    });
  }
};

module.exports = {
  getFees,
  getStudentFeeBalances,
  addFee,
  updateFee,
  deleteFee,
};