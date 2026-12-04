const db = require("../database/db");

// Get all class-subject assignments
function getClassSubjects(req, res) {
  try {
    const assignments = db.prepare(`
      SELECT
        class_subjects.id,
        class_subjects.class_id,
        class_subjects.subject_id,
        class_subjects.teacher_id,
        classes.name AS class_name,
        classes.stream,
        classes.academic_year,
        subjects.name AS subject_name,
        subjects.code AS subject_code,
        teachers.name AS teacher_name
      FROM class_subjects
      JOIN classes
        ON class_subjects.class_id = classes.id
      JOIN subjects
        ON class_subjects.subject_id = subjects.id
      LEFT JOIN teachers
        ON class_subjects.teacher_id = teachers.id
      ORDER BY
        classes.academic_year DESC,
        classes.name ASC,
        subjects.name ASC
    `).all();

    return res.json(assignments);

  } catch (error) {
    console.error("Get class subjects error:", error);

    return res.status(500).json({
      message: "Failed to retrieve class-subject assignments."
    });
  }
}

// Assign a subject and teacher to a class
function assignClassSubject(req, res) {
  try {
    const { class_id, subject_id, teacher_id } = req.body;

    if (!class_id || !subject_id) {
      return res.status(400).json({
        message: "Class and subject are required."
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

    const classExists = db.prepare(`
      SELECT id, academic_year
      FROM classes
      WHERE id = ?
    `).get(class_id);

    if (!classExists) {
      return res.status(404).json({
        message: "Class not found."
      });
    }

    if (classExists.academic_year !== currentYear.year) {
      return res.status(403).json({
        message: "Previous academic year class assignments cannot be changed."
      });
    }

    const subjectExists = db.prepare(`
      SELECT id
      FROM subjects
      WHERE id = ?
    `).get(subject_id);

    if (!subjectExists) {
      return res.status(404).json({
        message: "Subject not found."
      });
    }

    if (teacher_id) {
      const teacherSubject = db.prepare(`
        SELECT teacher_id
        FROM teacher_subjects
        WHERE teacher_id = ? AND subject_id = ?
      `).get(teacher_id, subject_id);

      if (!teacherSubject) {
        return res.status(400).json({
          message: "This teacher is not assigned to the selected subject."
        });
      }
    }

    db.prepare(`
      INSERT INTO class_subjects (
        class_id,
        subject_id,
        teacher_id
      )
      VALUES (?, ?, ?)
    `).run(class_id, subject_id, teacher_id || null);

    return res.status(201).json({
      message: "Subject assigned to class successfully."
    });

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This subject is already assigned to this class."
      });
    }

    console.error("Assign class subject error:", error);

    return res.status(500).json({
      message: "Failed to assign subject to class."
    });
  }
}

// Update a class-subject assignment
function updateClassSubject(req, res) {
  try {
    const { id } = req.params;
    const { subject_id, teacher_id } = req.body;

    if (!subject_id) {
      return res.status(400).json({
        message: "Subject is required."
      });
    }

    const assignment = db.prepare(`
      SELECT
        class_subjects.id,
        class_subjects.class_id,
        classes.academic_year
      FROM class_subjects
      JOIN classes
        ON class_subjects.class_id = classes.id
      WHERE class_subjects.id = ?
    `).get(id);

    if (!assignment) {
      return res.status(404).json({
        message: "Class-subject assignment not found."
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

    if (assignment.academic_year !== currentYear.year) {
      return res.status(403).json({
        message: "Previous academic year assignments cannot be changed."
      });
    }

    const subjectExists = db.prepare(`
      SELECT id
      FROM subjects
      WHERE id = ?
    `).get(subject_id);

    if (!subjectExists) {
      return res.status(404).json({
        message: "Subject not found."
      });
    }

    if (teacher_id) {
      const teacherSubject = db.prepare(`
        SELECT teacher_id
        FROM teacher_subjects
        WHERE teacher_id = ? AND subject_id = ?
      `).get(teacher_id, subject_id);

      if (!teacherSubject) {
        return res.status(400).json({
          message: "This teacher is not assigned to the selected subject."
        });
      }
    }

    db.prepare(`
      UPDATE class_subjects
      SET subject_id = ?, teacher_id = ?
      WHERE id = ?
    `).run(subject_id, teacher_id || null, id);

    return res.json({
      message: "Class-subject assignment updated successfully."
    });

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This subject is already assigned to this class."
      });
    }

    console.error("Update class subject error:", error);

    return res.status(500).json({
      message: "Failed to update class-subject assignment."
    });
  }
}

// Remove a subject from a class
function deleteClassSubject(req, res) {
  try {
    const { id } = req.params;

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

    const assignment = db.prepare(`
      SELECT
        class_subjects.id,
        classes.academic_year
      FROM class_subjects
      JOIN classes
        ON class_subjects.class_id = classes.id
      WHERE class_subjects.id = ?
    `).get(id);

    if (!assignment) {
      return res.status(404).json({
        message: "Class-subject assignment not found."
      });
    }

    if (assignment.academic_year !== currentYear.year) {
      return res.status(403).json({
        message: "Previous academic year assignments cannot be deleted."
      });
    }

    db.prepare(`
      DELETE FROM class_subjects
      WHERE id = ?
    `).run(id);

    return res.json({
      message: "Subject assignment removed successfully."
    });

  } catch (error) {
    console.error("Delete class subject error:", error);

    return res.status(500).json({
      message: "Failed to remove subject assignment."
    });
  }
}

module.exports = {
  getClassSubjects,
  assignClassSubject,
  updateClassSubject,
  deleteClassSubject
};