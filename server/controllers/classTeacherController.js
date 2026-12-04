const db = require("../database/db");

// Get class teacher assignments
function getClassTeachers(req, res) {
  try {
    const assignments = db.prepare(`
      SELECT
        class_teachers.id,
        class_teachers.class_id,
        class_teachers.teacher_id,
        teachers.name AS teacher_name,
        teachers.email AS teacher_email,
        teachers.phone AS teacher_phone,
        classes.name AS class_name,
        classes.stream,
        classes.academic_year
      FROM class_teachers
      JOIN teachers ON class_teachers.teacher_id = teachers.id
      JOIN classes ON class_teachers.class_id = classes.id
      ORDER BY classes.academic_year DESC, classes.name
    `).all();

    res.json(assignments);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve class teachers."
    });
  }
}

// Assign a teacher to a class
function assignClassTeacher(req, res) {
  try {
    const { class_id, teacher_id } = req.body;

    if (!class_id || !teacher_id) {
      return res.status(400).json({
        message: "Class and teacher are required."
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
        message: "Previous academic year class teachers cannot be changed."
      });
    }

    const teacherExists = db.prepare(`
      SELECT id FROM teachers WHERE id = ?
    `).get(teacher_id);

 if (!teacherExists) {
  return res.status(404).json({
    message: "Teacher not found."
  });
}

    db.prepare(`
      INSERT INTO class_teachers (class_id, teacher_id)
      VALUES (?, ?)
      ON CONFLICT(class_id)
      DO UPDATE SET
        teacher_id = excluded.teacher_id,
        assigned_at = CURRENT_TIMESTAMP
    `).run(class_id, teacher_id);

    res.json({
      message: "Class teacher assigned successfully."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to assign class teacher."
    });
  }
}

module.exports = {
  getClassTeachers,
  assignClassTeacher
};