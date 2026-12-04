
import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";

function Students() {
  const user = JSON.parse(localStorage.getItem("user"));

const canManageStudents = ["admin", "receptionist"].includes(user?.role);
 const [students, setStudents] = useState([]);
 const [feeBalances, setFeeBalances] = useState([]);
 const [classes, setClasses] = useState([]);
 const [currentYear, setCurrentYear] = useState(null);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
  async function fetchStudents() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/students",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to retrieve students.");
      }

      const data = await response.json();

      const formattedStudents = data.map((student) => ({
  ...student,
  admissionNo: student.admission_number,
  className: student.class_name || "Not assigned",
  academicYear: student.academic_year || "N/A",
}));

      setStudents(formattedStudents);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  fetchStudents();
}, []);

useEffect(() => {
  async function fetchFeeBalances() {
    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user"));

      if (!["admin", "accountant", "receptionist"].includes(user?.role)) {
        return;
      }

      const response = await fetch(
        "http://192.168.100.19:5000/api/fees/balances",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to retrieve fee balances.");
      }

      const data = await response.json();
      setFeeBalances(data);
    } catch (error) {
      console.error(error.message);
    }
  }

  fetchFeeBalances();

  window.addEventListener("feesUpdated", fetchFeeBalances);

  return () => {
    window.removeEventListener("feesUpdated", fetchFeeBalances);
  };
}, []);

useEffect(() => {
  async function fetchClasses() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/classes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to retrieve classes.");
      }

      const data = await response.json();
      setClasses(data);

    } catch (error) {
      console.error(error.message);
    }
  }

  fetchClasses();
}, []);

useEffect(() => {
  async function fetchCurrentYear() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/academic-years/current",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to retrieve current academic year.");
      }

      const data = await response.json();
      setCurrentYear(data);
    } catch (error) {
      setError(error.message);
    }
  }

  fetchCurrentYear();
}, []);

  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("current");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

 const [formData, setFormData] = useState({
  name: "",
  class_id: "",
  expected_fees: "",
});

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      class_id: "",
      expected_fees: "",  
    });

    setEditingId(null);
    setShowForm(false);
  };

  // Add or update student
 
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");
const studentData = {
  name: formData.name,
  email: null,
  phone: null,
  class_id: Number(formData.class_id),
  expected_fees: Number(formData.expected_fees) || 0,
};

if (editingId) {
  studentData.admission_number = formData.admissionNo;
}
    const url = editingId
      ? `http://192.168.100.19:5000/api/students/${editingId}`
      : "http://192.168.100.19:5000/api/students";

    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(studentData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save student.");
    }

    // Retrieve the updated student list
    const studentsResponse = await fetch(
      "http://192.168.100.19:5000/api/students",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!studentsResponse.ok) {
      throw new Error("Student saved, but failed to refresh the list.");
    }

    const studentsData = await studentsResponse.json();
    console.log("Updated students from backend:", studentsData);console.table(
  studentsData.map((student) => ({
    name: student.name,
    class_id: student.class_id,
    class_name: student.class_name,
  }))
);
    setStudents(
  studentsData.map((student) => ({
    ...student,
    admissionNo: student.admission_number,
    class_id: String(student.class_id || ""),
    className: student.class_name || "Not assigned",
  }))
);
    resetForm();

  } catch (error) {
    alert(error.message);
  }
};


  // Edit student
  const handleEdit = (student) => {
    setFormData({
      name: student.name,
      admissionNo: student.admissionNo,
      class_id: student.class_id,
      expected_fees: student.expected_fees ?? 0,
    });

    setEditingId(student.id);
    setShowForm(true);
  };

  // Delete student
  
const handleDelete = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this student?"
  );

  if (!confirmed) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://192.168.100.19:5000/api/students/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete student.");
    }

    setStudents(
      students.filter((student) => student.id !== id)
    );

  } catch (error) {
    alert(error.message);
  }
};


  // Search students
 const filteredStudents = students.filter((student) => {
  const matchesSearch =
    `${student.name} ${student.admissionNo} ${student.className}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesYear =
    selectedYear === "all" ||
    (selectedYear === "current"
      ? Number(student.academicYear) === Number(currentYear?.year)
      : Number(student.academicYear) === Number(selectedYear));

  return matchesSearch && matchesYear;
});

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Students
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Manage registered students.
          </p>
        </div>

{canManageStudents && (
  <button
    onClick={() => {
      resetForm();
      setShowForm(true);
    }}
    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
  >
    <Plus size={18} />
    Add Student
  </button>
)}

      </div>

      {/* Registration Form */}
     {showForm && canManageStudents && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-lg font-bold text-slate-800">
              {editingId ? "Edit Student" : "Register Student"}
            </h2>

            <button onClick={resetForm}>
              <X size={20} />
            </button>

          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >

            {/* Student Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Student Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter student name"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            {/* Class */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Class
              </label>

             <select
  name="class_id"
  value={formData.class_id}
  onChange={handleChange}
  required
  className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
>
  <option value="" disabled selected hidden>
    Select class
  </option>

  {classes
  .filter((classItem) =>
    Number(classItem.academic_year) === Number(currentYear?.year) ||
    (editingId && Number(classItem.id) === Number(formData.class_id))
  )
  .map((classItem) => (
    <option key={classItem.id} value={classItem.id}>
      {classItem.name} {classItem.stream}
    </option>
  ))}
</select>
               
            </div>

              {/* Expected Fees */}
<div>
  <label className="block text-sm font-medium mb-2">
    Expected Fees (KSh)
  </label>

  <input
    type="number"
    name="expected_fees"
    value={formData.expected_fees}
    onChange={handleChange}
    min="0"
    step="1"
    required
    placeholder="Enter expected fees"
    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
  />
</div>

            <div className="md:col-span-3 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                {editingId ? "Update Student" : "Save Student"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="border border-slate-300 px-5 py-2 rounded-lg"
              >
                Cancel
              </button>

            </div>

          </form>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-5">

        <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3">

          <Search size={19} className="text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students or admission numbers..."
            className="w-full py-3 outline-none text-sm"
          />

        </div>

      </div>

{/* Academic Year Filter */}
      <div className="mt-4">
  <label className="block text-sm font-medium text-slate-600 mb-2">
    Academic Year
  </label>

  <select
    value={selectedYear}
    onChange={(e) => setSelectedYear(e.target.value)}
    className="w-full md:w-64 border border-slate-300 rounded-lg p-3 outline-blue-500"
  >
    <option value="current">
      Current Year ({currentYear?.year || "Loading..."})
    </option>

    <option value="all">All Academic Years</option>

    {[...new Set(
      students
        .map((student) => student.academicYear)
        .filter((year) => year !== "N/A")
    )]
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
  </select>
</div>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Admission No.</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Class</th>
              <th className="p-4">Academic Year</th>
              <th className="p-4">Registration Date</th>
              <th className="p-4">Expected Fees (KSh)</th>
              <th className="p-4">Total Paid (KSh)</th>
<th className="p-4">Outstanding (KSh)</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredStudents.map((student) => (
              <tr key={student.id} className="text-sm">

                <td className="p-4 font-medium">
                  {student.admissionNo}
                </td>

                <td className="p-4">
                  {student.name}
                </td>

                <td className="p-4">
                  {student.className}
                </td>

                <td className="p-4">
  {student.academicYear}
</td>

                <td className="p-4">
  {student.created_at
    ? new Date(student.created_at + "Z").toLocaleDateString("en-KE")
    : "N/A"}
</td>

                <td className="p-4 font-medium">
  KSh {Number(student.expected_fees || 0).toLocaleString("en-KE")}
</td>

{/* Total Paid */}
<td className="p-4 font-medium">
  KSh {Number(
    feeBalances.find(
      (item) => item.student_id === student.id
    )?.total_paid || 0
  ).toLocaleString("en-KE")}
</td>

{/* Outstanding Balance */}
<td className="p-4 font-medium">
  KSh {Number(
    feeBalances.find(
      (item) => item.student_id === student.id
    )?.balance || 0
  ).toLocaleString("en-KE")}
</td>

{/* Actions */ }
                <td className="p-4">
  {canManageStudents ? (
    <div className="flex items-center gap-3">

      <button
        onClick={() => handleEdit(student)}
        className="text-blue-600"
        aria-label={`Edit ${student.name}`}
      >
        <Pencil size={18} />
      </button>

      <button
        onClick={() => handleDelete(student.id)}
        className="text-red-500"
        aria-label={`Delete ${student.name}`}
      >
        <Trash2 size={18} />
      </button>

    </div>
  ) : (
    <span className="text-slate-400 text-xs">View only</span>
  )}
</td>

              </tr>
            ))}

            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan="8" className="p-8 text-center text-slate-500">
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

export default Students;
