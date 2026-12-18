import { Bell, Calendar, Clock, LogOut, Menu, Volume2, VolumeX, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { useAuth } from '../hooks/useAuth';

export default function Navbar({
  onOpenMobileMenu,
  soundUnlocked,
  onEnableSound,
  onTriggerTestReminder,
}) {
  const { istNow, unreadCount, activeEmployee, role, settings } = useApp();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const initials = activeEmployee?.name
    ? activeEmployee.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left: Mobile toggle + App Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            Smart Task Automation
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
            Asia/Kolkata (IST) · Automated Daily Operations
          </p>
        </div>
      </div>

      {/* Right: Date, Clock, Sound/Test, Bell, Authenticated Profile & Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Current Date */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 xl:flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{istNow.formattedDate}</span>
        </div>

        {/* Live Digital Clock */}
        <div className="flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1.5 font-mono text-xs font-semibold text-indigo-700 sm:px-3 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{istNow.formattedTime}</span>
          <span className="hidden text-[10px] font-sans uppercase opacity-75 sm:inline">IST</span>
        </div>

        {/* Enable Sound button */}
        <button
          type="button"
          onClick={onEnableSound}
          title={
            soundUnlocked
              ? 'Notification audio active'
              : 'Click to enable reminder sounds in browser'
          }
          className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition md:inline-flex ${
            soundUnlocked && settings.soundEnabled
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {settings.soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span>{soundUnlocked ? 'Sound On' : 'Enable Sound'}</span>
        </button>

        {/* Test Reminder button */}
        <button
          type="button"
          onClick={onTriggerTestReminder}
          className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:inline-flex"
          title="Trigger demo reminder popup immediately"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Test Reminder</span>
        </button>

        {/* Notification Bell */}
        <Link
          to="/notifications"
          className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Authenticated User Profile & Logout */}
        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2 sm:pl-3 dark:border-slate-700">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs ${
              activeEmployee?.avatarColor || 'bg-indigo-600'
            }`}
          >
            {initials}
          </div>
          <div className="hidden text-left md:block">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {activeEmployee?.name}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  role === 'Admin'
                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {role}
              </span>
            </div>
            <p className="max-w-40 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {activeEmployee?.designation}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
