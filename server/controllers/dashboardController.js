const db = require("../database/db");

// Get dashboard statistics
function getDashboardStats(req, res) {
  try {
    const totalStudents = db.prepare(`
      SELECT COUNT(*) AS total FROM students
    `).get().total;

    const totalTeachers = db.prepare(`
      SELECT COUNT(*) AS total FROM teachers
    `).get().total;

    const totalClasses = db.prepare(`
      SELECT COUNT(*) AS total FROM classes
    `).get().total;

    const totalSubjects = db.prepare(`
      SELECT COUNT(*) AS total FROM subjects
    `).get().total;

    return res.json({
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve dashboard statistics.",
    });
  }
}

// Get student enrollment statistics
function getStudentEnrollment(req, res) {
  try {
    const enrollment = db.prepare(`
      WITH RECURSIVE months(month_start) AS (
        SELECT date('now', 'start of month', '-5 months')

        UNION ALL

        SELECT date(month_start, '+1 month')
        FROM months
        WHERE month_start < date('now', 'start of month')
      )

      SELECT
        strftime('%Y-%m', months.month_start) AS month,
        COUNT(students.id) AS total

      FROM months

      LEFT JOIN students
        ON strftime('%Y-%m', students.created_at) =
           strftime('%Y-%m', months.month_start)

      GROUP BY months.month_start
      ORDER BY months.month_start
    `).all();

    return res.json(enrollment);

  } catch (error) {
    console.error("Student enrollment error:", error);

    return res.status(500).json({
      message: "Failed to retrieve student enrollment statistics.",
    });
  }
}

module.exports = {
  getDashboardStats,
    getStudentEnrollment,
};