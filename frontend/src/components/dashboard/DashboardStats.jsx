import { AlertTriangle, CheckCircle2, Clock, ListTodo } from 'lucide-react';

/**
 * Renders the 4 KPI summary cards and the daily completion progress bar on the Dashboard.
 */
export default function DashboardStats({ stats }) {
  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      subtext: `${stats.inProgress} currently in progress`,
      icon: ListTodo,
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      subtext: `${stats.completionRate}% daily completion`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      subtext: `${stats.actionablePending} due now · ${stats.upcoming} upcoming`,
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      subtext: stats.overdue > 0 ? 'Requires immediate attention' : 'All tasks on schedule',
      icon: AlertTriangle,
      iconBg:
        stats.overdue > 0
          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-xl p-2.5 ${card.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{card.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Daily Progress Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Daily Task Completion Progress
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stats.completed} of {stats.total} scheduled tasks completed today ·{' '}
              {stats.callsCompleted} calls & {stats.leadsAchieved}/{stats.leadsTarget} positive leads
            </p>
          </div>
          <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
            {stats.completionRate}%
          </span>
        </div>

        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>
    </>
  );
}
