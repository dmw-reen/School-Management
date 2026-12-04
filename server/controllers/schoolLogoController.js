const db = require("../database/db");
const fs = require("fs");
const path = require("path");

const uploadSchoolLogo = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a school logo.",
      });
    }

    const settings = db.prepare(
      "SELECT logo FROM school_settings WHERE id = 1"
    ).get();

    const oldLogo = settings?.logo;

    const logo = `/uploads/school-logo/${req.file.filename}`;

    db.prepare(`
      INSERT INTO school_settings (id, name, logo)
      VALUES (1, 'My School', ?)
      ON CONFLICT(id) DO UPDATE SET logo = excluded.logo
    `).run(logo);

    // Delete previous logo
    if (oldLogo?.startsWith("/uploads/school-logo/")) {
      const filename = path.basename(oldLogo);
      const oldPath = path.join(
        __dirname,
        "../uploads/school-logo",
        filename
      );

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    res.json({
      message: "School logo uploaded successfully.",
      logo,
    });

  } catch (error) {
    console.error("School logo upload error:", error);

    res.status(500).json({
      message: "Could not upload school logo.",
    });
  }
};

const removeSchoolLogo = (req, res) => {
  try {
    const settings = db.prepare(
      "SELECT logo FROM school_settings WHERE id = 1"
    ).get();

    const oldLogo = settings?.logo;

    db.prepare(
      "UPDATE school_settings SET logo = NULL WHERE id = 1"
    ).run();

    if (oldLogo?.startsWith("/uploads/school-logo/")) {
      const filename = path.basename(oldLogo);
      const oldPath = path.join(
        __dirname,
        "../uploads/school-logo",
        filename
      );

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    res.json({
      message: "School logo removed successfully.",
    });

  } catch (error) {
    console.error("School logo removal error:", error);

    res.status(500).json({
      message: "Could not remove school logo.",
    });
  }
};

module.exports = {
  uploadSchoolLogo,
  removeSchoolLogo,
};
