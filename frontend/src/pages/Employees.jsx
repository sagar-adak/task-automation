import { CheckCircle2, Clock, Plus, Search, Users, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmployeeCard from '../components/employees/EmployeeCard';
import EmployeeFormModal from '../components/employees/EmployeeFormModal';
import { useApp } from '../hooks/useApp';
import { computeEmployeeMetrics } from '../utils/employeeMetrics';
import { formatTimestampIST } from '../utils/timeUtils';

const AVATAR_COLORS = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-violet-600',
  'bg-sky-600',
  'bg-rose-600',
];

const EMPTY_EMP = {
  id: '',
  name: '',
  designation: '',
  department: 'Client Acquisition',
  email: '',
  phone: '',
  shift: '10:00 AM - 07:00 PM IST',
  status: 'active',
  password: '',
  avatarColor: 'bg-indigo-600',
};

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'active', label: 'Active' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'inactive', label: 'Inactive' },
];

export default function Employees() {
  const {
    employees,
    allTasks,
    role,
    activeEmployeeId,
    addEmployee,
    editEmployee,
    approveEmployee,
    rejectEmployee,
    toggleEmployeeStatus,
    deleteEmployee,
  } = useApp();

  const isAdmin = role === 'Admin';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EMP);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enrichedEmployees = useMemo(
    () => computeEmployeeMetrics(employees, allTasks),
    [employees, allTasks],
  );

  const pendingRegistrations = useMemo(
    () =>
      enrichedEmployees.filter(
        (emp) => String(emp.status || '').toLowerCase() === 'pending',
      ),
    [enrichedEmployees],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return enrichedEmployees.filter((emp) => {
      const empStatus = String(emp.status || 'active').toLowerCase();
      const matchesStatus = statusFilter === 'all' || empStatus === statusFilter;
      const matchesSearch =
        !query ||
        emp.name.toLowerCase().includes(query) ||
        emp.id.toLowerCase().includes(query) ||
        emp.designation.toLowerCase().includes(query) ||
        (emp.email || '').toLowerCase().includes(query) ||
        (emp.department || '').toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [enrichedEmployees, search, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_EMP,
      id: `EMP-${101 + employees.length}`,
      avatarColor: AVATAR_COLORS[employees.length % AVATAR_COLORS.length],
    });
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingId(emp.id);
    setForm({
      id: emp.id,
      name: emp.name,
      designation: emp.designation,
      department: emp.department || '',
      email: emp.email || '',
      phone: emp.phone || '',
      shift: emp.shift || '10:00 AM - 07:00 PM IST',
      status: emp.status || 'active',
      password: '',
      avatarColor: emp.avatarColor || 'bg-indigo-600',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.designation.trim()) return;
    if (editingId) {
      await editEmployee(editingId, form);
    } else {
      await addEmployee(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {isAdmin ? 'Employee Management & Approvals' : 'Employees Directory'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Approve pending employee registrations, manage account status, and monitor performance'
              : 'Read-only directory of active team members and shift details'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        )}
      </div>

      {/* Admin Employee Approval Section */}
      {isAdmin && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs dark:border-amber-900/60 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Employee Approval Queue
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Review new employee self-registrations before granting system login access
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              {pendingRegistrations.length} Pending
            </span>
          </div>

          {pendingRegistrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2.5">Full Name</th>
                    <th className="px-3 py-2.5">Employee ID</th>
                    <th className="px-3 py-2.5">Email Address</th>
                    <th className="px-3 py-2.5">Designation</th>
                    <th className="px-3 py-2.5">Registration Date</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pendingRegistrations.map((emp) => (
                    <tr key={emp.id}>
                      <td className="px-3 py-3 font-semibold text-slate-900 dark:text-white">
                        {emp.name}
                      </td>
                      <td className="px-3 py-3 font-mono text-slate-600 dark:text-slate-300">
                        {emp.id}
                      </td>
                      <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                        {emp.email}
                      </td>
                      <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                        {emp.designation}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-500 dark:text-slate-400">
                        {emp.createdAt ? `${formatTimestampIST(emp.createdAt)} IST` : '—'}
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                          Pending
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => approveEmployee(emp.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectEmployee(emp.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              No pending employee registration requests right now.
            </div>
          )}
        </div>
      )}

      {/* Role Notice for Employee View */}
      {!isAdmin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p>
            <strong>Read-Only Employee Directory:</strong> View active team members and shift
            details. Only Administrators can approve registrations or modify employee accounts.
          </p>
        </div>
      )}

      {/* Search & Admin Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees by name, ID, email, designation, or department..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm shadow-xs focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const count =
                tab.key === 'all'
                  ? enrichedEmployees.length
                  : enrichedEmployees.filter(
                      (e) => String(e.status || 'active').toLowerCase() === tab.key,
                    ).length;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    statusFilter === tab.key
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Employee Cards */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((emp) => (
            <EmployeeCard
              key={emp.id}
              employee={emp}
              isCurrent={emp.id === activeEmployeeId}
              isAdmin={isAdmin}
              onEdit={openEditModal}
              onApprove={(target) => approveEmployee(target.id)}
              onReject={(target) => rejectEmployee(target.id)}
              onToggleStatus={(target, nextStatus) =>
                toggleEmployeeStatus(target.id, nextStatus)
              }
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          No employees found.
        </div>
      )}

      {isAdmin && (
        <EmployeeFormModal
          open={modalOpen}
          isEditing={Boolean(editingId)}
          form={form}
          onChange={setForm}
          onSubmit={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}

      {isAdmin && (
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Employee?"
          message={
            deleteTarget ? (
              <>
                Remove <strong>{deleteTarget.name}</strong> ({deleteTarget.id}) from the directory?
              </>
            ) : null
          }
          confirmLabel="Confirm Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteEmployee(deleteTarget.id);
            setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}
