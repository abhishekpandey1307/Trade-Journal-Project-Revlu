// Main page shell with responsive navbar (navigation links, user email, Log out button) and page outlet.
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, BookOpen, LogOut, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 sm:py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-emerald-700 text-lg shrink-0">
              <TrendingUp className="w-5 h-5" />
              <span>Trade Journal</span>
            </div>

            <div className="flex sm:hidden items-center gap-2">
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 w-full sm:w-auto" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              <BookOpen className="w-4 h-4" />
              <span>Trades</span>
            </NavLink>
            <NavLink to="/stats" className={navLinkClass}>
              <BarChart3 className="w-4 h-4" />
              <span>Statistics</span>
            </NavLink>
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            <span className="text-sm text-slate-600 truncate max-w-[180px] md:max-w-[240px]">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
