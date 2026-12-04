
const db = require("../database/db");

// GET all teachers
const getTeachers = (req, res) => {
  try {
    const teachers = db.prepare(`
      SELECT * FROM teachers
      ORDER BY name ASC
    `).all();

    res.json(teachers);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving teachers.",
      error: error.message
    });
  }
};

// ADD a teacher
const addTeacher = (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Teacher name is required."
      });
    }

    const result = db.prepare(`
      INSERT INTO teachers (name, email, phone)
      VALUES (?, ?, ?)
    `).run(
      name.trim(),
      email?.trim() || null,
      phone?.trim() || null
    );

    res.status(201).json({
      message: "Teacher added successfully.",
      id: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "A teacher with this email already exists."
      });
    }

    res.status(500).json({
      message: "Error adding teacher.",
      error: error.message
    });
  }
};

// UPDATE a teacher
const updateTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Teacher name is required."
      });
    }

    const result = db.prepare(`
      UPDATE teachers
      SET name = ?, email = ?, phone = ?
      WHERE id = ?
    `).run(
      name.trim(),
      email?.trim() || null,
      phone?.trim() || null,
      id
    );

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Teacher not found."
      });
    }

    res.json({
      message: "Teacher updated successfully."
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "A teacher with this email already exists."
      });
    }

    res.status(500).json({
      message: "Error updating teacher.",
      error: error.message
    });
  }
};

// DELETE a teacher
const deleteTeacher = (req, res) => {
  try {
    const { id } = req.params;

    const result = db.prepare(`
      DELETE FROM teachers WHERE id = ?
    `).run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Teacher not found."
      });
    }

    res.json({
      message: "Teacher deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting teacher.",
      error: error.message
    });
  }
};

module.exports = {
  getTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher
};
