
import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";

function Classes() {
  const [classes, setClasses] = useState([]);
  const [currentYear, setCurrentYear] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
  name: "",
  stream: "",
  academic_year: "",
});

  useEffect(() => {
  const fetchClasses = async () => {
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch classes.");
      }

      const teachersResponse = await fetch(
  "http://192.168.100.19:5000/api/class-teachers",
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

if (!teachersResponse.ok) {
  throw new Error("Failed to fetch class teachers.");
}

const teacherAssignments = await teachersResponse.json();

const updatedClasses = data.map((schoolClass) => {
  const assignment = teacherAssignments.find(
    (item) => item.class_id === schoolClass.id
  );

  return {
    ...schoolClass,
    class_teacher: assignment?.teacher_name || "Not assigned",
  };
});

setClasses(updatedClasses);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchClasses();
}, []);

useEffect(() => {
  const fetchCurrentYear = async () => {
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch current academic year.");
      }

      setCurrentYear(data);
    } catch (error) {
      setError(error.message);
    }
  };

  fetchCurrentYear();
}, []);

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
    stream: "",
    academic_year: "",
  });

  setEditingId(null);
  setShowForm(false);
};

  // Add or update class
  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

   const classData = {
  name: formData.name,
  stream: formData.stream,
  academic_year: Number(
    editingId ? formData.academic_year : currentYear?.year
  ),
};

    const url = editingId
      ? `http://192.168.100.19:5000/api/classes/${editingId}`
      : "http://192.168.100.19:5000/api/classes";

    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(classData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save class.");
    }

    // Refresh classes from the database
    const classesResponse = await fetch(
      "http://192.168.100.19:5000/api/classes",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!classesResponse.ok) {
      throw new Error("Class saved, but failed to refresh the list.");
    }

    const classesData = await classesResponse.json();

    const teachersResponse = await fetch(
  "http://192.168.100.19:5000/api/class-teachers",
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

if (!teachersResponse.ok) {
  throw new Error("Class saved, but teacher assignments could not refresh.");
}

const teacherAssignments = await teachersResponse.json();

setClasses(
  classesData.map((schoolClass) => {
    const assignment = teacherAssignments.find(
      (item) => item.class_id === schoolClass.id
    );

    return {
      ...schoolClass,
      class_teacher: assignment?.teacher_name || "Not assigned",
    };
  })
);
    resetForm();

  } catch (error) {
    alert(error.message);
  }
};
  // Edit class
  const handleEdit = (schoolClass) => {
  setFormData({
    name: schoolClass.name,
    stream: schoolClass.stream || "",
    academic_year: String(schoolClass.academic_year),
  });

  setEditingId(schoolClass.id);
  setShowForm(true);
};

  // Delete class
  const handleDelete = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this class?"
  );

  if (!confirmed) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://192.168.100.19:5000/api/classes/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete class.");
    }

    setClasses(
      classes.filter((schoolClass) => schoolClass.id !== id)
    );

  } catch (error) {
    alert(error.message);
  }
};

  // Search classes
  const filteredClasses = classes.filter((schoolClass) =>
  schoolClass.academic_year === currentYear?.year &&
  `${schoolClass.name} ${schoolClass.stream}`
    .toLowerCase()
    .includes(search.toLowerCase())
);

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Classes
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Organise and manage school classes.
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
          Add Class
        </button>

      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-lg font-bold text-slate-800">
              {editingId ? "Edit Class" : "Create Class"}
            </h2>

            <button onClick={resetForm}>
              <X size={20} />
            </button>

          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >

            {/* Class name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Class Name
              </label>

              <select
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              >
                <option value="" disabled selected hidden>
                  Select class
                </option>
                <option value="Form 1">Form 1</option>
                <option value="Form 2">Form 2</option>
                <option value="Form 3">Form 3</option>
                <option value="Form 4">Form 4</option>
              </select>
            </div>

            {/* Stream */}
            <div>
  <label className="block text-sm font-medium mb-2">
    Stream
  </label>

  <input
    type="text"
    name="stream"
    value={formData.stream}
    onChange={handleChange}
    placeholder="e.g. East"
    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
  />
</div>
          
            <div className="md:col-span-3 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                {editingId ? "Update Class" : "Save Class"}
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
          placeholder="Search classes or streams..."
            className="w-full py-3 outline-none text-sm"
          />

        </div>

      </div>

{loading && (
  <p className="text-center text-slate-500 p-6">
    Loading classes...
  </p>
)}

{error && (
  <p className="text-center text-red-500 p-4">
    {error}
  </p>
)}

      {/* Classes table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Class Name</th>
              <th className="p-4">Stream</th>
              <th className="p-4">Class Teacher</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredClasses.map((schoolClass) => (
              <tr key={schoolClass.id} className="text-sm">

                <td className="p-4 font-medium">
                  {schoolClass.name}
                </td>

                <td className="p-4">
                  {schoolClass.stream}
                </td>

                <td className="p-4">
  {schoolClass.class_teacher || "Not assigned"}
</td>

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <button
                      onClick={() => handleEdit(schoolClass)}
                      className="text-blue-600"
                      aria-label={`Edit ${schoolClass.name}`}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(schoolClass.id)}
                      className="text-red-500"
                      aria-label={`Delete ${schoolClass.name}`}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}

           {!loading && !error && filteredClasses.length === 0 && (
  <tr>
    <td colSpan="3" className="p-8 text-center text-slate-500">
      No classes found.
    </td>
  </tr>
)}
          </tbody>

        </table>

      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredClasses.length} of {classes.length} classes
      </p>

    </div>
  );
}

export default Classes;
