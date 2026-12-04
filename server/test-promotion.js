const path = require("path");

process.env.DB_PATH = path.join(
  __dirname,
  "database",
  "school-test.db"
);

const db = require("./database/db");
const { promoteAcademicYear } = require("./services/promotionService");

db.exec("BEGIN");

try {
  // Copy the classes into 2027, just as activation would.
  db.prepare(`
    INSERT OR IGNORE INTO classes (name, stream, academic_year)
    SELECT name, stream, ?
    FROM classes
    WHERE academic_year = ?
  `).run(2027, 2026);

  // Run the promotion.
  const result = promoteAcademicYear(2026, 2027);

  console.log("Promotion result:", result);

  // Inspect Angel and Victor.
  const students = db.prepare(`
    SELECT
      students.id,
      students.name,
      classes.name AS class_name,
      classes.stream,
      classes.academic_year,
      students.graduated
    FROM students
    LEFT JOIN classes ON students.class_id = classes.id
    WHERE students.id IN (12, 13)
  `).all();

  console.log("Student results:", students);

  const history = db.prepare(`
    SELECT student_id, academic_year, start_date, end_date
    FROM student_class_history
    WHERE student_id IN (12, 13)
    ORDER BY student_id, academic_year
  `).all();

  console.log("History results:", history);

} finally {
  // Undo every test change.
  db.exec("ROLLBACK");
  db.close();
  console.log("Test changes rolled back.");
}