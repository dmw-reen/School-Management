
import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  const fetchTeachers = async () => {
    try {
      const response = await fetch("http://192.168.100.19:5000/api/teachers", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch teachers");
      }

      const data = await response.json();
      setTeachers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchTeachers();
}, []);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
  name: "",
  email: "",
  phone: "",
});

  // Handle form inputs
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
    email: "",
    phone: "",
  });

  setEditingId(null);
  setShowForm(false);
};

// Add or update teachers
  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const url = editingId
      ? `http://192.168.100.19:5000/api/teachers/${editingId}`
      : "http://192.168.100.19:5000/api/teachers";

    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save teacher");
    }

    const teachersResponse = await fetch(
      "http://192.168.100.19:5000/api/teachers",
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!teachersResponse.ok) {
      throw new Error("Teacher saved, but the list could not be refreshed");
    }

    const updatedTeachers = await teachersResponse.json();
    setTeachers(updatedTeachers);
    setError("");
    resetForm();
  } catch (error) {
    setError(error.message);
  }
};

  // Edit teacher
  const handleEdit = (teacher) => {
  setFormData({
    name: teacher.name,
    email: teacher.email || "",
    phone: teacher.phone || "",
  });

  setEditingId(teacher.id);
  setShowForm(true);
};
  // Delete teacher
  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this teacher?")) {
    return;
  }

  try {
    const response = await fetch(
      `http://192.168.100.19:5000/api/teachers/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete teacher");
    }

    setTeachers((prev) => prev.filter((teacher) => teacher.id !== id));
    setError("");
  } catch (error) {
    setError(error.message);
  }
};
  // Search teachers
  const filteredTeachers = teachers.filter((teacher) =>
  teacher.name.toLowerCase().includes(search.toLowerCase()) ||
  (teacher.email || "").toLowerCase().includes(search.toLowerCase()) ||
  (teacher.phone || "").includes(search)
);

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Teachers
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Manage your school's teaching staff.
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
          Add Teacher
        </button>

      </div>

      {/* Teacher Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-lg font-bold text-slate-800">
              {editingId ? "Edit Teacher" : "Register Teacher"}
            </h2>

            <button onClick={resetForm}>
              <X size={20} />
            </button>

          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter full name"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter email address"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="Enter phone number"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            <div className="md:col-span-2 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                {editingId ? "Update Teacher" : "Save Teacher"}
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
            placeholder="Search teachers..."
            className="w-full py-3 outline-none text-sm"
          />

        </div>

      </div>

      {/* Teachers Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        {loading && (
  <p className="text-center py-4 text-gray-500">
    Loading teachers...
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
              <th className="p-4">Teacher Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredTeachers.map((teacher) => (
              <tr key={teacher.id} className="text-sm">

                <td className="p-4 font-medium">
                  {teacher.name}
                </td>

                <td className="p-4">
                  {teacher.email}
                </td>

                <td className="p-4">
                  {teacher.phone}
                </td>

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => handleEdit(teacher)}
                      className="text-blue-600"
                      aria-label={`Edit ${teacher.name}`}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(teacher.id)}
                      className="text-red-500"
                      aria-label={`Delete ${teacher.name}`}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}

           {!loading && !error && filteredTeachers.length === 0 && (
             <tr>
               <td colSpan="4" className="p-8 text-center text-slate-500">
                 No teachers found.
               </td>
             </tr>
           )}

          </tbody>

        </table>

      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredTeachers.length} of {teachers.length} teachers
      </p>

    </div>
  );
}

export default Teachers;
