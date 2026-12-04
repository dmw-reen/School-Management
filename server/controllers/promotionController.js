const db = require("../database/db");

// Preview students eligible for promotion
function previewPromotion(req, res) {
  try {
    const { fromYear, toYear } = req.query;

    if (
      !Number.isInteger(Number(fromYear)) ||
      !Number.isInteger(Number(toYear)) ||
      Number(toYear) <= Number(fromYear)
    ) {
      return res.status(400).json({
        message: "Please provide valid academic years."
      });
    }

    const currentCalendarYear = new Date().getFullYear();

if (Number(toYear) > currentCalendarYear) {
  return res.status(400).json({
    message: `You cannot preview promotions into an academic year beyond ${currentCalendarYear}.`
  });
}

    const students = db.prepare(`
      SELECT
        students.id,
        students.name,
        students.admission_number,
        classes.name AS current_class,
        classes.stream,
        next_class.id AS next_class_id,
        next_class.name AS next_class
      FROM students
      JOIN classes ON students.class_id = classes.id

      LEFT JOIN classes AS next_class
        ON next_class.name = CASE classes.name
          WHEN 'Form 1' THEN 'Form 2'
          WHEN 'Form 2' THEN 'Form 3'
          WHEN 'Form 3' THEN 'Form 4'
          ELSE NULL
        END
        AND next_class.stream = classes.stream
        AND next_class.academic_year = ?

      WHERE classes.academic_year = ?
      ORDER BY classes.name, students.name
    `).all(
      Number(toYear),
      Number(fromYear)
    );

    const results = students.map((student) => {
  const isGraduating = student.current_class === "Form 4";

  return {
    ...student,
    eligible: isGraduating || Boolean(student.next_class_id),
    action: isGraduating ? "Graduate" : "Promote",
    reason: isGraduating
      ? "Ready for graduation"
      : student.next_class_id
        ? "Ready for promotion"
        : "Next-year class not created"
  };
});
    const groupedResults = Object.values(
  results.reduce((groups, student) => {
    const key = `${student.current_class}-${student.stream}`;

    if (!groups[key]) {
      groups[key] = {
        current_class: student.current_class,
        stream: student.stream,
        totalStudents: 0,
        eligibleStudents: 0,
        students: []
      };
    }

    groups[key].totalStudents++;

    if (student.eligible) {
      groups[key].eligibleStudents++;
    }

    groups[key].students.push(student);

    return groups;
  }, {})
);

res.json(groupedResults);

  } catch (error) {
    console.error("Promotion preview error:", error);

    res.status(500).json({
      message: "Failed to preview student promotions."
    });
  }
}

// Promote an entire class and stream
function promoteStudents(req, res) {
  try {
    const { fromYear, toYear, className, stream } = req.body;

    if (
      !Number.isInteger(Number(fromYear)) ||
      !Number.isInteger(Number(toYear)) ||
      Number(toYear) <= Number(fromYear) ||
      !className ||
      stream === undefined
    ) {
      return res.status(400).json({
        message: "Invalid promotion details."
      });
    }

    const currentCalendarYear = new Date().getFullYear();

if (Number(toYear) > currentCalendarYear) {
  return res.status(400).json({
    message: `You cannot promote students into an academic year beyond ${currentCalendarYear}.`
  });
}

    const progression = {
      "Form 1": "Form 2",
      "Form 2": "Form 3",
      "Form 3": "Form 4"
    };

    const nextClassName = progression[className];
    const isGraduating = className === "Form 4";

    if (!nextClassName && !isGraduating) {
      return res.status(400).json({
        message: "Invalid class for promotion."
      });
    }

    const sourceClass = db.prepare(`
      SELECT id FROM classes
      WHERE name = ?
        AND stream = ?
        AND academic_year = ?
    `).get(className, stream, Number(fromYear));

    if (!sourceClass) {
      return res.status(404).json({
        message: "Source class not found."
      });
    }

    let destinationClass = null;

    if (!isGraduating) {
      destinationClass = db.prepare(`
        SELECT id FROM classes
        WHERE name = ?
          AND stream = ?
          AND academic_year = ?
      `).get(nextClassName, stream, Number(toYear));

      if (!destinationClass) {
        return res.status(400).json({
          message: `${nextClassName} (${stream}) for ${toYear} does not exist.`
        });
      }
    }

    const students = db.prepare(`
      SELECT id, class_id
      FROM students
      WHERE class_id = ?
        AND graduated = 0
    `).all(sourceClass.id);

    if (students.length === 0) {
      return res.status(400).json({
        message: "There are no active students in this class."
      });
    }

    const promote = db.transaction(() => {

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
          student.class_id,
          Number(fromYear),
          academicYearDates.start_date,
          academicYearDates.end_date
        );

        if (isGraduating) {
          graduateStudent.run(student.id);
        } else {
          updateStudent.run(destinationClass.id, student.id);
        }
      }
    });

    promote();

    res.json({
      message: isGraduating
        ? `${students.length} student(s) graduated successfully.`
        : `${students.length} student(s) promoted successfully.`,
      processedStudents: students.length,
      action: isGraduating ? "graduated" : "promoted"
    });

  } catch (error) {
    console.error("Bulk promotion error:", error);

    res.status(400).json({
      message: error.message || "Failed to process students."
    });
  }
}


module.exports = {
  previewPromotion,
  promoteStudents
};