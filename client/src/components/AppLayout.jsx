// Main page shell with top navbar (navigation links, user email, Log out button) and page outlet.
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, BookOpen, LogOut, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 font-semibold text-emerald-700 text-lg">
              <TrendingUp className="w-5 h-5" />
              <span>Trade Journal</span>
            </div>

            <nav className="flex items-center gap-1" aria-label="Main navigation">
              <NavLink to="/" end className={navLinkClass}>
                <BookOpen className="w-4 h-4" />
                <span>Trades</span>
              </NavLink>
              <NavLink to="/stats" className={navLinkClass}>
                <BarChart3 className="w-4 h-4" />
                <span>Statistics</span>
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 truncate max-w-[200px] sm:max-w-none">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
