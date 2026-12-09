import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Bell, CalendarClock, LayoutDashboard, LogOut, Menu, Moon, PiggyBank,
  Receipt, Sun, TrendingUp, User, Wallet, X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { fmtDate } from '../utils/format';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/income', label: 'Income', icon: TrendingUp },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/recurring', label: 'Recurring', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  
  { to: '/profile', label: 'Profile & Settings', icon: User },
];

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ unreadCount: 0, items: [] });
  const ref = useRef(null);

  const load = () => api.get('/notifications').then((r) => setData(r.data)).catch(() => {});

  useEffect(() => {
    load();
    const id = setInterval(load, 60000); // refresh every minute
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const markAll = async () => { await api.put('/notifications/read-all'); load(); };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(!open); if (!open) load(); }} className="btn-ghost relative !p-2" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {data.unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {data.unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="card absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] !p-0 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <span className="text-sm font-bold">Notifications</span>
            {data.unreadCount > 0 && <button onClick={markAll} className="text-xs font-semibold text-brand-600">Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {data.items.length === 0 && <p className="p-6 text-center text-sm text-slate-500">You're all caught up.</p>}
            {data.items.map((n) => (
              <div key={n.id} className={`border-b border-slate-100 px-4 py-3 text-sm last:border-0 dark:border-slate-800 ${n.seen ? 'opacity-60' : 'bg-brand-50/60 dark:bg-brand-500/10'}`}>
                <p>{n.message}</p>
                <p className="mt-1 text-xs text-slate-500">{fmtDate(n.createdAt.slice(0, 10))}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebar, setSidebar] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen">
      {sidebar && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setSidebar(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${sidebar ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white"><Wallet className="h-5 w-5" /></span>
            SmartSpend
          </div>
          <button className="lg:hidden" onClick={() => setSidebar(false)}><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setSidebar(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
              <Icon className="h-5 w-5" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <button onClick={handleLogout} className="btn-ghost mt-3 w-full"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-8">
          <button className="btn-ghost !p-2 lg:hidden" onClick={() => setSidebar(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <p className="hidden text-sm text-slate-500 lg:block">Welcome back, <span className="font-semibold text-slate-800 dark:text-slate-100">{user?.name?.split(' ')[0]}</span></p>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-ghost !p-2" aria-label="Toggle theme">{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <NotificationBell />
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
