function PaymentReceipt({ payment, onClose }) {
  if (!payment) return null;

  return (
   <div className="receipt-overlay fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
     <div className="receipt-content bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">
            Payment Receipt
          </h2>
          <p className="text-sm text-slate-500">
            School Management System
          </p>
        </div>

        <div className="border-t border-b border-dashed py-5 space-y-4">

            <div className="flex justify-between">
  <span className="text-slate-500">Receipt Number</span>
  <span className="font-bold text-blue-600">
    RCP-{String(payment.id).padStart(6, "0")}
  </span>
</div>

          <div className="flex justify-between">
            <span className="text-slate-500">Student Name</span>
            <span className="font-medium">{payment.name}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Admission Number</span>
            <span className="font-medium">{payment.admission_number}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span className="font-bold text-green-600">
              KSh {Number(payment.amount).toLocaleString("en-KE")}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Payment Date</span>
            <span className="font-medium">{payment.payment_date}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Payment Method</span>
            <span className="font-medium">{payment.payment_method}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Reference Number</span>
            <span className="font-medium">
              {payment.reference_number || "Not provided"}
            </span>
          </div>

        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Thank you for your payment.
        </p>

        <button
  onClick={() => window.print()}
  className="receipt-no-print w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
>
  Print Receipt
</button>

        <button
          onClick={onClose}
          className="receipt-no-print w-full mt-6 bg-slate-700 hover:bg-slate-800 text-white py-2 rounded-lg"
        >
          Close
        </button>

      </div>
    </div>
  );
}

export default PaymentReceipt;