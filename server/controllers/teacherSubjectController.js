const db = require("../database/db");

// Get all teacher-subject assignments
function getTeacherSubjects(req, res) {
  try {
    const assignments = db.prepare(`
      SELECT
        teacher_subjects.teacher_id,
        teacher_subjects.subject_id,
        teachers.name AS teacher_name,
        subjects.name AS subject_name,
        subjects.code AS subject_code
      FROM teacher_subjects
      JOIN teachers
        ON teacher_subjects.teacher_id = teachers.id
      JOIN subjects
        ON teacher_subjects.subject_id = subjects.id
      ORDER BY teachers.name ASC, subjects.name ASC
    `).all();

    return res.json(assignments);

  } catch (error) {
    console.error("Get teacher subjects error:", error);

    return res.status(500).json({
      message: "Failed to retrieve teacher-subject assignments."
    });
  }
}

// Assign a subject to a teacher
function assignTeacherSubject(req, res) {
  try {
    const { teacher_id, subject_id } = req.body;

    if (!teacher_id || !subject_id) {
      return res.status(400).json({
        message: "Teacher and subject are required."
      });
    }

    const teacher = db.prepare(`
      SELECT id FROM teachers WHERE id = ?
    `).get(teacher_id);

    const subject = db.prepare(`
      SELECT id FROM subjects WHERE id = ?
    `).get(subject_id);

    if (!teacher || !subject) {
      return res.status(404).json({
        message: "Teacher or subject not found."
      });
    }

    db.prepare(`
      INSERT INTO teacher_subjects (teacher_id, subject_id)
      VALUES (?, ?)
    `).run(teacher_id, subject_id);

    return res.status(201).json({
      message: "Subject assigned to teacher successfully."
    });

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
      return res.status(409).json({
        message: "This subject is already assigned to this teacher."
      });
    }

    console.error("Assign teacher subject error:", error);

    return res.status(500).json({
      message: "Failed to assign subject to teacher."
    });
  }
}

// Update a teacher-subject assignment
function updateTeacherSubject(req, res) {
  try {
    const { teacher_id, subject_id } = req.params;
    const {
      new_teacher_id,
      new_subject_id
    } = req.body;

    if (!new_teacher_id || !new_subject_id) {
      return res.status(400).json({
        message: "Teacher and subject are required."
      });
    }

    const assignment = db.prepare(`
      SELECT *
      FROM teacher_subjects
      WHERE teacher_id = ? AND subject_id = ?
    `).get(teacher_id, subject_id);

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found."
      });
    }

    const teacher = db.prepare(`
      SELECT id FROM teachers WHERE id = ?
    `).get(new_teacher_id);

    const subject = db.prepare(`
      SELECT id FROM subjects WHERE id = ?
    `).get(new_subject_id);

    if (!teacher || !subject) {
      return res.status(404).json({
        message: "Teacher or subject not found."
      });
    }

    const classAssignment = db.prepare(`
      SELECT id
      FROM class_subjects
      WHERE teacher_id = ? AND subject_id = ?
      LIMIT 1
    `).get(teacher_id, subject_id);

    if (classAssignment) {
      return res.status(409).json({
        message: "This assignment is already used by a class. Remove the class assignment first."
      });
    }

    db.prepare(`
      UPDATE teacher_subjects
      SET teacher_id = ?, subject_id = ?
      WHERE teacher_id = ? AND subject_id = ?
    `).run(
      new_teacher_id,
      new_subject_id,
      teacher_id,
      subject_id
    );

    return res.json({
      message: "Teacher-subject assignment updated successfully."
    });

  } catch (error) {
    if (
      error.code === "SQLITE_CONSTRAINT_PRIMARYKEY" ||
      error.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res.status(409).json({
        message: "This teacher-subject assignment already exists."
      });
    }

    console.error("Update teacher subject error:", error);

    return res.status(500).json({
      message: "Failed to update teacher-subject assignment."
    });
  }
}

// Remove a subject from a teacher
function deleteTeacherSubject(req, res) {
  try {
    const { teacher_id, subject_id } = req.params;

    const assignment = db.prepare(`
      SELECT teacher_id, subject_id
      FROM teacher_subjects
      WHERE teacher_id = ? AND subject_id = ?
    `).get(teacher_id, subject_id);

    if (!assignment) {
      return res.status(404).json({
        message: "Teacher-subject assignment not found."
      });
    }

    const classAssignment = db.prepare(`
      SELECT id
      FROM class_subjects
      WHERE teacher_id = ? AND subject_id = ?
      LIMIT 1
    `).get(teacher_id, subject_id);

    if (classAssignment) {
      return res.status(409).json({
        message: "This teacher is assigned to this subject in a class. Remove the class assignment first."
      });
    }

    db.prepare(`
      DELETE FROM teacher_subjects
      WHERE teacher_id = ? AND subject_id = ?
    `).run(teacher_id, subject_id);

    return res.json({
      message: "Teacher-subject assignment removed successfully."
    });

  } catch (error) {
    console.error("Delete teacher subject error:", error);

    return res.status(500).json({
      message: "Failed to remove teacher-subject assignment."
    });
  }
}

module.exports = {
  getTeacherSubjects,
  assignTeacherSubject,
  updateTeacherSubject,
  deleteTeacherSubject
};

