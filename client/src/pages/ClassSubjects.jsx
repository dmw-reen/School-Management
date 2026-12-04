import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";

function ClassSubjects() {
  const API = "http://192.168.100.19:5000/api";
  const token = localStorage.getItem("token");

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");

  const [editingAssignment, setEditingAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

    // Fetch classes, subjects, teachers and assignments
  const fetchData = async () => {
    try {
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [
        classesRes,
        subjectsRes,
        teachersRes,
        assignmentsRes,
      ] = await Promise.all([
        fetch(`${API}/classes`, { headers }),
        fetch(`${API}/subjects`, { headers }),
        fetch(`${API}/teachers`, { headers }),
        fetch(`${API}/class-subjects`, { headers }),
      ]);

      if (
        !classesRes.ok ||
        !subjectsRes.ok ||
        !teachersRes.ok ||
        !assignmentsRes.ok
      ) {
        throw new Error("Failed to load class-subject data.");
      }

      const [
        classesData,
        subjectsData,
        teachersData,
        assignmentsData,
      ] = await Promise.all([
        classesRes.json(),
        subjectsRes.json(),
        teachersRes.json(),
        assignmentsRes.json(),
      ]);

      setClasses(classesData);
      setSubjects(subjectsData);
      setTeachers(teachersData);
      setAssignments(assignmentsData);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

    // Assign a subject to a class
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/class-subjects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          class_id: Number(classId),
          subject_id: Number(subjectId),
          teacher_id: teacherId ? Number(teacherId) : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to assign subject.");
      }

      setSuccess(data.message);
      setClassId("");
      setSubjectId("");
      setTeacherId("");

      await fetchData();

    } catch (error) {
      setError(error.message);
    }
  };

    // Update an existing class-subject assignment
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API}/class-subjects/${editingAssignment.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subject_id: Number(subjectId),
            teacher_id: teacherId ? Number(teacherId) : null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update assignment.");
      }

      setSuccess(data.message);
      setEditingAssignment(null);
      setClassId("");
      setSubjectId("");
      setTeacherId("");

      await fetchData();

    } catch (error) {
      setError(error.message);
    }
  };

    // Select an assignment for editing
  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setClassId(String(assignment.class_id));
    setSubjectId(String(assignment.subject_id));
    setTeacherId(
      assignment.teacher_id ? String(assignment.teacher_id) : ""
    );

    setError("");
    setSuccess("");
  };

    // Remove a subject assignment
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this subject assignment?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API}/class-subjects/${id}`,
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

      setSuccess(data.message);
      await fetchData();

    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

     if (loading) {
    return <p className="p-6 text-slate-600">Loading class subjects...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800">
        Class Subjects
      </h1>

      <p className="text-slate-500 mt-1">
        Assign subjects and teachers to classes.
      </p>

      {error && (
        <div className="mt-4 bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 bg-green-100 text-green-700 p-3 rounded-lg">
          {success}
        </div>
      )}

      {/* Assignment Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm mt-6">
        <h2 className="text-lg font-semibold mb-4">
          {editingAssignment
            ? "Edit Class-Subject Assignment"
            : "Assign Subject to Class"}
        </h2>

        <form
          onSubmit={editingAssignment ? handleUpdate : handleSubmit}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            required
            disabled={!!editingAssignment}
            className="border rounded-lg p-3"
          >
            <option value="" disabled selected hidden>
              Select Class
            </option>
            {classes.map((classItem) => (
              <option key={classItem.id} value={classItem.id}>
                {classItem.name} {classItem.stream} ({classItem.academic_year})
              </option>
            ))}
          </select>

          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            required
            className="border rounded-lg p-3"
          >
            <option value="" disabled selected hidden>
              Select Subject
            </option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} ({subject.code})
              </option>
            ))}
          </select>

          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="border rounded-lg p-3"
          >
            <option value="" disabled selected hidden>
              Select Teacher (Optional)
            </option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
          >
            {editingAssignment ? "Update Assignment" : "Assign Subject"}
          </button>

          {editingAssignment && (
            <button
              type="button"
              onClick={() => {
                setEditingAssignment(null);
                setClassId("");
                setSubjectId("");
                setTeacherId("");
                setError("");
                setSuccess("");
              }}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          )}
        </form>
      </div>

            {/* Class Subjects Table */}
      <div className="bg-white rounded-xl shadow-sm mt-6 overflow-x-auto">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Assigned Subjects
          </h2>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Class</th>
              <th className="p-4">Academic Year</th>
              <th className="p-4">Subject</th>
              <th className="p-4">Teacher</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="p-6 text-center text-slate-500"
                >
                  No class-subject assignments found.
                </td>
              </tr>
            ) : (
              assignments.map((assignment) => (
                <tr
                  key={assignment.id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="p-4">
                    {assignment.class_name} {assignment.stream}
                  </td>

                  <td className="p-4">
                    {assignment.academic_year}
                  </td>

                  <td className="p-4">
                    {assignment.subject_name} ({assignment.subject_code})
                  </td>

                  <td className="p-4">
                    {assignment.teacher_name || "Not assigned"}
                  </td>

                  <td className="p-4 whitespace-nowrap">
                    <button
                      onClick={() => handleEdit(assignment)}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                      title="Edit assignment"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(assignment.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Remove assignment"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );

}

export default ClassSubjects;
