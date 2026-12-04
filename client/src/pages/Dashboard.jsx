
import {useState, useEffect} from "react";
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  Wallet,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";

import StatCard from "../components/StatCard";

function Dashboard() {

  const user = JSON.parse(localStorage.getItem("user"));
const canViewFees = ["admin", "accountant"].includes(user?.role);

  const [schoolStats, setSchoolStats] = useState({
  totalStudents: 0,
  totalTeachers: 0,
  totalClasses: 0,
  totalSubjects: 0,
});

const [loadingStats, setLoadingStats] = useState(true);

const [activities, setActivities] = useState([]);
const [loadingActivities, setLoadingActivities] = useState(true);

const [enrollmentData, setEnrollmentData] = useState([]);
const [loadingEnrollment, setLoadingEnrollment] = useState(true);

const [attendanceStats, setAttendanceStats] = useState({
  totalMarked: 0,
  present: 0,
  absent: 0,
  late: 0,
  attendancePercentage: 0,
});

const [loadingAttendance, setLoadingAttendance] = useState(true);

useEffect(() => {
  async function fetchActivities() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/activities",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load recent activities.");
      }

      const data = await response.json();

      setActivities(data);

    } catch (error) {
      console.error("Recent activities error:", error);
    } finally {
      setLoadingActivities(false);
    }
  }

  fetchActivities();
}, []);

useEffect(() => {
  async function fetchAttendanceStats() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/attendance/today-stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load attendance statistics.");
      }

      const data = await response.json();

      setAttendanceStats(data);

    } catch (error) {
      console.error("Attendance statistics error:", error);
    } finally {
      setLoadingAttendance(false);
    }
  }

  fetchAttendanceStats();
}, []);

useEffect(() => {
  async function fetchEnrollment() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/dashboard/enrollment",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load enrollment statistics.");
      }

      const data = await response.json();

      setEnrollmentData(data);

    } catch (error) {
      console.error("Enrollment statistics error:", error);
    } finally {
      setLoadingEnrollment(false);
    }
  }

  fetchEnrollment();
}, []);

useEffect(() => {
  async function fetchSchoolStats() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://192.168.100.19:5000/api/dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load school statistics.");
      }

      const data = await response.json();

      setSchoolStats(data);

    } catch (error) {
      console.error("School statistics error:", error);
    } finally {
      setLoadingStats(false);
    }
  }

  fetchSchoolStats();
}, []);

  const [feeStats, setFeeStats] = useState({
  totalCollected: 0,
  outstandingBalance: 0,
  fullyPaid: 0,
  outstandingStudents: 0,
});

const [loadingFees, setLoadingFees] = useState(true);

useEffect(() => {
  async function fetchFeeStatistics() {

    if (!canViewFees) {
  setLoadingFees(false);
  return;
}

    try {
      const token = localStorage.getItem("token");

      const [feesResponse, balancesResponse] = await Promise.all([
        fetch("http://192.168.100.19:5000/api/fees", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch("http://192.168.100.19:5000/api/fees/balances", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!feesResponse.ok || !balancesResponse.ok) {
        throw new Error("Failed to load fee statistics.");
      }

      const payments = await feesResponse.json();
      const balances = await balancesResponse.json();

      const totalCollected = payments.reduce(
        (total, payment) => total + Number(payment.amount),
        0
      );

      const outstandingBalance = balances.reduce(
        (total, student) => total + Number(student.balance),
        0
      );

      const fullyPaid = balances.filter(
        (student) =>
          Number(student.expected_fees) > 0 &&
          Number(student.balance) === 0
      ).length;

      const outstandingStudents = balances.filter(
        (student) => Number(student.balance) > 0
      ).length;

      setFeeStats({
        totalCollected,
        outstandingBalance,
        fullyPaid,
        outstandingStudents,
      });

    } catch (error) {
      console.error("Fee statistics error:", error);
    } finally {
      setLoadingFees(false);
    }
  }

  fetchFeeStatistics();
}, []);

  const statistics = [
    {
  title: "Total Students",
  value: loadingStats ? "Loading..." : schoolStats.totalStudents,
  icon: GraduationCap,
  color: "bg-blue-100 text-blue-600"
},
   {
  title: "Total Teachers",
  value: loadingStats ? "Loading..." : schoolStats.totalTeachers,
  icon: Users,
  color: "bg-green-100 text-green-600"
},
    {
  title: "Total Classes",
  value: loadingStats ? "Loading..." : schoolStats.totalClasses,
  icon: School,
  color: "bg-purple-100 text-purple-600"
},
    {
  title: "Total Subjects",
  value: loadingStats ? "Loading..." : schoolStats.totalSubjects,
  icon: BookOpen,
  color: "bg-orange-100 text-orange-600"
},
  ];

  const attendanceStatistics = [
  {
    title: "Present Today",
    value: loadingAttendance ? "Loading..." : attendanceStats.present,
    icon: CheckCircle,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Absent Today",
    value: loadingAttendance ? "Loading..." : attendanceStats.absent,
    icon: AlertCircle,
    color: "bg-red-100 text-red-600",
  },
  {
    title: "Late Today",
    value: loadingAttendance ? "Loading..." : attendanceStats.late,
    icon: Clock,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Attendance Rate",
    value: loadingAttendance
      ? "Loading..."
      : `${attendanceStats.attendancePercentage}%`,
    icon: Users,
    color: "bg-blue-100 text-blue-600",
  },
];

  const feeStatistics = [
  {
    title: "Total Fees Collected",
    value: loadingFees
      ? "Loading..."
      : `KSh ${feeStats.totalCollected.toLocaleString("en-KE")}`,
    icon: Wallet,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Outstanding Balance",
    value: loadingFees
      ? "Loading..."
      : `KSh ${feeStats.outstandingBalance.toLocaleString("en-KE")}`,
    icon: AlertCircle,
    color: "bg-red-100 text-red-600",
  },
  {
    title: "Fully Paid Students",
    value: loadingFees ? "Loading..." : feeStats.fullyPaid,
    icon: CheckCircle,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Students with Balances",
    value: loadingFees ? "Loading..." : feeStats.outstandingStudents,
    icon: Clock,
    color: "bg-orange-100 text-orange-600",
  },
];

const totalEnrollments = enrollmentData.reduce(
  (total, item) => total + Number(item.total || 0),
  0
);

  return (
    <div className="p-6">

      {/* Welcome section */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          School Overview
        </h1>

        <p className="text-slate-500 text-sm mt-1">
          Here's what's happening in your school today.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {statistics.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
          />
        ))}

      </div>

      {/* Attendance Statistics */}
<div className="mt-8">
  <h2 className="text-lg font-bold text-slate-800 mb-5">
    Attendance Overview
  </h2>

  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
    {attendanceStatistics.map((stat, index) => (
      <StatCard
        key={index}
        title={stat.title}
        value={stat.value}
        icon={stat.icon}
        color={stat.color}
      />
    ))}
  </div>
</div>


{/* Student Enrollment Chart */}
<div className="mt-8 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
  <div className="mb-6">
    <h2 className="text-lg font-bold text-slate-800">
      Student Enrollment
    </h2>

    <p className="text-sm text-slate-500 mt-1">
      New student registrations over the last six months.
    </p>
  </div>

  <div className="flex items-center gap-2 mb-5">
  <span className="w-3 h-3 rounded-sm bg-blue-500"></span>
  <span className="text-xs text-slate-500">
    New Registrations
  </span>
</div>

  <div className="mb-5">
  <p className="text-2xl font-bold text-slate-800">
    {totalEnrollments.toLocaleString("en-KE")}
  </p>
  <p className="text-xs text-slate-500">
    Total registrations in the displayed period
  </p>
</div>

  {loadingEnrollment ? (
    <p className="text-sm text-slate-500">
      Loading enrollment data...
    </p>
  ) : enrollmentData.length === 0 ? (
    <p className="text-sm text-slate-500">
      No enrollment data available.
    </p>
  ) : (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart
        data={enrollmentData}
        margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
        barCategoryGap="35%"
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#e2e8f0"
        />

        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#64748b", fontSize: 12 }}
          dy={10}
        />

       <YAxis
  allowDecimals={false}
  axisLine={false}
  tickLine={false}
  tick={{ fill: "#64748b", fontSize: 12 }}
  width={40}
  tickCount={6}
/>Done


        <Tooltip
          cursor={{ fill: "#eff6ff" }}
          contentStyle={{
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
          }}
        />

        <Bar
          dataKey="total"
          fill="#3b82f6"
          radius={[6, 6, 0, 0]}
          maxBarSize={45}
          animationDuration={1200}
          animationEasing="ease-out"
          activeBar={{ fill: "#2563eb" }}
        />

        <LabelList
          dataKey="total"
          position="top"
          fill="#64748b"
          fontSize={12}
        />

      </BarChart>
    </ResponsiveContainer>
  )}
</div>

{/* Fee Statistics */}
{canViewFees && (
  <div className="mt-8">
    <h2 className="text-lg font-bold text-slate-800 mb-5">
      Fee Overview
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {feeStatistics.map((stat, index) => (
        <StatCard
          key={index}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          color={stat.color}
        />
      ))}
    </div>
  </div>
)}

      {/* Recent Activities */}
      <div className="mt-8 bg-white rounded-xl border border-slate-200 p-6">

        <h2 className="text-lg font-bold text-slate-800 mb-5">
          Recent Activities
        </h2>

        <div className="space-y-4">
{loadingActivities ? (
  <p className="text-sm text-slate-500">
    Loading recent activities...
  </p>
) : activities.length === 0 ? (
  <p className="text-sm text-slate-500">
    No recent activities yet.
  </p>
) : (
  activities.map((activity, index) => (
    <div
      key={index}
      className="border-b border-slate-100 pb-3"
    >
      <p className="text-sm font-medium text-slate-700">
        {activity.activity}
      </p>

      <p className="text-sm text-slate-600">
        {activity.description}
      </p>

      <p className="text-xs text-slate-400 mt-1">
        {new Date(activity.created_at).toLocaleString()}
      </p>
    </div>
  ))
)}
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
