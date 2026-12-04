import { useState, useEffect } from "react";
import {
  Users,
  Search,
  GraduationCap,
  School
} from "lucide-react";

function ClassStudents() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [currentYear, setCurrentYear] = useState(null);
  const [classData, setClassData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [teachers, setTeachers] = useState([]);
const [selectedTeacher, setSelectedTeacher] = useState("");
const [savingTeacher, setSavingTeacher] = useState(false);
const [assignmentMessage, setAssignmentMessage] = useState("");

const user = JSON.parse(localStorage.getItem("user"));
const isAdmin = user?.role === "admin";

  const API = "http://192.168.100.19:5000/api";
  const token = localStorage.getItem("token");

  // Assign or change class teacher
const handleAssignTeacher = async () => {
  if (!selectedTeacher) {
    setAssignmentMessage("Please select a teacher.");
    return;
  }

  setSavingTeacher(true);
  setAssignmentMessage("");
  setError("");

  try {
    const response = await fetch(`${API}/class-teachers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        class_id: Number(selectedClass),
        teacher_id: Number(selectedTeacher)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to assign teacher.");
    }

    setAssignmentMessage(data.message);

    // Refresh class information
    const refreshResponse = await fetch(
      `${API}/students/class/${selectedClass}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!refreshResponse.ok) {
      throw new Error("Teacher assigned, but class information could not refresh.");
    }

    const refreshedData = await refreshResponse.json();
    setClassData(refreshedData);

  } catch (error) {
    setError(error.message);
  } finally {
    setSavingTeacher(false);
  }
};

// Fetch current academic year
useEffect(() => {
  fetch(`${API}/academic-years/current`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load current academic year.");
      return res.json();
    })
    .then(data => setCurrentYear(data))
    .catch(() => setError("Could not load current academic year."));
}, []);

  // Fetch available classes
useEffect(() => {
  fetch(`${API}/classes`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load classes.");
      return res.json();
    })
    .then(data => setClasses(data))
    .catch(() => setError("Could not load classes."));
}, []);

  // Fetch available teachers
useEffect(() => {
  if (!isAdmin) return;

  fetch(`${API}/teachers`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load teachers.");
      return res.json();
    })
    .then(data => setTeachers(data))
    .catch(error => {
      console.error("Could not load teachers:", error);
    });
}, []);

// Fetch selected class details and students
useEffect(() => {
  if (!selectedClass) return;

  setLoading(true);
  setError("");

  fetch(`${API}/students/class/${selectedClass}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load class students.");
      return res.json();
    })
        .then(data => {
      setClassData(data);
      setSelectedTeacher(
        data.classInfo.teacher_id
          ? String(data.classInfo.teacher_id)
          : ""
      );
    })
    .catch(() => {
      setError("Could not load students for this class.");
    })
    .finally(() => {
      setLoading(false);
    });

}, [selectedClass]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Class Students
        </h1>
        <p className="text-gray-500">
          View students and their class teacher.
        </p>
      </div>

      {/* Error Message */}
{error && (
  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
    {error}
  </div>
)}

{/* Loading Message */}
{loading && (
  <p className="text-sm text-blue-600">
    Loading class information...
  </p>
)}

     {/* Class Selection */}
<div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Select Class
  </label>

  <select
    value={selectedClass}
    onChange={(e) => {
      setSelectedClass(e.target.value);
      setClassData(null);
      setError("");
    }}
    className="w-full md:w-1/2 border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
  >
    <option value="" disabled selected hidden>
      Choose a class
    </option>

  {classes
  .filter(
    (cls) =>
      Number(cls.academic_year) === Number(currentYear?.year)
  )
  .map((cls) => (
    <option key={cls.id} value={cls.id}>
      {cls.name} - {cls.stream || "No stream"}
    </option>
  ))}
  </select>
</div>

{/* Class Information */}
{classData && (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

    {/* Class Details */}
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-3">
        <School className="text-blue-600" size={24} />
        <h2 className="font-semibold text-gray-700">
          Class Details
        </h2>
      </div>

      <p className="text-xl font-bold text-gray-800">
        {classData.classInfo.name}
      </p>

      <p className="text-gray-500">
        Stream: {classData.classInfo.stream || "N/A"}
      </p>

      <p className="text-gray-500">
        Academic Year: {classData.classInfo.academic_year}
      </p>
    </div>

    {/* Class Teacher */}
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-3">
        <GraduationCap className="text-purple-600" size={24} />
        <h2 className="font-semibold text-gray-700">
          Class Teacher
        </h2>
      </div>

      <p className="text-xl font-bold text-gray-800">
        {classData.classInfo.class_teacher || "Not assigned"}
      </p>

      <p className="text-gray-500">
        {classData.classInfo.teacher_email || "No email"}
      </p>

      <p className="text-gray-500">
  {classData.classInfo.teacher_phone || "No phone"}
</p>

     {isAdmin &&
 Number(classData.classInfo.academic_year) === Number(currentYear?.year) && (
  <div className="mt-4 space-y-3">
    <label className="block text-sm font-medium text-gray-700">
      Assign Class Teacher
    </label>

    <select
      value={selectedTeacher}
      onChange={(e) => {
        setSelectedTeacher(e.target.value);
        setAssignmentMessage("");
      }}
      className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="" disabled selected hidden>
        Select a teacher
      </option>

      {teachers.map((teacher) => (
        <option key={teacher.id} value={teacher.id}>
          {teacher.name}
        </option>
      ))}
    </select>
  </div>
)}

{isAdmin &&
  Number(classData.classInfo.academic_year) === Number(currentYear?.year) && (
  <div className="mt-3 space-y-2">
    <button
      onClick={handleAssignTeacher}
      disabled={!selectedTeacher || savingTeacher}
      className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
    >
      {savingTeacher
        ? "Saving..."
        : classData.classInfo.class_teacher
          ? "Change Teacher"
          : "Assign Teacher"}
    </button>

    {assignmentMessage && (
      <p className="text-sm text-green-600">
        {assignmentMessage}
      </p>
    )}
  </div>
)}

    </div>

    {/* Student Count */}
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-3">
        <Users className="text-green-600" size={24} />
        <h2 className="font-semibold text-gray-700">
          Total Students
        </h2>
      </div>

      <p className="text-3xl font-bold text-gray-800">
        {classData.totalStudents}
      </p>

      <p className="text-gray-500">
        Students in this class
      </p>
    </div>

  </div>
)}

{/* Student Search */}
{classData && (
  <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Student List
        </h2>

        <p className="text-sm text-gray-500">
          Students enrolled in this class.
        </p>
      </div>

      <div className="relative w-full md:w-80">
        <Search
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search by name or admission number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

    </div>
  </div>
)}

{/* Students Table */}
{classData && (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

    {loading ? (
      <p className="p-6 text-center text-gray-500">
        Loading students...
      </p>
    ) : classData.students.filter((student) =>
        `${student.name} ${student.admission_number}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      ).length === 0 ? (

      <p className="p-6 text-center text-gray-500">
        No students found in this class.
      </p>

    ) : (

      <div className="overflow-x-auto">
        <table className="w-full text-left">

          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 text-sm font-semibold text-gray-600">
                #
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Student Name
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Admission Number
              </th>

            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {classData.students
              .filter((student) =>
                `${student.name} ${student.admission_number}`
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase())
              )
              .map((student, index) => (

                <tr key={student.id} className="hover:bg-gray-50">

                  <td className="p-4 text-sm text-gray-500">
                    {index + 1}
                  </td>

                  <td className="p-4 text-sm font-medium text-gray-800">
                    {student.name}
                  </td>

                  <td className="p-4 text-sm text-gray-600">
                    {student.admission_number}
                  </td>

                </tr>
              ))}
          </tbody>

        </table>
      </div>
    )}
  </div>
)}

    </div>
  );
}

export default ClassStudents;