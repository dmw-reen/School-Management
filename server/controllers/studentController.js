
const db = require("../database/db");

console.log("Student controller loaded");

// Get all students
function getStudents(req, res) {
  try {
    const students = db.prepare(`
      SELECT 
        students.*,
        students.graduated,
        classes.name AS class_name,
        classes.stream,
        classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.graduated = 0
      ORDER BY students.id DESC
    `).all();

       res.json(students);
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ message: error.message });
  }
}

// Get one student
function getStudentById(req, res) {
  try {
    const student = db.prepare(`
      SELECT * FROM students WHERE id = ?
    `).get(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve student." });
  }
}

// Add a student
function addStudent(req, res) {
  try {
   const {
  name,
  email,
  phone,
  class_id,
  expected_fees
} = req.body;

const existingNumbers = db.prepare(`
  SELECT admission_number FROM students
`).all();

const highestNumber = existingNumbers.reduce((highest, student) => {
  const match = student.admission_number.match(/(\d+)$/);
  const number = match ? Number(match[1]) : 0;

  return Math.max(highest, number);
}, 0);

const admission_number = `ADM${String(highestNumber + 1).padStart(3, "0")}`;

   if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Student name is required."
      });
    }

    const result = db.prepare(`
      INSERT INTO students
      (name, admission_number, email, phone, class_id, expected_fees)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      admission_number.trim(),
      email || null,
      phone || null,
      class_id || null,
      expected_fees || 0  
    );

    res.status(201).json({
      message: "Student added successfully.",
      id: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Admission number already exists."
      });
    }

    res.status(500).json({ message: "Failed to add student." });
  }
}

// Update a student
function updateStudent(req, res) {
  try {
    const {
      name,
      email,
      phone,
      class_id,
      expected_fees
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Student name is required."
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

    const student = db.prepare(`
      SELECT students.id, classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.id = ?
    `).get(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found."
      });
    }

    if (
      Number(student.academic_year) !== Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Previous academic year student records cannot be edited."
      });
    }

    if (class_id) {
      const destinationClass = db.prepare(`
        SELECT academic_year
        FROM classes
        WHERE id = ?
      `).get(class_id);

      if (
        !destinationClass ||
        Number(destinationClass.academic_year) !== Number(currentYear.year)
      ) {
        return res.status(403).json({
          message: "Students can only be assigned to classes in the current academic year."
        });
      }
    }

    db.prepare(`
      UPDATE students
      SET name = ?,
          email = ?,
          phone = ?,
          class_id = ?,
          expected_fees = ?
      WHERE id = ?
    `).run(
      name.trim(),
      email || null,
      phone || null,
      class_id || null,
      expected_fees || 0,
      req.params.id
    );

    res.json({
      message: "Student updated successfully."
    });

  } catch (error) {
    console.error("Update student error:", error);

    res.status(500).json({
      message: "Failed to update student."
    });
  }
}

// Delete a student
function deleteStudent(req, res) {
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

    const student = db.prepare(`
      SELECT students.id, classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.id = ?
    `).get(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found."
      });
    }

    if (
      student.academic_year === null ||
      Number(student.academic_year) !== Number(currentYear.year)
    ) {
      return res.status(403).json({
        message: "Only students from the current academic year can be deleted."
      });
    }

    db.prepare(`
      DELETE FROM students
      WHERE id = ?
    `).run(req.params.id);

    res.json({
      message: "Student deleted successfully."
    });

  } catch (error) {
    console.error("Delete student error:", error);

    res.status(500).json({
      message: "Could not delete student. Check whether related records exist."
    });
  }
}

// Get students in a particular class
function getStudentsByClass(req, res) {
  try {
    const { classId } = req.params;

    const classInfo = db.prepare(`
      SELECT
        classes.id,
        classes.name,
        classes.stream,
        classes.academic_year,
        class_teachers.teacher_id AS teacher_id,
        teachers.name AS class_teacher,
        teachers.email AS teacher_email,
        teachers.phone AS teacher_phone
      FROM classes
      LEFT JOIN class_teachers
        ON classes.id = class_teachers.class_id
      LEFT JOIN teachers
        ON class_teachers.teacher_id = teachers.id
      WHERE classes.id = ?
    `).get(classId);

    if (!classInfo) {
      return res.status(404).json({
        message: "Class not found."
      });
    }

    const students = db.prepare(`
      SELECT
        id,
        name,
        admission_number,
        email,
        phone,
        expected_fees
      FROM students
      WHERE class_id = ?
      AND graduated = 0
      ORDER BY name ASC
    `).all(classId);

    res.json({
      classInfo,
      totalStudents: students.length,
      students
    });

  } catch (error) {
    console.error("Class students error:", error);

    res.status(500).json({
      message: "Failed to retrieve class students."
    });
  }
}

module.exports = {
  getStudents,
  getStudentById,
  addStudent,
  getStudentsByClass,
  updateStudent,
  deleteStudent
};
