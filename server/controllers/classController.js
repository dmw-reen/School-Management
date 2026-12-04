
const db = require("../database/db");

// Get all classes
function getClasses(req, res) {
  try {
    const classes = db.prepare(`
      SELECT * FROM classes
      ORDER BY academic_year DESC, name ASC
    `).all();

    res.json(classes);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve classes."
    });
  }
}

// Add a class
function addClass(req, res) {
  try {
    const { name, stream } = req.body;

   if (!name) {
  return res.status(400).json({
    message: "Class name is required."
  });
}

const currentYear = db.prepare(`
  SELECT year FROM academic_years
  WHERE is_current = 1
`).get();

if (!currentYear) {
  return res.status(400).json({
    message: "Please activate an academic year first."
  });
}

    const result = db.prepare(`
      INSERT INTO classes (name, stream, academic_year)
      VALUES (?, ?, ?)
    `).run(
  name.trim(),
  stream || "",
  currentYear.year
);

    res.status(201).json({
  message: "Class added successfully.",
  id: result.lastInsertRowid,
  academic_year: currentYear.year
});

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This class already exists for that academic year."
      });
    }

    res.status(500).json({
      message: "Failed to add class."
    });
  }
}

// Update a class
// Update a class
function updateClass(req, res) {
  try {
    const { name, stream } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Class name is required."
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

    const existingClass = db.prepare(`
      SELECT id, academic_year
      FROM classes
      WHERE id = ?
    `).get(req.params.id);

    if (!existingClass) {
      return res.status(404).json({
        message: "Class not found."
      });
    }

    if (
      Number(existingClass.academic_year) !==
      Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Previous academic year classes cannot be edited."
      });
    }

    db.prepare(`
      UPDATE classes
      SET name = ?, stream = ?
      WHERE id = ?
    `).run(
      name.trim(),
      stream || "",
      req.params.id
    );

    res.json({
      message: "Class updated successfully."
    });

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This class already exists for that academic year."
      });
    }

    console.error("Update class error:", error);

    res.status(500).json({
      message: "Failed to update class."
    });
  }
}

// Delete a class
// Delete a class
function deleteClass(req, res) {
  try {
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

    const existingClass = db.prepare(`
      SELECT id, academic_year
      FROM classes
      WHERE id = ?
    `).get(req.params.id);

    if (!existingClass) {
      return res.status(404).json({
        message: "Class not found."
      });
    }

    if (
      Number(existingClass.academic_year) !==
      Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Previous academic year classes cannot be deleted."
      });
    }

    db.prepare(`
      DELETE FROM classes
      WHERE id = ?
    `).run(req.params.id);

    res.json({
      message: "Class deleted successfully."
    });

  } catch (error) {
    console.error("Delete class error:", error);

    res.status(500).json({
      message: "Could not delete class. Check whether students or other records are assigned to it."
    });
  }
}

module.exports = {
  getClasses,
  addClass,
  updateClass,
  deleteClass
};
