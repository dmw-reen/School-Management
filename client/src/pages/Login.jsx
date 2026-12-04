
import { useState, useEffect } from "react";
import { LockKeyhole, Mail, Eye, EyeOff } from "lucide-react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [schoolName, setSchoolName] = useState("My School");
const [schoolLogo, setSchoolLogo] = useState("");

useEffect(() => {
  async function fetchSchoolSettings() {
    try {
      const response = await fetch(
        "http://192.168.100.19:5000/api/school-settings"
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
}, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://192.168.100.19:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      console.log("Login response:", data);

      onLogin(data);

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

       <div className="text-center mb-8">

  {schoolLogo && (
    <img
      src={`http://192.168.100.19:5000${schoolLogo}`}
      alt="School Logo"
      className="w-20 h-20 object-contain mx-auto mb-4"
    />
  )}

  <h1 className="text-3xl font-bold text-slate-800">
    {schoolName}
  </h1>

  <p className="text-slate-500 mt-2">
    School Management System
  </p>

</div>

        <form onSubmit={handleSubmit}>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>

            <div className="flex items-center border rounded-lg px-3">
              <Mail size={18} className="text-slate-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full p-3 outline-none"
                required
              />
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>

            <div className="flex items-center border rounded-lg px-3">
              <LockKeyhole size={18} className="text-slate-400" />

            <input
  type={showPassword ? "text" : "password"}
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  placeholder="Enter your password"
  className="w-full p-3 outline-none"
  required
/>

<button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  className="text-slate-400 hover:text-slate-600"
  title={showPassword ? "Hide password" : "Show password"}
>
  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
</button>
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          School Management System
        </p>

      </div>
    </div>
  );
}

export default Login;
