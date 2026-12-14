import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Briefcase,
  History,
  Bookmark,
  LogOut,
  RotateCcw,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTrading } from '../../context/TradingContext';
import { formatINR } from '../../utils/formatters';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { cashBalance, totalPortfolioValue, resetAccount } = useTrading();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Explore Stocks', path: '/explore', icon: Compass },
    { name: 'Portfolio', path: '/portfolio', icon: Briefcase },
    { name: 'Transactions', path: '/transactions', icon: History },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0e131f] border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-border">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-900/30">
              <TrendingUp className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white font-sans">
                Trade<span className="text-emerald-400">X</span>
              </span>
              <span className="ml-1.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                v1
              </span>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Virtual Cash & Account Box */}
        <div className="p-4 border-t border-border bg-[#0a0e17]">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-slate-400">Virtual Balance</span>
              <button
                type="button"
                onClick={resetAccount}
                title="Reset simulation back to ₹1,00,000"
                className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-base font-bold font-mono text-emerald-400">
              {formatINR(cashBalance)}
            </div>
            <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
              <span>Port: {formatINR(totalPortfolioValue, 0)}</span>
              <span className="text-emerald-500/80">Simulated</span>
            </div>
          </div>

          {/* User Account / Logout */}
          <div className="flex items-center justify-between mt-3 px-1">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold text-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'TR'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-slate-200 truncate">
                  {user?.name || 'Student Trader'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {user?.role || 'Virtual Account'}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-lg transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
