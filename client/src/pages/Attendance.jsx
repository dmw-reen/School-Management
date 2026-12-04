
import { useState, useEffect } from "react";
import { Search } from "lucide-react";

function Attendance() {
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

 const [students, setStudents] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [saving, setSaving] = useState(false);
const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [history, setHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
const [showHistory, setShowHistory] = useState(false);
const [historyError, setHistoryError] = useState("");

 
useEffect(() => {
  const fetchAttendance = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const [studentsResponse, attendanceResponse] =
        await Promise.all([
          fetch("http://192.168.100.19:5000/api/students", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(
            `http://192.168.100.19:5000/api/attendance?date=${date}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          ),
        ]);

      if (!studentsResponse.ok || !attendanceResponse.ok) {
        throw new Error("Failed to fetch attendance data");
      }

      const studentsData = await studentsResponse.json();
      const attendanceData = await attendanceResponse.json();

      const attendanceMap = new Map(
        attendanceData.map((record) => [
          record.student_id,
          record,
        ])
      );

      setStudents(
        studentsData.map((student) => {
          const record = attendanceMap.get(student.id);

          return {
            ...student,
            admissionNo: student.admission_number,
            status: record ? record.status : "",
          };
        })
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchAttendance();
}, [date]);


  // Update attendance status
 function updateAttendance(id, status) {
  setStudents((prev) =>
    prev.map((student) =>
      student.id === id ? { ...student, status } : student
    )
  );
}



async function handleSaveAttendance() {
  try {
    setError("");
    setSuccess("");

    if (students.length === 0) {
      setError("No students available.");
      return;
    }

    if (students.some((student) => !student.status)) {
      setError("Please record attendance for every student before saving.");
      return;
    }

    setSaving(true);

    const records = students.map((student) => ({
      student_id: student.id,
      date: date,
      status: student.status,
      remarks: null,
    }));

    const response = await fetch("http://192.168.100.19:5000/api/attendance", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ records }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save attendance");
    }

    setSuccess("Attendance saved successfully!");
  } catch (error) {
    setError(error.message);
  } finally {
    setSaving(false);
  }
}


async function fetchAttendanceHistory() {
  try {
    setHistoryLoading(true);
    setHistoryError("");

    const response = await fetch(
      `http://192.168.100.19:5000/api/attendance?date=${date}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to retrieve attendance history");
    }

    const data = await response.json();

    setHistory(data);
    setShowHistory(true);
  } catch (error) {
    setHistoryError(error.message);
  } finally {
    setHistoryLoading(false);
  }
}


  // Search students
  
const filteredStudents = students.filter((student) => {
  const matchesSearch = `${student.name} ${student.admissionNo}`
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesStatus =
    statusFilter === "All" || student.status === statusFilter;

  return matchesSearch && matchesStatus;
});

  // Attendance statistics
  const present = students.filter(
    (student) => student.status === "Present"
  ).length;

  const notRecorded = students.filter(
  (student) => !student.status
).length;

  const absent = students.filter(
    (student) => student.status === "Absent"
  ).length;

  const late = students.filter(
    (student) => student.status === "Late"
  ).length;

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Attendance
        </h1>

        <p className="text-slate-500 text-sm mt-1">
          Record and manage student attendance.
        </p>
      </div>

    {/* Success Message */}
{success && (
  <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
    {success}
  </div>
)}

{/* Error Message */}
{error && (
  <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
    {error}
  </div>
)}

{/* Attendance Date */}
<div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Attendance Date
      </label>

      <input
        type="date"
        value={date}
        onChange={(e) => {
  setDate(e.target.value);
  setHistory([]);
  setHistoryError("");
  setShowHistory(false);
}}
        className="w-full sm:w-auto border border-slate-300 rounded-lg p-3 outline-blue-500"
      />
    </div>


<div className="flex flex-col sm:flex-row gap-3">

  <button
    onClick={fetchAttendanceHistory}
    disabled={loading || historyLoading}
    className="bg-slate-600 hover:bg-slate-700 disabled:bg-slate-400 text-white px-5 py-3 rounded-lg font-medium"
  >
    {historyLoading ? "Loading History..." : "View History"}
  </button>

  <button
    onClick={handleSaveAttendance}
    disabled={loading || saving || students.length === 0}
    className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white px-5 py-3 rounded-lg font-medium"
  >
    {saving ? "Saving..." : "Save Attendance"}
  </button>

</div>

  </div>

</div>


      {/* Attendance Statistics */}
     <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">Present</p>
          <h3 className="text-2xl font-bold text-green-600 mt-1">
            {present}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">Absent</p>
          <h3 className="text-2xl font-bold text-red-600 mt-1">
            {absent}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">Late</p>
          <h3 className="text-2xl font-bold text-yellow-600 mt-1">
            {late}
          </h3>
        </div>


<div className="bg-white p-5 rounded-xl border border-slate-200">
  <p className="text-slate-500 text-sm">Not Recorded</p>
  <h3 className="text-2xl font-bold text-slate-600 mt-1">
    {notRecorded}
  </h3>
</div>


      </div>

   
{/* Search and Filters */}
<div className="bg-white p-4 rounded-xl border border-slate-200 mb-5">

  <div className="flex flex-col sm:flex-row gap-4">

    {/* Search */}
    <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3 flex-1">

      <Search size={19} className="text-slate-400" />

      <input
        type="text"
        placeholder="Search students..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full py-3 outline-none text-sm"
      />

    </div>

    {/* Attendance Filter */}
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className="border border-slate-200 rounded-lg px-3 py-3 text-sm outline-blue-500"
    >
      <option value="All">All Students</option>
      <option value="Present">Present</option>
      <option value="Absent">Absent</option>
      <option value="Late">Late</option>
      <option value="">Not recorded</option>
    </select>

  </div>

</div>


{/* Attendance History */}
{showHistory && (
  <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">

    <div className="flex items-center justify-between mb-5">

      <div>
        <h2 className="text-lg font-bold text-slate-800">
          Attendance History
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Saved records for {date}
        </p>
      </div>

      <button
        onClick={() => setShowHistory(false)}
        className="text-slate-500 hover:text-red-600 font-medium"
      >
        Close
      </button>

    </div>

    {historyError && (
      <p className="text-red-500 mb-3">{historyError}</p>
    )}

    {historyLoading ? (
      <p className="text-center py-4 text-slate-500">
        Loading history...
      </p>
    ) : history.length === 0 ? (
      <p className="text-center py-6 text-slate-500">
        No attendance records found for this date.
      </p>
    ) : (

      <div className="overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Admission No.</th>
              <th className="p-4">Status</th>
              <th className="p-4">Remarks</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {history.map((record) => (
              <tr key={record.id} className="text-sm">

                <td className="p-4 font-medium">
                  {record.name}
                </td>

                <td className="p-4">
                  {record.admission_number}
                </td>

                <td className="p-4">
                  {record.status}
                </td>

                <td className="p-4">
                  {record.remarks || "—"}
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>
    )}

  </div>
)}


      {/* Student Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        {loading && (
  <p className="text-center py-4 text-gray-500">
    Loading students...
  </p>
)}

{error && (
  <p className="text-center py-4 text-red-500">
    {error}
  </p>
)}

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Admission No.</th>
              <th className="p-4">Attendance Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredStudents.map((student) => (
              <tr key={student.id} className="text-sm">

                <td className="p-4 font-medium">
                  {student.name}
                </td>

                <td className="p-4">
                  {student.admissionNo}
                </td>

                <td className="p-4">
                 
<select
  value={student.status}
  onChange={(e) =>
    updateAttendance(student.id, e.target.value)
  }
  className="border border-slate-300 rounded-lg p-2 outline-blue-500"
>
  <option value="">Not recorded</option>
  <option value="Present">Present</option>
  <option value="Absent">Absent</option>
  <option value="Late">Late</option>
</select>

                </td>

              </tr>
            ))}

           {!loading && !error && filteredStudents.length === 0 && (
              <tr>
                <td colSpan="3" className="p-8 text-center text-slate-500">
                  No students found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredStudents.length} of {students.length} students
      </p>

    </div>
  );
}

export default Attendance;
