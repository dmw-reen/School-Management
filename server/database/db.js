
const Database = require("better-sqlite3");
const path = require("path");

// Connect to the database
const db = new Database(
  process.env.DB_PATH || path.join(__dirname, "school.db")
);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create database tables
db.exec(`

  -- 1. USERS
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    token_version INTEGER NOT NULL DEFAULT 0,
    profile_picture TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 2. CLASSES
  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    stream TEXT NOT NULL DEFAULT '',
    academic_year INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (name, stream, academic_year)
  );

  -- 3. STUDENTS
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    admission_number TEXT UNIQUE NOT NULL,
    email TEXT,
    phone TEXT,
    class_id INTEGER,
    expected_fees INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id)
  );

  -- 4. TEACHERS
  CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 5. SUBJECTS
  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 6. TEACHER SUBJECTS
  CREATE TABLE IF NOT EXISTS teacher_subjects (
    teacher_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    PRIMARY KEY (teacher_id, subject_id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
  );

  -- 7. CLASS SUBJECTS
  CREATE TABLE IF NOT EXISTS class_subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    teacher_id INTEGER,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id, subject_id)
      REFERENCES teacher_subjects(teacher_id, subject_id),
    UNIQUE (class_id, subject_id)
  );

    -- 8. CLASS TEACHERS
  CREATE TABLE IF NOT EXISTS class_teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL UNIQUE,
    teacher_id INTEGER NOT NULL,
    assigned_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
  );

  -- 9. ATTENDANCE
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL
      CHECK (status IN ('Present', 'Absent', 'Late')),
    remarks TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    UNIQUE (student_id, date)
  );

  -- 10. FEES
  CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    payment_date TEXT NOT NULL,
    payment_method TEXT NOT NULL
      CHECK (payment_method IN ('M-Pesa', 'Bank', 'Cash')),
    reference_number TEXT UNIQUE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id)
  );

  -- 11. SCHOOL SETTINGS
  CREATE TABLE IF NOT EXISTS school_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    motto TEXT,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 12. STUDENT CLASS HISTORY
  CREATE TABLE IF NOT EXISTS student_class_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    class_id INTEGER NOT NULL,
    academic_year INTEGER NOT NULL,
    start_date TEXT,
    end_date TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (class_id) REFERENCES classes(id),
    UNIQUE (student_id, academic_year)
  );

    -- 13. ACADEMIC YEARS
CREATE TABLE IF NOT EXISTS academic_years (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL UNIQUE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_current INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

// Add graduation tracking to existing students
const existingStudentColumns = db.prepare(`
  PRAGMA table_info(students)
`).all();

if (!existingStudentColumns.some(column => column.name === "graduated")) {
  db.exec(`
    ALTER TABLE students
    ADD COLUMN graduated INTEGER NOT NULL DEFAULT 0
  `);
}

// Migrate academic year dates
const academicYearColumns = db.prepare(`
  PRAGMA table_info(academic_years)
`).all();

if (!academicYearColumns.some(column => column.name === "start_date")) {
  db.exec(`
    ALTER TABLE academic_years
    ADD COLUMN start_date TEXT
  `);
}

if (!academicYearColumns.some(column => column.name === "end_date")) {
  db.exec(`
    ALTER TABLE academic_years
    ADD COLUMN end_date TEXT
  `);
}

// Set dates for existing academic years
db.exec(`
  UPDATE academic_years
  SET
    start_date = COALESCE(start_date, year || '-01-01'),
    end_date = COALESCE(end_date, year || '-12-31')
`);

// Ensure only one academic year can be current
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_one_current_academic_year
  ON academic_years(is_current)
  WHERE is_current = 1;
`);

// Initialize the current academic year without overwriting existing settings
const initializeAcademicYear = db.transaction(() => {
  const currentYear = db.prepare(`
    SELECT id FROM academic_years WHERE is_current = 1
  `).get();

  if (!currentYear) {
    const year2026 = db.prepare(`
      SELECT id FROM academic_years WHERE year = 2026
    `).get();

    if (year2026) {
      db.prepare(`
        UPDATE academic_years SET is_current = 1 WHERE year = 2026
      `).run();
    } else {
      db.prepare(`
  INSERT INTO academic_years
    (year, start_date, end_date, is_current)
  VALUES (2026, '2026-01-01', '2026-12-31', 1)
      `).run();
    }
  }
});

initializeAcademicYear();

// Migrate existing users table
let userColumns = db.prepare(
  "PRAGMA table_info(users)"
).all();

if (!userColumns.some(column => column.name === "name")) {
  db.exec("ALTER TABLE users ADD COLUMN name TEXT NOT NULL DEFAULT ''");
}

if (!userColumns.some(column => column.name === "token_version")) {
  db.exec("ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0");
}

if (!userColumns.some(column => column.name === "created_at")) {
  db.exec("ALTER TABLE users ADD COLUMN created_at TEXT");
}

if (!userColumns.some(column => column.name === "profile_picture")) {
  db.exec("ALTER TABLE users ADD COLUMN profile_picture TEXT");
}

// Fill missing user creation dates
db.prepare(`
  UPDATE users
  SET created_at = CURRENT_TIMESTAMP
  WHERE created_at IS NULL
`).run();

// Migrate existing students table
const studentColumns = db.prepare(
  "PRAGMA table_info(students)"
).all();

// Migrate school_settings table
const schoolSettingsColumns = db.prepare(
  "PRAGMA table_info(school_settings)"
).all();

if (!schoolSettingsColumns.some(column => column.name === "logo")) {
  db.exec(
    "ALTER TABLE school_settings ADD COLUMN logo TEXT"
  );
}

if (!studentColumns.some(column => column.name === "expected_fees")) {
  db.exec(
    "ALTER TABLE students ADD COLUMN expected_fees INTEGER NOT NULL DEFAULT 0"
  );
}

module.exports = db;
