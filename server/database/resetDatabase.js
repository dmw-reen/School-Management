
const db = require("./db");

try {
  const resetDatabase = db.transaction(() => {
    // Delete dependent records first
    db.prepare("DELETE FROM student_class_history").run();
    db.prepare("DELETE FROM attendance").run();
    db.prepare("DELETE FROM fees").run();
    db.prepare("DELETE FROM class_subjects").run();
    db.prepare("DELETE FROM class_teachers").run();
    db.prepare("DELETE FROM teacher_subjects").run();

    // Delete main records
    db.prepare("DELETE FROM students").run();
    db.prepare("DELETE FROM classes").run();
    db.prepare("DELETE FROM teachers").run();
    db.prepare("DELETE FROM subjects").run();
    db.prepare("DELETE FROM users").run();
    db.prepare("DELETE FROM school_settings").run();
    db.prepare("DELETE FROM academic_years").run();

    // Reset auto-increment counters
    db.prepare(`
      DELETE FROM sqlite_sequence
      WHERE name IN (
        'students',
        'classes',
        'teachers',
        'subjects',
        'class_subjects',
        'class_teachers',
        'attendance',
        'fees',
        'student_class_history',
        'users',
        'academic_years'
      )
    `).run();

    // Restore the current academic year
    db.prepare(`
      INSERT INTO academic_years
        (year, start_date, end_date, is_current)
      VALUES (?, ?, ?, ?)
    `).run(2026, "2026-01-01", "2026-12-31", 1);
  });

  resetDatabase();

  console.log("Database records cleared successfully.");
  console.log("Academic year 2026 restored.");

} catch (error) {
  console.error("Database reset failed:", error);
} finally {
  db.close();
}