
import { useState } from "react";

function AttendanceReports() {
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


async function fetchMonthlyReport() {
  try {
    setLoading(true);
    setError("");

    const response = await fetch(
      `http://192.168.100.19:5000/api/attendance/monthly-report?month=${month}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to retrieve monthly report");
    }

    const data = await response.json();

    setReports(data);
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}


function exportToCSV() {
  if (reports.length === 0) {
    setError("Generate a report before exporting.");
    return;
  }

  const headers = [
    "Student",
    "Admission Number",
    "Present",
    "Absent",
    "Late",
    "Total Days",
    "Attendance Percentage",
  ];

  const rows = reports.map((student) => [
    student.name,
    student.admission_number,
    student.present,
    student.absent,
    student.late,
    student.total_days,
    `${student.attendance_percentage}%`,
  ]);

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `attendance-report-${month}.csv`;

  link.click();

  URL.revokeObjectURL(url);
}


  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800">
        Monthly Attendance Reports
      </h1>

      <p className="text-slate-500 mt-2">
        View student attendance summaries by month.
      </p>


<div className="bg-white rounded-xl border border-slate-200 p-5 mt-6">

  <div className="flex flex-col sm:flex-row gap-4 sm:items-end">

    <div className="flex-1">
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Select Month
      </label>

      <input
        type="month"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
      />
    </div>

    <button
      onClick={fetchMonthlyReport}
      disabled={loading || !month}
      className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white px-5 py-3 rounded-lg font-medium"
    >
      {loading ? "Generating..." : "Generate Report"}
    </button>


<button
  onClick={exportToCSV}
  disabled={reports.length === 0}
  className="bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white px-5 py-3 rounded-lg font-medium"
>
  Export CSV
</button>


  </div>

  {error && (
    <p className="text-red-500 mt-4">{error}</p>
  )}

</div>


{/* Monthly Report Table */}
<div className="bg-white rounded-xl border border-slate-200 mt-6 overflow-hidden">

  <div className="p-5 border-b border-slate-200">
    <h2 className="text-lg font-bold text-slate-800">
      Student Attendance Summary
    </h2>

    <p className="text-sm text-slate-500 mt-1">
      Report for {month}
    </p>
  </div>

  {loading ? (
    <p className="p-6 text-center text-slate-500">
      Generating report...
    </p>
  ) : reports.length === 0 ? (
    <p className="p-6 text-center text-slate-500">
      No report available. Select a month and generate a report.
    </p>
  ) : (

    <div className="overflow-x-auto">
      <table className="w-full text-left">

        <thead className="bg-slate-50 text-slate-600 text-sm">
          <tr>
            <th className="p-4">Student</th>
            <th className="p-4">Admission No.</th>
            <th className="p-4">Present</th>
            <th className="p-4">Absent</th>
            <th className="p-4">Late</th>
            <th className="p-4">Total Days</th>
            <th className="p-4">Attendance %</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {reports.map((student) => (
            <tr key={student.id} className="text-sm">

              <td className="p-4 font-medium text-slate-800">
                {student.name}
              </td>

              <td className="p-4">
                {student.admission_number}
              </td>

              <td className="p-4 text-green-600">
                {student.present}
              </td>

              <td className="p-4 text-red-600">
                {student.absent}
              </td>

              <td className="p-4 text-orange-600">
                {student.late}
              </td>

              <td className="p-4">
                {student.total_days}
              </td>

              <td className="p-4 font-semibold">
                {student.attendance_percentage}%
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>

  )}

</div>


    </div>
  );
}

export default AttendanceReports;
