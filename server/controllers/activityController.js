const db = require("../database/db");

// Get recent school activities
function getRecentActivities(req, res) {
  try {
    const activities = db.prepare(`
      SELECT
        'Student Registered' AS activity,
        name AS description,
        created_at
      FROM students

      UNION ALL

      SELECT
        'Teacher Added' AS activity,
        name AS description,
        created_at
      FROM teachers

      UNION ALL

      SELECT
        'Class Created' AS activity,
        name AS description,
        created_at
      FROM classes

      UNION ALL

      SELECT
        'Subject Added' AS activity,
        name AS description,
        created_at
      FROM subjects

      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    res.json(activities);

  } catch (error) {
    console.error("Recent activities error:", error);

    res.status(500).json({
      message: "Failed to retrieve recent activities.",
    });
  }
}

module.exports = {
  getRecentActivities,
};