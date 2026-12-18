/**
 * Renders the employee performance breakdown table for Reports & Analytics.
 */
export default function EmployeePerformanceTable({ rows }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Employee Performance Summary
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="px-4 py-3">Completed</th>
              <th className="px-4 py-3">Pending</th>
              <th className="px-4 py-3">Overdue</th>
              <th className="px-4 py-3">Performance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((emp) => (
              <tr key={emp.id}>
                <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                  {emp.name}{' '}
                  <span className="ml-1 font-mono text-xs font-normal text-slate-400">
                    ({emp.id})
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                  {emp.designation}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{emp.assigned}</td>
                <td className="px-4 py-3 text-xs font-semibold text-emerald-600">
                  {emp.completed}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-amber-600">{emp.pending}</td>
                <td className="px-4 py-3 text-xs font-semibold text-rose-600">{emp.overdue}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${emp.pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {emp.pct}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
