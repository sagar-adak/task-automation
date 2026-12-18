import { CheckCircle2, Edit3, Trash2, UserCheck, UserX, XCircle } from 'lucide-react';

const STATUS_BADGE_META = {
  active: {
    label: 'Active',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  },
  pending: {
    label: 'Pending',
    cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  },
  rejected: {
    label: 'Rejected',
    cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
  },
  inactive: {
    label: 'Inactive',
    cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
};

function normalizeStatusKey(rawStatus) {
  const val = String(rawStatus || 'active').trim().toLowerCase();
  if (val === 'pending' || val === 'pending approval') return 'pending';
  if (val === 'rejected') return 'rejected';
  if (val === 'inactive') return 'inactive';
  return 'active';
}

/**
 * Displays an employee directory card with status badge, task metrics,
 * and Admin-only approval/activation controls.
 */
export default function EmployeeCard({
  employee,
  isCurrent,
  isAdmin,
  onEdit,
  onApprove,
  onReject,
  onToggleStatus,
  onDelete,
}) {
  const initials = employee.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const statusKey = normalizeStatusKey(employee.status);
  const statusMeta = STATUS_BADGE_META[statusKey] || STATUS_BADGE_META.active;

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-slate-900 ${
        isCurrent
          ? 'border-indigo-300 ring-1 ring-indigo-200 dark:border-indigo-700 dark:ring-indigo-900'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${employee.avatarColor || 'bg-indigo-600'}`}
          >
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {employee.name}
              </h3>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {employee.id}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.cls}`}
              >
                {statusMeta.label}
              </span>
              {isCurrent && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  You
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {employee.designation} · {employee.department}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(employee)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
              title="Edit employee"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(employee)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
              title="Delete employee"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/70">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Assigned</p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            {employee.assignedCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Completed</p>
          <p className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {employee.completedCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Pending</p>
          <p className="mt-0.5 text-sm font-bold text-amber-600 dark:text-amber-400">
            {employee.pendingCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Score</p>
          <p className="mt-0.5 text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {employee.performance}%
          </p>
        </div>
      </div>

      {/* Performance Bar & Admin Status Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-28 flex-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${employee.performance}%` }}
            />
          </div>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1.5">
            {statusKey === 'pending' && (
              <>
                <button
                  type="button"
                  onClick={() => onApprove?.(employee)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => onReject?.(employee)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </button>
              </>
            )}

            {statusKey === 'active' && !isCurrent && (
              <button
                type="button"
                onClick={() => onToggleStatus?.(employee, 'inactive')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <UserX className="h-3.5 w-3.5" />
                Deactivate
              </button>
            )}

            {(statusKey === 'inactive' || statusKey === 'rejected') && (
              <button
                type="button"
                onClick={() => onToggleStatus?.(employee, 'active')}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Activate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
