const db = require("../database/db");
const { promoteAcademicYear } = require("../services/promotionService");

// Get all academic years
function getAcademicYears(req, res) {
  try {
    const years = db.prepare(`
      SELECT *
      FROM academic_years
      ORDER BY year DESC
    `).all();

    res.json(years);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve academic years."
    });
  }
}

// Get the current academic year
function getCurrentAcademicYear(req, res) {
  try {
    const year = db.prepare(`
      SELECT *
      FROM academic_years
      WHERE is_current = 1
    `).get();

    res.json(year || null);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve current academic year."
    });
  }
}

// Add a new academic year
function addAcademicYear(req, res) {
  try {
    const { year, start_date, end_date } = req.body;

    const currentCalendarYear = new Date().getFullYear();
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > currentCalendarYear
    ) {
      return res.status(400).json({
        message: `Academic year must be between 2000 and ${currentCalendarYear}.`
      });
    }

    // Validate date format and actual calendar dates
    const isValidDate = (date) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
        return false;
      }

      const parsedDate = new Date(`${date}T00:00:00Z`);

      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
      );
    };

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
      return res.status(400).json({
        message: "Please provide valid start and end dates."
      });
    }

    if (end_date <= start_date) {
      return res.status(400).json({
        message: "The end date must be later than the start date."
      });
    }

    const result = db.prepare(`
      INSERT INTO academic_years
        (year, start_date, end_date, is_current)
      VALUES (?, ?, ?, 0)
    `).run(selectedYear, start_date, end_date);

    res.status(201).json({
      message: "Academic year added successfully.",
      id: result.lastInsertRowid,
      year: selectedYear,
      start_date,
      end_date
    });

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This academic year already exists."
      });
    }

    console.error("Add academic year error:", error);

    res.status(500).json({
      message: "Failed to add academic year."
    });
  }
}

// Set the current academic year
function setCurrentAcademicYear(req, res) {
  try {
    const { id } = req.params;

    const year = db.prepare(`
      SELECT * FROM academic_years WHERE id = ?
    `).get(id);

    if (!year) {
      return res.status(404).json({
        message: "Academic year not found."
      });
    }

    if (year.is_current === 1) {
  return res.json({
    message: `${year.year} is already the current academic year.`
  });
}

    const currentCalendarYear = new Date().getFullYear();

if (year.year > currentCalendarYear) {
  return res.status(400).json({
    message: `You cannot activate an academic year beyond ${currentCalendarYear}.`
  });
}

  const updateYear = db.transaction(() => {
  const previousYear = db.prepare(`
    SELECT year
    FROM academic_years
    WHERE is_current = 1
  `).get();

  // Deactivate the previous year
  db.prepare(`
    UPDATE academic_years
    SET is_current = 0
    WHERE is_current = 1
  `).run();

  // Activate the selected year
  db.prepare(`
    UPDATE academic_years
    SET is_current = 1
    WHERE id = ?
  `).run(id);

  if (previousYear && Number(year.year) > Number(previousYear.year)) {
  // Copy classes and streams into the new academic year
  db.prepare(`
    INSERT OR IGNORE INTO classes (name, stream, academic_year)
    SELECT name, stream, ?
    FROM classes
    WHERE academic_year = ?
  `).run(year.year, previousYear.year);

  // Automatically promote students
  promoteAcademicYear(previousYear.year, year.year);
}
  });

    updateYear();

    res.json({
      message: `${year.year} is now the current academic year.`
    });

 } catch (error) {
  console.error("Academic year activation error:", error);

  res.status(500).json({
    message: error.message || "Failed to update current academic year."
  });
}
}

module.exports = {
  getAcademicYears,
  getCurrentAcademicYear,
  addAcademicYear,
  setCurrentAcademicYear
};