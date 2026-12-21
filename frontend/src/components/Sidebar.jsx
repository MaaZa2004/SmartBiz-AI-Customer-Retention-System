import React from 'react';
import { LayoutDashboard, Users, Brain, LogOut } from 'lucide-react';
import { api } from '../services/api';

export const Sidebar = ({ activeTab, setActiveTab, onLogout }) => {
  const role = api.auth.getRole();

  const menuItems = [
    { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers Database', icon: Users },
    { id: 'simulator', label: 'Churn Simulator', icon: Brain },
  ];

  return (
    <aside className="w-64 shrink-0 bg-navy text-ivory border-r border-navy-light flex flex-col justify-between min-h-screen sticky top-0 h-screen">
      <div className="p-6">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 pb-6 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center font-serif font-bold text-lg text-navy shadow-gold">
            S
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold text-white tracking-wide leading-tight">SmartBiz AI</h1>
            <span className="text-[10px] uppercase font-semibold text-gold-bright tracking-[0.16em] block">
              Retention Intelligence
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="mt-8 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy ${
                  isActive
                    ? 'bg-gold-gradient text-navy font-semibold shadow-gold'
                    : 'text-ivory/80 hover:bg-navy-light hover:text-white'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Information & Logout */}
      <div className="p-6 border-t border-white/10">
        <div className="mb-4 px-1">
          <p className="text-[11px] text-ivory/70 font-medium uppercase tracking-wider">Role Access</p>
          <p className="text-sm font-semibold text-gold-bright capitalize mt-0.5">{role || 'User'}</p>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-ivory/90 border border-white/15 hover:bg-danger/20 hover:border-danger/60 hover:text-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
