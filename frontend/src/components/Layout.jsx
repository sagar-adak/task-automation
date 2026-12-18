import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useTaskScheduler } from '../hooks/useTaskScheduler';
import Navbar from './Navbar';
import ReminderPopup from './ReminderPopup';
import Sidebar from './Sidebar';

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scheduler = useTaskScheduler();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          soundUnlocked={scheduler.soundUnlocked}
          onEnableSound={scheduler.handleEnableSound}
          onTriggerTestReminder={scheduler.triggerTestReminder}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet context={scheduler} />
          </div>
        </main>
      </div>

      <ReminderPopup
        popup={scheduler.activePopup}
        onStartTask={scheduler.handlePopupStartTask}
        onCompleteTask={scheduler.handlePopupCompleteTask}
        onSnooze={scheduler.snoozePopup}
        onDismiss={scheduler.dismissPopup}
      />
    </div>
  );
}
