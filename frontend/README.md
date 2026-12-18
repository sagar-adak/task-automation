# Smart Task Automation (Frontend)

A responsive React.js SaaS dashboard for automated daily employee task scheduling, live `Asia/Kolkata` (IST) reminders, target tracking, notifications, employee management, and analytics.

---

## Setup Instructions

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Run linter:
   ```bash
   npm run lint
   ```

---

## Implemented Features

- **SaaS Dashboard & Navigation**: Collapsible sidebar, responsive mobile drawer, live `Asia/Kolkata` date & digital clock, unread notification badge, and employee profile switcher.
- **Daily Schedule (`Asia/Kolkata`)**: Default 12-item operational schedule (`Daily Training`, `GMB New Client Calls`, `CRM Calls`, `Client WhatsApp Follow-up`, `Work Update`, `Positive Leads`, `Old Client Follow-up`, `Client Calling`, `Complete Pending Tasks`, and scheduled `Short Breaks`) with automatic status calculation (`Upcoming`, `Pending`, `In Progress`, `Completed`, `Overdue`).
- **Task Management & LocalStorage**: Full CRUD (add, edit, delete with confirmation), start/complete task actions, priority, employee assignment, recurrence, reminder lead time, numeric target achievement tracking, search & filters, and per-date completion records stored in `localStorage`.
- **Automatic Client-Side Reminder System (`useTaskScheduler.js`)**:
  - Pre-start reminders (configurable, default 5 minutes prior)
  - Task start & break popups with `Start Task`, `Mark as Completed`, `Snooze for 5 Minutes`, and `Dismiss`
  - Live countdown timer to the next upcoming task
  - Overdue task warnings & configurable hourly work update reminders
  - Duplicate prevention, visibility/focus schedule recheck, `react-hot-toast` alerts, Web Audio API notification chimes (with browser audio unlock button), and immediate `Test Reminder` demo trigger.
- **Notification Center**: Filterable history (task start, upcoming, overdue, break, hourly update, completed), read/unread state, mark all read, and clear history.
- **Employee Management & Demo Role Switcher**: Add/edit/delete employees, search, live performance metrics, and instant switching between `Admin` and `Employee` views.
- **Reports & Analytics (Recharts)**: Daily task completion bar chart, today's distribution donut chart, weekly performance area chart, positive leads vs target chart, date range filter, and employee performance table.
- **Settings**: Toggle sound/popups, reminder lead time, hourly update intervals, working days, office hours, Light/Dark mode, and Reset Demo Data with confirmation.

---

## Architecture

```text
src/
├── components/   # Reusable UI shell (Layout, Sidebar, Navbar, ReminderPopup, TaskBadges, WorkUpdateModal)
├── context/      # Shared React Context API state (AppContext)
├── data/         # Default tasks, employees, historical metrics, and settings
├── hooks/        # Client-side scheduler hook (useTaskScheduler)
├── pages/        # Route views (Dashboard, DailySchedule, TaskManagement, Employees, Notifications, Reports, Settings)
├── services/     # LocalStorage-backed service layer structured for REST API replacement
└── utils/        # Asia/Kolkata time helpers & Web Audio synthesizer
```

---

## Current Limitations

- **Client-Side Only**: All state is persisted locally in browser `localStorage`; clearing browser storage resets data, and state is not shared across devices.
- **Browser Tab Execution**: Automatic reminders and sounds run only while the web app is open in a browser tab. Browser autoplay policies require clicking **Enable Sound** once per session if audio was not previously unlocked.
- **Demo Authentication**: Role switching (`Admin` / `Employee`) is client-side for demonstration only—no real login, JWT, or authorization enforcement exists yet.

---

## Future Backend Integration Plan

The `src/services/` layer (`taskService.js`, `employeeService.js`, `notificationService.js`, `settingsService.js`) is isolated from UI components so it can be swapped cleanly with REST API & real-time endpoints:

1. **REST API (Node.js + Express + MongoDB/PostgreSQL)**: Replace `storageService` calls inside `src/services/*` with `fetch`/Axios calls to `/api/tasks`, `/api/daily-records`, `/api/employees`, `/api/notifications`, and `/api/settings`.
2. **Authentication & RBAC**: Add JWT/session login and enforce Admin vs Employee permissions server-side.
3. **Real-Time Alerts & Background Jobs**: Connect Socket.io / Web Push for multi-device reminders and server-side cron scheduling + WhatsApp Business API integration for automated follow-ups and work updates.
