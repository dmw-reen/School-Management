import { useState, useEffect } from "react";
import { Search, Plus, Trash2, Download, Pencil } from "lucide-react";
import PaymentReceipt from "../components/PaymentReceipt";

function Fees() {
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);

const [editFormData, setEditFormData] = useState({
  amount: "",
  payment_date: "",
  payment_method: "M-Pesa",
  reference_number: "",
});

  const [students, setStudents] = useState([]);
  const [feeBalances, setFeeBalances] = useState([]);
  const [balanceSearch, setBalanceSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("All");

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

// Load fee records from the backend
async function loadFees() {
  setLoading(true);
  setError("");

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
      throw new Error("Failed to load fee records.");
    }

    const feesData = await feesResponse.json();
    const balancesData = await balancesResponse.json();

    setPayments(feesData);
    setFeeBalances(balancesData);

  } catch (error) {
    console.error("Error loading fees:", error);
    setError("Failed to load payment records. Please try again.");
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
 loadFees();

    fetch("http://192.168.100.19:5000/api/students", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
})
  .then((res) => {
    if (!res.ok) {
      throw new Error("Failed to load students");
    }
    return res.json();
  })
  .then((data) => {
    setStudents(data);
  })
  .catch((error) => {
    console.error("Error loading students:", error);
  });
}, []);

const [formData, setFormData] = useState({
  student_id: "",
  amount: "",
  date: new Date().toISOString().split("T")[0],
  method: "M-Pesa",
  reference_number: "",
});

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  // Calculate total collected
 const totalCollected = payments.reduce(
  (total, payment) => total + Number(payment.amount),
  0
);

const totalPayments = payments.length;

const totalExpectedFees = feeBalances.reduce(
  (total, student) => total + Number(student.expected_fees || 0),
  0
);

const totalCollectedFees = feeBalances.reduce(
  (total, student) => total + Number(student.total_paid || 0),
  0
);

const totalOutstandingFees = feeBalances.reduce(
  (total, student) => total + Number(student.balance || 0),
  0
);

const getPaymentStatus = (student) => {
  const expected = Number(student.expected_fees || 0);
  const paid = Number(student.total_paid || 0);
  const balance = Number(student.balance || 0);

  if (expected <= 0) return "Not set";
  if (balance <= 0) return "Paid";
  if (paid > 0) return "Partially Paid";

  return "Unpaid";
};

const filteredFeeBalances = feeBalances.filter((student) => {
  const search = balanceSearch.toLowerCase();

  const matchesSearch =
    student.name.toLowerCase().includes(search) ||
    student.admission_number.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "All" ||
    getPaymentStatus(student) === statusFilter;

  return matchesSearch && matchesStatus;
});

// Calculate collections by payment method
const mpesaTotal = payments
  .filter((payment) => payment.payment_method === "M-Pesa")
  .reduce((total, payment) => total + Number(payment.amount), 0);

const bankTotal = payments
  .filter((payment) => payment.payment_method === "Bank")
  .reduce((total, payment) => total + Number(payment.amount), 0);

const cashTotal = payments
  .filter((payment) => payment.payment_method === "Cash")
  .reduce((total, payment) => total + Number(payment.amount), 0);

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
    student_id: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    method: "M-Pesa",
    reference_number: "",
  });

  setShowForm(false);
}

  // Record payment
 async function handleSubmit(e) {
  e.preventDefault();

  try {
    const response = await fetch("http://192.168.100.19:5000/api/fees", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        student_id: Number(formData.student_id),
        amount: Number(formData.amount),
        payment_date: formData.date,
        payment_method: formData.method,
        reference_number: formData.reference_number.trim() || null,
      }),
    });

    const data = await response.json();

   if (!response.ok) {
  if (data.message?.toLowerCase().includes("unique")) {
    throw new Error("This transaction reference number already exists.");
  }

  throw new Error(data.message || "Failed to record payment");
}

    const feesResponse = await fetch("http://192.168.100.19:5000/api/fees", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!feesResponse.ok) {
      throw new Error("Payment saved, but failed to refresh records");
    }

    const feesData = await feesResponse.json();

  await loadFees();

window.dispatchEvent(new Event("feesUpdated"));

resetForm();

    alert("Payment recorded successfully!");
  } catch (error) {
    console.error("Error recording payment:", error);
    alert(error.message);
  }
}

function handleEditClick(payment) {
  setEditingPayment(payment);

  setEditFormData({
    amount: payment.amount,
    payment_date: payment.payment_date,
    payment_method: payment.payment_method,
    reference_number: payment.reference_number || "",
  });
}

async function handleUpdatePayment(e) {
  e.preventDefault();

  try {
    const response = await fetch(
      `http://192.168.100.19:5000/api/fees/${editingPayment.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
  ...editFormData,
  student_id: editingPayment.student_id,
}),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update payment.");
    }

    await loadFees();

    setEditingPayment(null);

    alert("Payment updated successfully!");

  } catch (error) {
    console.error("Update payment error:", error);
    alert(error.message);
  }
}

  // Delete payment
 async function handleDelete(id) {
  if (window.confirm("Delete this payment record?")) {
    const confirmDelete = window.confirm(
  "Are you sure you want to delete this payment? This action cannot be undone."
);

if (!confirmDelete) {
  return;
}
    try {
      const response = await fetch(
        `http://192.168.100.19:5000/api/fees/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete payment");
      }

      await loadFees();

      alert("Payment deleted successfully!");
    } catch (error) {
      console.error("Error deleting payment:", error);
      alert(error.message);
    }
  }
}

function exportFeeBalances() {
  const headers = [
    "Student",
    "Admission Number",
    "Expected Fees",
    "Total Paid",
    "Balance",
    "Status",
  ];

  const rows = filteredFeeBalances.map((student) => [
    student.name,
    student.admission_number,
    student.expected_fees,
    student.total_paid,
    student.balance,
    getPaymentStatus(student),
  ]);

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "student-fee-balances.csv";
  link.click();

  URL.revokeObjectURL(url);
}

// Search payments
const filteredPayments = payments.filter((payment) => {
  const matchesSearch = `${payment.name} ${payment.admission_number} ${payment.payment_method} ${payment.reference_number || ""}`
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesMethod =
    methodFilter === "All" ||
    payment.payment_method === methodFilter;

  return matchesSearch && matchesMethod;
});

// Export payment records to CSV
function exportPayments() {
  const headers = [
    "Student",
    "Admission Number",
    "Amount",
    "Payment Date",
    "Payment Method",
    "Reference Number",
  ];

  const rows = filteredPayments.map((payment) => [
    payment.name,
    payment.admission_number,
    payment.amount,
    payment.payment_date,
    payment.payment_method,
    payment.reference_number || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "school-fee-payments.csv";
  link.click();

  URL.revokeObjectURL(url);
}

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            School Fees
          </h1>

          <p className="text-slate-500 text-sm mt-1">
            Record and monitor student fee payments.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          <Plus size={18} />
          Record Payment
        </button>

      </div>

      {/* Fee Statistics */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6 items-stretch">

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Collected</p>

          <h3 className="text-2xl font-bold text-green-600 mt-1">
            KSh {totalCollected.toLocaleString("en-KE")}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Transactions</p>

          <h3 className="text-2xl font-bold text-slate-800 mt-1">
            {payments.length}
          </h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Payment Methods</p>

          <h3 className="text-2xl font-bold text-slate-800 mt-1">
            {new Set(payments.map((payment) => payment.payment_method)).size}
          </h3>
        </div>

      </div>

      {/* Fee Balance Summary */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">Expected Fees</p>
    <h3 className="text-xl font-bold text-blue-600 mt-2">
      KSh {totalExpectedFees.toLocaleString("en-KE")}
    </h3>
  </div>

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">Total Collected</p>
    <h3 className="text-xl font-bold text-green-600 mt-2">
      KSh {totalCollectedFees.toLocaleString("en-KE")}
    </h3>
  </div>

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">Outstanding Balance</p>
    <h3 className="text-xl font-bold text-red-600 mt-2">
      KSh {totalOutstandingFees.toLocaleString("en-KE")}
    </h3>
  </div>

</div>

      {/* Payment Method Breakdown */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">M-Pesa Collections</p>
    <h3 className="text-xl font-bold text-green-600 mt-2">
      KSh {mpesaTotal.toLocaleString("en-KE")}
    </h3>
  </div>

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">Bank Collections</p>
    <h3 className="text-xl font-bold text-blue-600 mt-2">
      KSh {bankTotal.toLocaleString("en-KE")}
    </h3>
  </div>

  <div className="bg-white p-5 rounded-xl border border-slate-200">
    <p className="text-sm text-slate-500">Cash Collections</p>
    <h3 className="text-xl font-bold text-orange-600 mt-2">
      KSh {cashTotal.toLocaleString("en-KE")}
    </h3>
  </div>

</div>


      {/* Payment Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              Record New Payment
            </h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
{/* Select Student */}
<div>
  <label className="block text-sm font-medium mb-2">
    Select Student
  </label>

  <select
    name="student_id"
    value={formData.student_id}
    onChange={handleChange}
    required
    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
  >
    <option value="">Choose a student</option>

    {students.map((student) => (
      <option key={student.id} value={student.id}>
        {student.name} ({student.admission_number})
      </option>
    ))}
  </select>
</div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Amount (KSh)
              </label>

              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                min="1"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            {/* Payment Date */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Payment Date
              </label>

              <input
                type="date"
                max={new Date().toISOString().split("T")[0]}
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            {/* Reference Number */}
<div>
  <label className="block text-sm font-medium mb-2">
    Reference Number
  </label>

  <input
    type="text"
    name="reference_number"
    value={formData.reference_number}
    onChange={handleChange}
    placeholder="Enter transaction reference"
    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
  />
</div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Payment Method
              </label>

              <select
                name="method"
                value={formData.method}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              >
                <option value="M-Pesa">M-Pesa</option>
                <option value="Bank">Bank</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                Save Payment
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


{/* Student Fee Balances */}
<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
  <h2 className="text-lg font-semibold text-slate-800">
    Student Fee Balances
  </h2>

  <button
    onClick={exportFeeBalances}
    disabled={filteredFeeBalances.length === 0}
    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <Download size={18} />
    Export Balances CSV
  </button>
</div>

  <div className="flex flex-col md:flex-row gap-3 mb-4">
  <div className="relative flex-1">
    <Search
      size={18}
      className="absolute left-3 top-3 text-slate-400"
    />

    <input
      type="text"
      placeholder="Search student or admission number..."
      value={balanceSearch}
      onChange={(e) => setBalanceSearch(e.target.value)}
      className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2 outline-blue-500"
    />
  </div>

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="border border-slate-300 rounded-lg px-4 py-2 outline-blue-500"
  >
    <option value="All">All Statuses</option>
    <option value="Paid">Paid</option>
    <option value="Partially Paid">Partially Paid</option>
    <option value="Unpaid">Unpaid</option>
    <option value="Not set">Not set</option>
  </select>
</div>


  <div className="overflow-x-auto">
    <table className="w-full text-left">
      <thead>
        <tr className="border-b border-slate-200 text-sm text-slate-500">
          <th className="p-3">Student</th>
          <th className="p-3">Admission No.</th>
          <th className="p-3">Expected Fees</th>
          <th className="p-3">Total Paid</th>
          <th className="p-3">Balance</th>
          <th className="p-3">Status</th>
        </tr>
      </thead>

      <tbody>
       {filteredFeeBalances.map((student) => (
          <tr key={student.student_id} className="border-b border-slate-100">
            <td className="p-3 font-medium text-slate-800">
              {student.name}
            </td>

            <td className="p-3 text-slate-600">
              {student.admission_number}
            </td>

            <td className="p-3">
              KSh {Number(student.expected_fees || 0).toLocaleString("en-KE")}
            </td>

            <td className="p-3 text-green-600">
              KSh {Number(student.total_paid || 0).toLocaleString("en-KE")}
            </td>

            <td className="p-3 text-red-600">
              KSh {Number(student.balance || 0).toLocaleString("en-KE")}
            </td>

           <td className="p-3">
  <span
    className={`px-3 py-1 rounded-full text-xs font-medium ${
      getPaymentStatus(student) === "Paid"
        ? "bg-green-100 text-green-700"
        : getPaymentStatus(student) === "Partially Paid"
        ? "bg-yellow-100 text-yellow-700"
        : getPaymentStatus(student) === "Unpaid"
        ? "bg-red-100 text-red-700"
        : "bg-slate-100 text-slate-600"
    }`}
  >
    {getPaymentStatus(student)}
  </span>
</td>
          </tr>
        ))}

        {filteredFeeBalances.length === 0 && (
          <tr>
            <td colSpan="6" className="p-6 text-center text-slate-500">
              No student fee balances found.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>

<button
  onClick={exportPayments}
  disabled={loading || filteredPayments.length === 0}
  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg mb-4"
>
  <Download size={18} />
  Export CSV
</button>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-5">

        <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-3">

          <Search size={19} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search payment records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full py-3 outline-none text-sm"
          />

        </div>

      </div>

      <select
  value={methodFilter}
  onChange={(e) => setMethodFilter(e.target.value)}
  className="border border-slate-300 rounded-lg p-3 outline-blue-500"
>
  <option value="All">All Payment Methods</option>
  <option value="M-Pesa">M-Pesa</option>
  <option value="Bank">Bank</option>
  <option value="Cash">Cash</option>
</select>

{error && (
  <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 flex items-center justify-between">
    <span>{error}</span>

    <button
      onClick={loadFees}
      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
    >
      Retry
    </button>
  </div>
)}

      {/* Payment History */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-slate-50 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Admission No.</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Date</th>
              <th className="p-4">Payment Method</th>
              <th className="p-4 text-left">Reference No.</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredPayments.map((payment) => (
              <tr key={payment.id} className="text-sm">

                <td className="p-4 font-medium">
                  {payment.name}
                </td>

                <td className="p-4">
                 {payment.admission_number}
                </td>

                <td className="p-4">
                  KSh{Number(payment.amount).toLocaleString("en-KE")}
                </td>

                <td className="p-4">
             {payment.payment_date}
                </td>

                <td className="p-4">
           {payment.payment_method}
                </td>

                <td className="p-4">
  {payment.reference_number || "—"}
</td>

<td className="p-4">
  <div className="flex items-center gap-3">
    <button
      onClick={() => setSelectedPayment(payment)}
      className="text-blue-600 hover:text-blue-800"
      title="View payment details"
    >
      View
    </button>

    <button
  onClick={() => setReceiptPayment(payment)}
  className="text-green-600 hover:text-green-800 p-2 rounded-lg"
  title="Generate receipt"
>
  Generate Receipt
</button>

    <button
  onClick={() => handleEditClick(payment)}
  className="text-blue-600 hover:text-blue-800 p-2 rounded-lg"
  title="Edit payment"
  aria-label={`Edit payment for ${payment.name}`}
>
  <Pencil size={18} />
</button>

    <button
      onClick={() => handleDelete(payment.id)}
      className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
      aria-label={`Delete payment for ${payment.name}`}
      title="Delete payment"
    >
      <Trash2 size={18} />
    </button>
  </div>
</td>

              </tr>
            ))}

{loading ? (
  <tr>
    <td colSpan="7" className="p-8 text-center text-slate-500">
      Loading payment records...
    </td>
  </tr>
) : filteredPayments.length === 0 ? (
  <tr>
    <td colSpan="7" className="p-8 text-center text-slate-500">
      No payment records found.
    </td>
  </tr>
) : null}
          </tbody>

        </table>

      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredPayments.length} of {payments.length} payment records
      </p>

      {editingPayment && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
      <h2 className="text-xl font-bold text-slate-800 mb-6">
        Edit Payment
      </h2>

      <form onSubmit={handleUpdatePayment} className="space-y-4">

        <div>
          <label className="block text-sm font-medium mb-1">
            Amount (KSh)
          </label>
          <input
            type="number"
            min="1"
            required
            value={editFormData.amount}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                amount: e.target.value,
              })
            }
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Payment Date
          </label>
          <input
            type="date"
            required
            value={editFormData.payment_date}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                payment_date: e.target.value,
              })
            }
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Payment Method
          </label>
          <select
            value={editFormData.payment_method}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                payment_method: e.target.value,
              })
            }
            className="w-full border rounded-lg p-3"
          >
            <option value="M-Pesa">M-Pesa</option>
            <option value="Bank">Bank</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Reference Number
          </label>
          <input
            type="text"
            value={editFormData.reference_number}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                reference_number: e.target.value,
              })
            }
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => setEditingPayment(null)}
            className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
          >
            Save Changes
          </button>
        </div>

      </form>
    </div>
  </div>
)}

<PaymentReceipt
  payment={receiptPayment}
  onClose={() => setReceiptPayment(null)}
/>

      {selectedPayment && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800">
          Payment Details
        </h2>

        <button
          onClick={() => setSelectedPayment(null)}
          className="text-slate-500 hover:text-slate-800 text-xl"
        >
          &times;
        </button>
      </div>

      <div className="space-y-4">

        <div>
          <p className="text-sm text-slate-500">Student Name</p>
          <p className="font-medium">{selectedPayment.name}</p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Admission Number</p>
          <p className="font-medium">{selectedPayment.admission_number}</p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Amount Paid</p>
          <p className="font-semibold text-green-600">
            KSh {Number(selectedPayment.amount).toLocaleString("en-KE")}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Payment Date</p>
          <p className="font-medium">{selectedPayment.payment_date}</p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Payment Method</p>
          <p className="font-medium">{selectedPayment.payment_method}</p>
        </div>

        <div>
          <p className="text-sm text-slate-500">Reference Number</p>
          <p className="font-medium">
            {selectedPayment.reference_number || "Not provided"}
          </p>
        </div>

      </div>

      <button
        onClick={() => setSelectedPayment(null)}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
      >
        Close
      </button>

    </div>
  </div>
)}

    </div>
  );
} 

export default Fees;
