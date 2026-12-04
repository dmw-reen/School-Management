
const db = require("../database/db");

// GET all subjects
const getSubjects = (req, res) => {
  try {
    const subjects = db.prepare(`
      SELECT * FROM subjects
      ORDER BY name ASC
    `).all();

    res.json(subjects);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving subjects.",
      error: error.message
    });
  }
};

// ADD a subject
const addSubject = (req, res) => {
  try {
    const { name, code, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        message: "Subject name and code are required."
      });
    }

    const result = db.prepare(`
      INSERT INTO subjects (name, code, description)
      VALUES (?, ?, ?)
    `).run(name.trim(), code.trim(), description || "");

    res.status(201).json({
      message: "Subject added successfully.",
      id: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "A subject with this code already exists."
      });
    }

    res.status(500).json({
      message: "Error adding subject.",
      error: error.message
    });
  }
};

// UPDATE a subject
const updateSubject = (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        message: "Subject name and code are required."
      });
    }

    const result = db.prepare(`
      UPDATE subjects
      SET name = ?, code = ?, description = ?
      WHERE id = ?
    `).run(name.trim(), code.trim(), description || "", id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Subject not found."
      });
    }

    res.json({
      message: "Subject updated successfully."
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "A subject with this code already exists."
      });
    }

    res.status(500).json({
      message: "Error updating subject.",
      error: error.message
    });
  }
};

// DELETE a subject
const deleteSubject = (req, res) => {
  try {
    const { id } = req.params;

    const result = db.prepare(`
      DELETE FROM subjects WHERE id = ?
    `).run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Subject not found."
      });
    }

    res.json({
      message: "Subject deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting subject.",
      error: error.message
    });
  }
};

module.exports = {
  getSubjects,
  addSubject,
  updateSubject,
  deleteSubject
};
