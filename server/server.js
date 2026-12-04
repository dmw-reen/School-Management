
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./database/db");
const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const studentRoutes = require("./routes/studentRoutes");
const classRoutes = require("./routes/classRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const feeRoutes = require("./routes/feeRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const activityRoutes = require("./routes/activityRoutes");
const userRoutes = require("./routes/userRoutes");
const schoolSettingsRoutes = require("./routes/schoolSettingsRoutes");
const schoolLogoRoutes = require("./routes/schoolLogoRoutes");
const academicYearRoutes = require("./routes/academicYearRoutes");
const promotionRoutes = require("./routes/promotionRoutes");
const classTeacherRoutes = require("./routes/classTeacherRoutes");
const classSubjectRoutes = require("./routes/classSubjectRoutes");
const teacherSubjectRoutes = require("./routes/teacherSubjectRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//Routes
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/users", userRoutes);
app.use("/api/school-settings", schoolSettingsRoutes);
app.use("/api/school-logo", schoolLogoRoutes);
app.use("/api/academic-years", academicYearRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/class-teachers", classTeacherRoutes);
app.use("/api/class-subjects", classSubjectRoutes);
app.use("/api/teacher-subjects", teacherSubjectRoutes); 

// Test route
app.get("/", (req, res) => {
  res.send("School Management API is running!");
});

// Database test route
app.get("/api/health", (req, res) => {
  try {
    const result = db.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'"
    ).get();

    res.json({
      message: "Database connected successfully!",
      usersTableExists: Boolean(result),
    });
  } catch (error) {
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});