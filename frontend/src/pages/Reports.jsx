import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Loader2,
  PhoneCall,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import EmployeePerformanceTable from '../components/reports/EmployeePerformanceTable';
import { useApp } from '../hooks/useApp';
import { analyticsService } from '../services/analyticsService';

const PIE_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#f43f5e'];

export default function Reports() {
  const { stats, role, activeEmployee } = useApp();
  const isAdmin = role === 'Admin';
  const [dateRange, setDateRange] = useState('7d');
  const [loadedRange, setLoadedRange] = useState('');
  const [reportData, setReportData] = useState({
    hasData: false,
    dailySeries: [],
    summary: {
      totalCompleted: 0,
      totalPending: 0,
      totalOverdue: 0,
      totalCalls: 0,
      totalLeads: 0,
      totalLeadTarget: 0,
    },
    employeePerformance: [],
  });

  const loading = loadedRange !== dateRange;

  useEffect(() => {
    let active = true;

    analyticsService
      .getPerformanceAnalytics(dateRange)
      .then((res) => {
        if (!active || !res) return;
        setReportData({
          hasData: Boolean(res.hasData),
          dailySeries: res.dailySeries || [],
          summary: res.summary || {
            totalCompleted: 0,
            totalPending: 0,
            totalOverdue: 0,
            totalCalls: 0,
            totalLeads: 0,
            totalLeadTarget: 0,
          },
          employeePerformance: res.employeePerformance || [],
        });
      })
      .catch(() => {
        if (!active) return;
        setReportData({
          hasData: false,
          dailySeries: [],
          summary: {
            totalCompleted: 0,
            totalPending: 0,
            totalOverdue: 0,
            totalCalls: 0,
            totalLeads: 0,
            totalLeadTarget: 0,
          },
          employeePerformance: [],
        });
      })
      .finally(() => {
        if (active) setLoadedRange(dateRange);
      });

    return () => {
      active = false;
    };
  }, [dateRange]);

  const statusPieData = useMemo(() => {
    return [
      { name: 'Completed', value: stats.completed },
      { name: 'In Progress', value: stats.inProgress },
      { name: 'Pending / Upcoming', value: stats.pending },
      { name: 'Overdue', value: stats.overdue },
    ].filter((item) => item.value > 0);
  }, [stats]);

  const { summary, dailySeries, employeePerformance } = reportData;
  const leadPct =
    summary.totalLeadTarget > 0
      ? Math.round((summary.totalLeads / summary.totalLeadTarget) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + Date Range Filter */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {isAdmin ? 'Reports & Analytics' : 'My Performance'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Real-time operational metrics calculated from MongoDB records'
              : `Personal task completion, calls, and positive leads for ${activeEmployee?.name}`}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {[
            { key: 'today', label: 'Today' },
            { key: '7d', label: 'Last 7 Days' },
            { key: '30d', label: 'Last 30 Days' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setDateRange(opt.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                dateRange === opt.key
                  ? 'bg-white text-indigo-700 shadow-xs dark:bg-indigo-600 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Completed vs Pending
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {summary.totalCompleted} / {summary.totalPending}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Completed vs remaining tasks in selected range
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Positive Leads vs Target
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {summary.totalLeads} / {summary.totalLeadTarget}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {leadPct}% lead target achievement
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Total Calls Completed
            </span>
            <PhoneCall className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {summary.totalCalls}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Calls logged across assigned tasks & updates
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Overdue Task Stats
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {summary.totalOverdue}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Today overdue: {stats.overdue} task(s)
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading analytics from MongoDB...
        </div>
      ) : dailySeries.length === 0 && statusPieData.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          No performance data available yet for the selected range.
        </div>
      ) : (
        <>
          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Daily Task Completion Breakdown
              </h3>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Completed, pending, and overdue tasks across selected period
              </p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="overdue" name="Overdue" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Today&apos;s Task Distribution
              </h3>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Live breakdown of today&apos;s {stats.total} scheduled tasks
              </p>

              {statusPieData.length > 0 ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                      >
                        {statusPieData.map((entry, idx) => (
                          <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                  No tasks scheduled for today.
                </div>
              )}
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Completion Rate Trend (%)
              </h3>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Daily completion percentage and positive leads from MongoDB
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="completionRate"
                      name="Completion Rate (%)"
                      stroke="#4f46e5"
                      fill="#c7d2fe"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="leads"
                      name="Positive Leads"
                      stroke="#10b981"
                      fill="#a7f3d0"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Positive Leads Achieved vs Target
              </h3>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Daily positive lead conversion against task targets
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="leads" name="Leads Achieved" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    <Bar
                      dataKey="targetLeads"
                      name="Target Leads"
                      fill="#cbd5e1"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {isAdmin && employeePerformance.length > 0 && (
        <EmployeePerformanceTable rows={employeePerformance} />
      )}
    </div>
  );
}
