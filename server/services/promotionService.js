const db = require("../database/db");

function promoteAcademicYear(fromYear, toYear) {
  if (Number(toYear) <= Number(fromYear)) {
    throw new Error("The new academic year must be later than the previous year.");
  }

  const progression = {
    "Form 1": "Form 2",
    "Form 2": "Form 3",
    "Form 3": "Form 4"
  };

  const sourceClasses = db.prepare(`
    SELECT id, name, stream
    FROM classes
    WHERE academic_year = ?
      AND name IN ('Form 1', 'Form 2', 'Form 3', 'Form 4')
  `).all(Number(fromYear));

  const academicYearDates = db.prepare(`
  SELECT start_date, end_date
  FROM academic_years
  WHERE year = ?
`).get(Number(fromYear));

if (!academicYearDates) {
  throw new Error(`Academic year ${fromYear} was not found.`);
}

const insertHistory = db.prepare(`
  INSERT INTO student_class_history
    (student_id, class_id, academic_year, start_date, end_date)
  VALUES (?, ?, ?, ?, ?)
`);

  const updateStudent = db.prepare(`
    UPDATE students
    SET class_id = ?
    WHERE id = ?
  `);

  const graduateStudent = db.prepare(`
    UPDATE students
    SET graduated = 1
    WHERE id = ?
  `);

  let promoted = 0;
  let graduated = 0;

  for (const sourceClass of sourceClasses) {
    const students = db.prepare(`
      SELECT id
      FROM students
      WHERE class_id = ?
        AND graduated = 0
    `).all(sourceClass.id);

    const isGraduating = sourceClass.name === "Form 4";
    const nextClassName = progression[sourceClass.name];

    let destinationClass = null;

    if (!isGraduating) {
      destinationClass = db.prepare(`
        SELECT id
        FROM classes
        WHERE name = ?
          AND stream = ?
          AND academic_year = ?
      `).get(
        nextClassName,
        sourceClass.stream,
        Number(toYear)
      );

      if (!destinationClass) {
        throw new Error(
          `${nextClassName} (${sourceClass.stream}) for ${toYear} does not exist.`
        );
      }
    }

    for (const student of students) {
      const existingHistory = db.prepare(`
        SELECT id
        FROM student_class_history
        WHERE student_id = ?
          AND academic_year = ?
      `).get(student.id, Number(fromYear));

      if (existingHistory) {
        throw new Error(
          `Student ID ${student.id} has already been processed for ${fromYear}.`
        );
      }
insertHistory.run(
  student.id,
  sourceClass.id,
  Number(fromYear),
  academicYearDates.start_date,
  academicYearDates.end_date
);

      if (isGraduating) {
        graduateStudent.run(student.id);
        graduated++;
      } else {
        updateStudent.run(destinationClass.id, student.id);
        promoted++;
      }
    }
  }

  return { promoted, graduated };
}

module.exports = { promoteAcademicYear };