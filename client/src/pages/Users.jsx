
import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  function handleEdit(user) {
  setEditingUser(user);

  setFormData({
    name: user.name,
    email: user.email,
    password: "",
    role: user.role,
  });

  setShowForm(true);
}

async function handleDelete(user) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${user.name}?`
  );

  if (!confirmed) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://192.168.100.19:5000/api/users/${user.id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete user.");
    }

    window.location.reload();

  } catch (error) {
    setError(error.message);
  }
}

  function handleInputChange(e) {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
}

async function handleSubmit(e) {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

    const isEditing = Boolean(editingUser);

    const response = await fetch(
      isEditing
        ? `http://192.168.100.19:5000/api/users/${editingUser.id}`
        : "http://192.168.100.19:5000/api/users",
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          role: formData.role,
          ...(isEditing ? {} : { password: formData.password }),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save user.");
    }

    setFormData({
      name: "",
      email: "",
      password: "",
      role: "teacher",
    });

    setEditingUser(null);
    setShowForm(false);

    window.location.reload();

  } catch (error) {
    setError(error.message);
  }
}

const [formData, setFormData] = useState({
  name: "",
  email: "",
  password: "",
  role: "teacher",
});

  useEffect(() => {
  async function fetchUsers() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users.");
      }

      setUsers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  fetchUsers();
}, []);

const filteredUsers = users.filter((user) =>
  user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
  user.role.toLowerCase().includes(searchTerm.toLowerCase())
);

 return (
 <div className="bg-white p-6 rounded-xl border border-slate-200">

   <input
  type="text"
  placeholder="Search users..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="bg-transparent outline-none w-full text-sm"
/>

{/* Users Table */}
<div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

  {loading ? (
    <p className="p-6 text-slate-500">Loading users...</p>
  ) : error ? (
    <p className="p-6 text-red-500">{error}</p>
  ) : filteredUsers.length === 0 ? (
    <p className="p-6 text-slate-500">No users found.</p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">

        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="p-4">Name</th>
            <th className="p-4">Email</th>
            <th className="p-4">Role</th>
            <th className="p-4">Date Created</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id} className="border-t border-slate-100">
              <td className="p-4 font-medium text-slate-800">
                {user.name}
              </td>

              <td className="p-4 text-slate-600">
                {user.email}
              </td>

              <td className="p-4">
                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs capitalize">
                  {user.role}
                </span>
              </td>

              <td className="p-4 text-slate-600">
                {new Date(user.created_at).toLocaleDateString()}
              </td>

{/* Edit button*/}
<td className="p-4 flex items-center gap-3">
  <button
    type="button"
    onClick={() => handleEdit(user)}
    className="text-blue-600 hover:text-blue-800"
    title="Edit user"
  >
    <Pencil size={18} />
  </button>

{/* Delete button */}
  <button
    type="button"
    onClick={() => handleDelete(user)}
    className="text-red-600 hover:text-red-800"
    title="Delete user"
  >
    <Trash2 size={18} />
  </button>
</td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )}

</div>

    {/* Header */}
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          User Management
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage school system accounts and permissions.
        </p>
</div>

{!showForm && (
  <button
    type="button"
    onClick={() => setShowForm(true)}
    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
  >
    <Plus size={18} />
    Add User
  </button>
)}

{showForm && (
  <form
    onSubmit={handleSubmit}
    className="bg-white p-6 rounded-xl border border-slate-200"
  >
    <h2 className="text-lg font-semibold text-slate-800 mb-4">
  {editingUser ? "Edit User" : "Create New User"}
</h2>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

  {/* Name */}
  <div>
    <label className="block text-sm font-medium mb-2">
      Full Name
    </label>
    <input
      type="text"
      name="name"
value={formData.name}
onChange={handleInputChange}
      placeholder="Enter full name"
      className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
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
  onChange={handleInputChange}
  placeholder="Enter email address"
  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
/>
  </div>

  {/* Password */}
 {!editingUser && (
  <div>
    <label className="block text-sm font-medium mb-2">
      Password
    </label>

    <input
      type="password"
      name="password"
      value={formData.password}
      onChange={handleInputChange}
      placeholder="Enter password"
      className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>
)}

  {/* Role */}
  <div>
    <label className="block text-sm font-medium mb-2">
      User Role
    </label>
    <select
  name="role"
  value={formData.role}
  onChange={handleInputChange}
  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
>
  <option value="teacher">Teacher</option>
  <option value="accountant">Accountant</option>
  <option value="receptionist">Receptionist</option>
  <option value="admin">Administrator</option>
</select>
  </div>

</div>

<div className="flex justify-end gap-3 mt-6">

  <button
    type="button"
   onClick={() => {
  setShowForm(false);
  setEditingUser(null);
  setFormData({
    name: "",
    email: "",
    password: "",
    role: "teacher",
  });
}}
    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50"
  >
    Cancel
  </button>

 <button
  type="submit"
  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
>
  {editingUser ? "Save Changes" : "Create User"}
</button>

</div>

  </form>
)}


</div>

  </div>
);
}

export default Users;
