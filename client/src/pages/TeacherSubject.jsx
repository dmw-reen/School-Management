
import { useState, useEffect } from "react";
import { Trash2, Pencil } from "lucide-react";

function TeacherSubjects() {
  const API = "http://192.168.100.19:5000/api";
  const token = localStorage.getItem("token");

  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [teacherId, setTeacherId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [editingAssignment, setEditingAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch teachers, subjects and existing assignments
  const fetchData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [teachersRes, subjectsRes, assignmentsRes] =
        await Promise.all([
          fetch(`${API}/teachers`, { headers }),
          fetch(`${API}/subjects`, { headers }),
          fetch(`${API}/teacher-subjects`, { headers }),
        ]);

      if (!teachersRes.ok || !subjectsRes.ok || !assignmentsRes.ok) {
        throw new Error("Failed to load assignment data.");
      }

      const [teachersData, subjectsData, assignmentsData] =
        await Promise.all([
          teachersRes.json(),
          subjectsRes.json(),
          assignmentsRes.json(),
        ]);

      setTeachers(teachersData);
      setSubjects(subjectsData);
      setAssignments(assignmentsData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Assign subject to teacher
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(`${API}/teacher-subjects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        teacher_id: Number(teacherId),
        subject_id: Number(subjectId),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to assign subject.");
    }

    setSuccess("Subject assigned successfully!");
    setError("");
    setTeacherId("");
    setSubjectId("");

    await fetchData();

  } catch (error) {
    setError(error.message);
    setSuccess("");
  }
};

// Update teacher-subject assignment
const handleUpdate = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
      `${API}/teacher-subjects/${editingAssignment.teacher_id}/${editingAssignment.subject_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          new_teacher_id: Number(teacherId),
          new_subject_id: Number(subjectId),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update assignment.");
    }

    setSuccess("Assignment updated successfully!");
    setError("");
    setEditingAssignment(null);
    setTeacherId("");
    setSubjectId("");

    await fetchData();

  } catch (error) {
    setError(error.message);
    setSuccess("");
  }
};

// Select assignment for editing
const handleEdit = (assignment) => {
  setEditingAssignment(assignment);
  setTeacherId(String(assignment.teacher_id));
  setSubjectId(String(assignment.subject_id));
  setSuccess("");
  setError("");
};

// Remove teacher-subject assignment
const handleDelete = async (teacherId, subjectId) => {
  if (!window.confirm("Remove this subject from the teacher?")) {
    return;
  }

  try {
    const response = await fetch(
      `${API}/teacher-subjects/${teacherId}/${subjectId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to remove assignment.");
    }

    setSuccess("Assignment removed successfully!");
    setError("");

    await fetchData();

  } catch (error) {
    setError(error.message);
    setSuccess("");
  }
};

 return (
  <div className="p-6">

    {/* Heading */}
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-slate-800">
        Teacher Subjects
      </h1>

      <p className="text-slate-500 text-sm mt-1">
        Manage the subjects each teacher is approved to teach.
      </p>
    </div>

    {/* Assignment Form */}
    <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

     <h2 className="text-lg font-bold text-slate-800 mb-5">
  {editingAssignment ? "Edit Teacher-Subject Assignment" : "Assign Subject to Teacher"}
</h2>

      <form className="grid grid-cols-1 md:grid-cols-3 gap-4" onSubmit={editingAssignment ? handleUpdate : handleSubmit}>

        {/* Teacher */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Select Teacher
          </label>

          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
          >
            <option value="" disabled selected hidden>
              Choose teacher
            </option>

            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Select Subject
          </label>

          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
          >
            <option value="" disabled selected hidden>
              Choose subject
            </option>

            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} ({subject.code})
              </option>
            ))}
          </select>
        </div>

        {/* Button */}
       <button
  type="submit"
  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
>
  {editingAssignment ? "Update Assignment" : "Assign Subject"}
</button>

{editingAssignment && (
  <button
    type="button"
    onClick={() => {
      setEditingAssignment(null);
      setTeacherId("");
      setSubjectId("");
      setError("");
      setSuccess("");
    }}
    className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-3 rounded-lg"
  >
    Cancel
  </button>
)}

      </form>
    </div>

    {error && (
      <p className="text-red-500 mb-4">{error}</p>
    )}

    {success && (
      <p className="text-green-600 mb-4">{success}</p>
    )}

    {/* Assigned Subjects Table */}
<div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

  <div className="p-5 border-b border-slate-200">
    <h2 className="text-lg font-bold text-slate-800">
      Assigned Subjects
    </h2>
  </div>

  {loading ? (
    <p className="text-center text-slate-500 p-6">
      Loading assignments...
    </p>
  ) : (
    <table className="w-full text-left">

      <thead className="bg-slate-50 text-slate-600 text-sm">
        <tr>
          <th className="p-4">Teacher</th>
          <th className="p-4">Subject</th>
          <th className="p-4">Subject Code</th>
          <th className="p-4">Action</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100">

        {assignments.map((assignment) => (
          <tr key={`${assignment.teacher_id}-${assignment.subject_id}`} className="text-sm">

            <td className="p-4 font-medium">
              {assignment.teacher_name}
            </td>

            <td className="p-4">
              {assignment.subject_name}
            </td>

            <td className="p-4">
              {assignment.subject_code}
            </td>

            <td className="p-4">

<button
  onClick={() => handleEdit(assignment)}
  className="text-blue-600 hover:text-blue-800 mr-3"
  title="Edit assignment"
>
  <Pencil size={18} />
</button>

              <button
               onClick={() => handleDelete(assignment.teacher_id, assignment.subject_id)}
                className="text-red-500"
                title="Remove assignment"
              >
                <Trash2 size={18} />
              </button>
            </td>

          </tr>
        ))}

        {!error && assignments.length === 0 && (
          <tr>
            <td colSpan="4" className="p-8 text-center text-slate-500">
              No teacher-subject assignments found.
            </td>
          </tr>
        )}

      </tbody>

    </table>
  )}
</div>

  </div>
);
}

export default TeacherSubjects;
