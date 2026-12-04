
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  School,
  ClipboardCheck,
  CreditCard,
  Settings,
  LogOut, 
 CalendarDays
} from "lucide-react";
function Sidebar({ activePage, onNavigate, onLogout }) {

  const user = JSON.parse(localStorage.getItem("user"));

  const [schoolName, setSchoolName] = useState("My School");

  const [schoolLogo, setSchoolLogo] = useState("");

useEffect(() => {
  async function fetchSchoolName() {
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

  fetchSchoolName();

  window.addEventListener("schoolSettingsUpdated", fetchSchoolName);

  return () => {
    window.removeEventListener("schoolSettingsUpdated", fetchSchoolName);
  };
}, []);

 const permissions = {
  admin: {
    full: [
      "Dashboard",
      "Students",
      "Class Students",
      "Teachers",
      "Teacher Subjects",
      "Class Subjects",
      "Classes",
      "Subjects",
      "Attendance",
      "Attendance Reports",
      "Fees",
      "Users",
      "Academic Years",
      "Settings",
    ],
    view: [],
  },

  teacher: {
    full: [
      "Dashboard",
      "Attendance",
    ],
    view: [
      "Students",
      "Class Students",
      "Teachers",
      "Classes",
      "Subjects",
      "Attendance Reports",
      "Class Subjects",
    ],
  },

  accountant: {
    full: [
      "Dashboard",
      "Fees",
      "Attendance Reports",
    ],
    view: [
      "Students",
      "Class Students",
      "Classes",
    ],
  },

  receptionist: {
    full: [
      "Dashboard",
      "Students",
    ],
    view: [
      "Class Students",
      "Classes",
      "Fees",
    ],
  },
};

const rolePermissions = permissions[user?.role] || {
  full: [],
  view: [],
};

const allMenuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: GraduationCap },
  { name: "Class Students", icon: Users },
  { name: "Teachers", icon: Users },
  { name: "Teacher Subjects", icon: BookOpen },
  { name: "Class Subjects", icon: BookOpen },
  { name: "Classes", icon: School },
  { name: "Subjects", icon: BookOpen },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Attendance Reports", icon: ClipboardCheck },
  { name: "Fees", icon: CreditCard },
  { name: "Users", icon: Users },
  { name: "Academic Years", icon: CalendarDays },
];

const menuItems = allMenuItems.filter((item) =>
  [...rolePermissions.full, ...rolePermissions.view].includes(item.name)
);

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-lg w-11 h-11 flex items-center justify-center overflow-hidden">
  {schoolLogo ? (
    <img
      src={`http://192.168.100.19:5000${schoolLogo}`}
      alt="School Logo"
      className="w-full h-full object-contain bg-white rounded-md"
    />
  ) : (
    <GraduationCap size={25} />
  )}
</div>
        <h1 className="text-xl font-bold">
  {schoolName}
</h1>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
  key={item.name}
  onClick={() => onNavigate(item.name)}
  className={`flex items-center gap-3 w-full p-3 rounded-lg text-left transition ${
    activePage === item.name
      ? "bg-blue-600 text-white"
      : "text-slate-300 hover:bg-slate-800"
  }`}
>
  <Icon size={20} />
<div className="flex-1 flex items-center justify-between">
  <span>{item.name}</span>

  {rolePermissions.view.includes(item.name) && (
    <span className="text-xs text-slate-400">
      View
    </span>
  )}
</div>
</button>
          );
        })}
      </nav>

      {/* Bottom menu */}
      <div className="mt-16 border-t border-slate-700 pt-5 space-y-2">
      {rolePermissions.full.includes("Settings") && (
  <button
    onClick={() => onNavigate("Settings")}
    className="flex items-center gap-3 p-3 text-slate-300 hover:bg-slate-800 rounded-lg w-full"
  >
    <Settings size={20} />
    Settings
  </button>
)}
<button
  onClick={onLogout}
  className="flex items-center gap-3 p-3 text-slate-300 hover:bg-slate-800 rounded-lg w-full"
>
  <LogOut size={20} />
  Logout
</button>
      </div>

    </aside>
  );
}

export default Sidebar;