
import { useState, useEffect } from "react";
import { CalendarDays, Plus, CheckCircle } from "lucide-react";

function AcademicYears() {
  const [years, setYears] = useState([]);
  const [currentYear, setCurrentYear] = useState(null);
  const [newYear, setNewYear] = useState("");
  const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const API = "http://192.168.100.19:5000/api/academic-years";

  const token = localStorage.getItem("token");

  const handleSetCurrentYear = async (id) => {
  setMessage("");
  setError("");

  try {
    const response = await fetch(`${API}/${id}/current`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to change academic year.");
    }

    setMessage(data.message);

    await fetchAcademicYears();

  } catch (err) {
    setError(err.message);
  }
};

  const handleAddYear = async (e) => {
  e.preventDefault();

  setMessage("");
  setError("");

  if (!newYear || Number(newYear) < 2000) {
    setError("Please enter a valid academic year.");
    return;
  }

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        year: Number(newYear),
          start_date: startDate,
  end_date: endDate,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add academic year.");
    }

    setMessage(data.message);
    setNewYear("");
    setStartDate("");
setEndDate("");

    fetchAcademicYears();

  } catch (err) {
    setError(err.message);
  }
};

  const fetchAcademicYears = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await fetch(API, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to load academic years.");
    }

    const data = await response.json();

    setYears(data);

    const activeYear = data.find((year) => year.is_current === 1);
    setCurrentYear(activeYear || null);

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchAcademicYears();
}, []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Academic Year Management
        </h1>

        <p className="text-gray-500 mt-1">
          Manage school academic years and the currently active year.
        </p>
      </div>

      {/* Current Academic Year */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-3">
          <CalendarDays className="text-blue-600" size={24} />

          <h2 className="text-lg font-semibold text-gray-700">
            Current Academic Year
          </h2>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading academic year...</p>
        ) : currentYear ? (
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-blue-600">
              {currentYear.year}
            </span>

            <span className="flex items-center gap-1 text-green-600 text-sm">
              <CheckCircle size={16} />
              Active
            </span>
          </div>
        ) : (
          <p className="text-gray-500">
            No current academic year selected.
          </p>
        )}

        {error && (
          <p className="text-red-500 mt-3">{error}</p>
        )}
      </div>

            {/* Academic Years List */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          All Academic Years
        </h2>

        {loading ? (
          <p className="text-gray-500">Loading years...</p>
        ) : years.length === 0 ? (
          <p className="text-gray-500">
            No academic years found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-gray-500 text-sm">
                  <th className="p-3">Academic Year</th>
<th className="p-3">Start Date</th>
<th className="p-3">End Date</th>
<th className="p-3">Status</th>
<th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {years.map((year) => (
                  <tr key={year.id} className="border-b">
                    <td className="p-3 font-medium text-gray-700">
                      {year.year}
                    </td>

                    <td className="p-3 text-gray-600">
  {year.start_date}
</td>

<td className="p-3 text-gray-600">
  {year.end_date}
</td>

                    <td className="p-3">
                      {year.is_current === 1 ? (
                        <span className="text-green-600 font-medium">
                          Active
                        </span>
                      ) : (
                        <span className="text-gray-500">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="p-3">
  {year.is_current === 1 ? (
    <span className="text-green-600 text-sm font-medium">
      Current Year
    </span>
  ) : (
    <button
      onClick={() => handleSetCurrentYear(year.id)}
      className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700"
    >
      Activate
    </button>
  )}
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

            {/* Add Academic Year */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Add Academic Year
        </h2>

       <form
  onSubmit={handleAddYear}
  className="flex flex-col sm:flex-row gap-3"
>
          <input
            type="number"
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            placeholder="Enter year (e.g. 2028)"
            className="border rounded-lg px-4 py-2 flex-1 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex-1">
  <label className="block text-sm text-gray-600 mb-1">
    Academic Year Start Date
  </label>
  <input
    type="date"
    value={startDate}
    onChange={(e) => setStartDate(e.target.value)}
    className="border rounded-lg px-4 py-2 w-full outline-none focus:ring-2 focus:ring-blue-500"
    required
  />
</div>

<div className="flex-1">
  <label className="block text-sm text-gray-600 mb-1">
    Academic Year End Date
  </label>
  <input
    type="date"
    value={endDate}
    onChange={(e) => setEndDate(e.target.value)}
    min={startDate || undefined}
    className="border rounded-lg px-4 py-2 w-full outline-none focus:ring-2 focus:ring-blue-500"
    required
  />
</div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Year
          </button>
        </form>

        {message && (
          <p className="text-green-600 mt-3">{message}</p>
        )}

        {error && (
          <p className="text-red-500 mt-3">{error}</p>
        )}
      </div>

    </div>
  );
}

export default AcademicYears;
