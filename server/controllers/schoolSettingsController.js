const db = require("../database/db");

// Get school settings
const getSchoolSettings = (req, res) => {
  try {
    const settings = db.prepare(
      "SELECT * FROM school_settings WHERE id = 1"
    ).get();

    res.json(settings || {
      name: "My School",
      email: "",
      phone: "",
      address: "",
      motto: "",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not fetch school settings.",
    });
  }
};

// Update school settings
const updateSchoolSettings = (req, res) => {
  try {
    const { name, email, phone, address, motto } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "School name is required.",
      });
    }

    db.prepare(`
      INSERT INTO school_settings
        (id, name, email, phone, address, motto, updated_at)
      VALUES
        (1, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        email = excluded.email,
        phone = excluded.phone,
        address = excluded.address,
        motto = excluded.motto,
        updated_at = CURRENT_TIMESTAMP
    `).run(
      name.trim(),
      email || "",
      phone || "",
      address || "",
      motto || ""
    );

    res.json({
      message: "School information updated successfully.",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not update school settings.",
    });
  }
};

module.exports = {
  getSchoolSettings,
  updateSchoolSettings,
};