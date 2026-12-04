
import { useState, useEffect } from "react";
import { Search, Bell, ChevronDown, Users, Settings, LogOut,  } from "lucide-react";

function Navbar({ activePage, user, onNavigate, onLogout }) {
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
 
  const [currentUser, setCurrentUser] = useState(user);

  const [schoolName, setSchoolName] = useState("My School");

  const [schoolLogo, setSchoolLogo] = useState("");

useEffect(() => {
  function updateProfile() {
    const updatedUser = JSON.parse(localStorage.getItem("user"));
    setCurrentUser(updatedUser);
  }

  window.addEventListener("profileUpdated", updateProfile);

  return () => {
    window.removeEventListener("profileUpdated", updateProfile);
  };
}, []);

useEffect(() => {
  async function fetchSchoolSettings() {
    try {
      const response = await fetch(
        "http://192.168.100.19:5000/api/school-settings",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSchoolName(data.name || "My School");
        setSchoolLogo(data.logo || "");
      }
    } catch (error) {
      console.error("Could not load school settings:", error);
    }
  }

  fetchSchoolSettings();

  window.addEventListener("schoolSettingsUpdated", fetchSchoolSettings);

  return () => {
    window.removeEventListener("schoolSettingsUpdated", fetchSchoolSettings);
  };
}, []);

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between">

    {/* Page title */}
<div>
  <div className="flex items-center gap-2 mb-1">
  {schoolLogo && (
    <img
      src={`http://192.168.100.19:5000${schoolLogo}`}
      alt="School Logo"
      className="w-6 h-6 object-contain rounded"
    />
  )}

  <p className="text-xs font-semibold text-blue-600">{schoolName}</p>
</div>

  <h2 className="text-xl font-bold text-slate-800">
    {activePage}
  </h2>

  <p className="text-sm text-slate-500">
    Welcome back, {currentUser?.name || "User"}!
  </p>
</div>

      {/* Right section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-2">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 w-36 text-sm"
          />
        </div>

        {/* Notifications */}
        <button className="relative text-slate-600">
          <Bell size={22} />
          <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
        </button>
{/* Profile Dropdown */}
<div className="relative">
  <button
    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
    className="flex items-center gap-2"
  >
   <div className="relative w-10 h-10">
  {currentUser?.profile_picture ? (
    <img
      src={`http://192.168.100.19:5000${currentUser.profile_picture}`}
      alt="Profile"
      className="w-10 h-10 rounded-full object-cover"
    />
  ) : (
    <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
      {currentUser?.name?.charAt(0).toUpperCase()}
    </div>
  )}
</div>

    <div className="hidden sm:block text-left">
      <p className="text-sm font-semibold text-slate-800">
        {currentUser?.name}
      </p>
      <p className="text-xs text-slate-500 capitalize">
        {currentUser?.role}
      </p>
    </div>

    <ChevronDown size={16} className="text-slate-500" />
  </button>

  {isDropdownOpen && (
    <div className="absolute right-0 mt-3 w-52 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">

      {currentUser?.role === "admin" && (
        <button
          onClick={() => {
            onNavigate("Users");
            setIsDropdownOpen(false);
          }}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
        >
          <Users size={18} />
          User Management
        </button>
      )}

      <button
        onClick={() => {
          onNavigate("Settings");
          setIsDropdownOpen(false);
        }}
        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
      >
        <Settings size={18} />
        Settings
      </button>

      <button
        onClick={onLogout}
        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50"
      >
        <LogOut size={18} />
        Logout
      </button>

    </div>
  )}
</div>
      </div>
    </header>
  );
}

export default Navbar;
