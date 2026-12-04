
import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";

function Subjects() {
  const [subjects, setSubjects] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

// Fetch subjects from the backend
useEffect(() => {
  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/subjects",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch subjects.");
      }

      setSubjects(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchSubjects();
}, []);

 const [formData, setFormData] = useState({
  name: "",
  code: "",
  description: "",
});

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Handle form inputs
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // Reset form
 function resetForm() {
  setFormData({
    name: "",
    code: "",
    description: "",
  });

  setEditingId(null);
  setShowForm(false);
}

  // Add or update subject
 // Add or update subject
async function handleSubmit(e) {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

    const url = editingId
      ? `http://192.168.100.19:5000/api/subjects/${editingId}`
      : "http://192.168.100.19:5000/api/subjects";

    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save subject.");
    }

    // Refresh subjects from database
    const refreshResponse = await fetch(
      "http://192.168.100.19:5000/api/subjects",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const refreshedSubjects = await refreshResponse.json();

    if (!refreshResponse.ok) {
      throw new Error("Subject saved, but refreshing the list failed.");
    }

    setSubjects(refreshedSubjects);
    setError("");
    resetForm();

  } catch (error) {
    setError(error.message);
  }
}

  // Edit subject
function handleEdit(subject) {
  setFormData({
    name: subject.name,
    code: subject.code,
    description: subject.description || "",
  });

  setEditingId(subject.id);
  setShowForm(true);
}

 // Delete subject
async function handleDelete(id) {
  if (window.confirm("Are you sure you want to delete this subject?")) {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://192.168.100.19:5000/api/subjects/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete subject.");
      }

      setSubjects((prevSubjects) =>
        prevSubjects.filter((subject) => subject.id !== id)
      );

      setError("");

    } catch (error) {
      setError(error.message);
    }
  }
}

  // Search subjects
  const filteredSubjects = subjects.filter((subject) =>
  `${subject.name} ${subject.code} ${subject.description || ""}`
    .toLowerCase()
    .includes(search.toLowerCase())
);

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Subjects
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Manage the subjects offered by your school.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          <Plus size={18} />
          Add Subject
        </button>

      </div>

      {/* Subject Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-lg font-bold text-slate-800">
              {editingId ? "Edit Subject" : "Add New Subject"}
            </h2>

            <button onClick={resetForm}>
              <X size={20} />
            </button>

          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >

            <div>
              <label className="block text-sm font-medium mb-2">
                Subject Name
              </label>

              <input
                type="text"
                name="name"
                placeholder="Enter subject name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Subject Code
              </label>

              <input
                type="text"
                name="code"
                placeholder="Enter subject code"
                value={formData.code}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

           <div>
  <label className="block text-sm font-medium mb-2">
    Description
  </label>

  <input
    type="text"
    name="description"
    placeholder="Enter subject description"
    value={formData.description}
    onChange={handleChange}
    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
  />
</div>

            <div className="md:col-span-3 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                {editingId ? "Update Subject" : "Save Subject"}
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
            placeholder="Search subjects..."
            className="w-full py-3 outline-none text-sm"
          />

        </div>

      </div>

      {loading && (
  <p className="text-center text-slate-500 p-6">
    Loading subjects...
  </p>
)}

{error && (
  <p className="text-center text-red-500 p-4">
    {error}
  </p>
)}

      {/* Subjects Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Subject</th>
<th className="p-4">Code</th>
<th className="p-4">Description</th>
<th className="p-4">Actions</th>
</tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredSubjects.map((subject) => (
              <tr key={subject.id} className="text-sm">

                <td className="p-4 font-medium">
                  {subject.name}
                </td>

                <td className="p-4">
                  {subject.code}
                </td>

                <td className="p-4">
  {subject.description || "—"}
</td>

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => handleEdit(subject)}
                      className="text-blue-600"
                      aria-label={`Edit ${subject.name}`}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(subject.id)}
                      className="text-red-500"
                      aria-label={`Delete ${subject.name}`}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}

           {!loading && !error && filteredSubjects.length === 0 && (
  <tr>
    <td colSpan="4" className="p-8 text-center text-slate-500">
      No subjects found.
    </td>
  </tr>
)}

          </tbody>

        </table>

      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredSubjects.length} of {subjects.length} subjects
      </p>

    </div>
  );
}

export default Subjects;
