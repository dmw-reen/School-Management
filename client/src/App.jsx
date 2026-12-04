
import { useState, useEffect } from "react";

    import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";
import Subjects from "./pages/Subjects";
import Attendance from "./pages/Attendance";
import AttendanceReports from "./pages/AttendanceReports";
import Fees from "./pages/Fees";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import AcademicYears from "./pages/AcademicYears";
import ClassStudents from "./pages/ClassStudents";
import TeacherSubjects from "./pages/TeacherSubject";
import ClassSubjects from "./pages/ClassSubjects";
import Login from "./pages/Login";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
const [token, setToken] = useState(
  localStorage.getItem("token")
);
const [user, setUser] = useState(null);
const [isLoading, setIsLoading] = useState(true);


useEffect(() => {
  async function verifySession() {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "http://192.168.100.19:5000/api/verify",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Session expired or invalid.");
      }

      const data = await response.json();

      setToken(savedToken);
      setUser(data.user);
      setIsLoggedIn(true);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setToken(null);
      setUser(null);
      setIsLoggedIn(false);

    } finally {
      setIsLoading(false);
    }
  }

  verifySession();
}, []);


  function handleLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  setToken(null);
  setUser(null);
  setIsLoggedIn(false);
  setActivePage("Dashboard");
}

  function handleLogin(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  setToken(data.token);
  setUser(data.user);
  setIsLoggedIn(true);
}

if (isLoading) {
  return <div>Loading...</div>;
}

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case "Students":
        return <Students />;
        case "Class Students":
  return <ClassStudents />;
    case "Teacher Subjects":
  return user?.role === "admin" ? <TeacherSubjects /> : <Dashboard />;
  case "Class Subjects":
  return user?.role === "admin" ? <ClassSubjects /> : <Dashboard />;
      case "Teachers":
        return <Teachers />;
      case "Classes":
        return <Classes />;
      case "Subjects":
        return <Subjects />;
      case "Attendance":
        return <Attendance />;
        case "Attendance Reports":
  return <AttendanceReports />;
      case "Fees":
        return <Fees />;
     case "Users":
  return user?.role === "admin" ? <Users /> : <Dashboard />;
  case "Academic Years":
  return user?.role === "admin" ? <AcademicYears /> : <Dashboard />;
      case "Settings":
        return <Settings />;
      case "Dashboard":
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0">
       <Navbar
  activePage={activePage}
  user={user}
  onNavigate={setActivePage}
  onLogout={handleLogout}
/>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
