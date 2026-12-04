
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-slate-500">
            {title}
          </p>

          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </h3>
        </div>

        <div className={`${color} p-3 rounded-lg`}>
          <Icon size={24} />
        </div>

      </div>

    </div>
  );
}

export default StatCard;
