const db = require("../database/db");

// Get attendance records for a date
const getAttendance = (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Attendance date is required",
      });
    }

    const attendance = db.prepare(`
      SELECT
        attendance.id,
        attendance.student_id,
        attendance.date,
        attendance.status,
        attendance.remarks,
        students.name,
        students.admission_number
      FROM attendance
      JOIN students
        ON attendance.student_id = students.id
      WHERE attendance.date = ?
      ORDER BY students.name
    `).all(date);

    res.json(attendance);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve attendance",
    });
  }
};


const getMonthlyAttendanceReport = (req, res) => {
  try {
    const { month } = req.query;

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        message: "A valid month is required (YYYY-MM).",
      });
    }

    const report = db.prepare(`
      SELECT
        students.id,
        students.name,
        students.admission_number,

        SUM(CASE WHEN attendance.status = 'Present'
          THEN 1 ELSE 0 END) AS present,

        SUM(CASE WHEN attendance.status = 'Absent'
          THEN 1 ELSE 0 END) AS absent,

        SUM(CASE WHEN attendance.status = 'Late'
          THEN 1 ELSE 0 END) AS late,

        COUNT(attendance.id) AS total_days,

        CASE
          WHEN COUNT(attendance.id) = 0 THEN 0
          ELSE ROUND(
            100.0 * SUM(
              CASE WHEN attendance.status = 'Present'
              THEN 1 ELSE 0 END
            ) / COUNT(attendance.id), 2
          )
        END AS attendance_percentage

      FROM students

      LEFT JOIN attendance
        ON students.id = attendance.student_id
        AND strftime('%Y-%m', attendance.date) = ?

      GROUP BY students.id
      ORDER BY students.name
    `).all(month);

    return res.json(report);

  } catch (error) {
    console.error("Monthly attendance report error:", error);

    return res.status(500).json({
      message: "Failed to generate monthly attendance report.",
    });
  }
};


// Save or update attendance records
// Save or update attendance records
const saveAttendance = (req, res) => {
  try {
    const { records } = req.body;

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        message: "Attendance records are required."
      });
    }

    const currentYear = db.prepare(`
      SELECT year, start_date, end_date
      FROM academic_years
      WHERE is_current = 1
    `).get();

    if (!currentYear) {
      return res.status(400).json({
        message: "No current academic year is configured."
      });
    }

    const getStudent = db.prepare(`
      SELECT students.id, classes.academic_year
      FROM students
      LEFT JOIN classes ON students.class_id = classes.id
      WHERE students.id = ?
    `);

    const insertAttendance = db.prepare(`
      INSERT INTO attendance (student_id, date, status, remarks)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(student_id, date)
      DO UPDATE SET
        status = excluded.status,
        remarks = excluded.remarks
    `);

    const saveMany = db.transaction((items) => {
      for (const record of items) {
        const { student_id, date, status, remarks = null } = record;

        if (
          !Number.isInteger(student_id) ||
          !date ||
          !["Present", "Absent", "Late"].includes(status)
        ) {
          throw new Error("Invalid attendance record.");
        }

        if (
          date < currentYear.start_date ||
          date > currentYear.end_date
        ) {
          throw new Error(
            "Attendance can only be recorded within the current academic year."
          );
        }

        const student = getStudent.get(student_id);

        if (!student) {
          throw new Error("Student not found.");
        }

        if (
          Number(student.academic_year) !== Number(currentYear.year)
        ) {
          throw new Error(
            "Attendance can only be recorded for students in the current academic year."
          );
        }

        insertAttendance.run(student_id, date, status, remarks);
      }
    });

    saveMany(records);

    res.json({
      message: "Attendance saved successfully."
    });

  } catch (error) {
    console.error("Save attendance error:", error);

    res.status(400).json({
      message: error.message || "Failed to save attendance."
    });
  }
};

// Get today's attendance statistics
const getTodayAttendanceStats = (req, res) => {
  try {
    const stats = db.prepare(`
      SELECT
        COUNT(*) AS totalMarked,

        SUM(CASE WHEN status = 'Present'
          THEN 1 ELSE 0 END) AS present,

        SUM(CASE WHEN status = 'Absent'
          THEN 1 ELSE 0 END) AS absent,

        SUM(CASE WHEN status = 'Late'
          THEN 1 ELSE 0 END) AS late

      FROM attendance
      WHERE date = ?
    `).get(new Date().toISOString().split("T")[0]);

    const attendancePercentage = stats.totalMarked === 0
      ? 0
      : Math.round(
          (stats.present / stats.totalMarked) * 100
        );

    return res.json({
      ...stats,
      attendancePercentage,
    });

  } catch (error) {
    console.error("Today's attendance statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve attendance statistics.",
    });
  }
};

module.exports = {
  getAttendance,
  saveAttendance,
   getMonthlyAttendanceReport,
   getTodayAttendanceStats,
};