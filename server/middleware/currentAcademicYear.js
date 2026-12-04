const db = require("../database/db");

function requireCurrentAcademicYear(req, res, next) {
  try {
    const { academic_year } = req.body;

    if (!academic_year) {
      return res.status(400).json({
        message: "Academic year is required."
      });
    }

    const currentYear = db.prepare(`
      SELECT year
      FROM academic_years
      WHERE is_current = 1
    `).get();

    if (!currentYear) {
      return res.status(400).json({
        message: "No current academic year is configured."
      });
    }

    if (Number(academic_year) !== Number(currentYear.year)) {
      return res.status(403).json({
        message: "You can only modify records in the current academic year."
      });
    }

    next();
  } catch (error) {
    console.error("Academic year permission error:", error);

    res.status(500).json({
      message: "Failed to verify academic year permissions."
    });
  }
}

module.exports = requireCurrentAcademicYear;