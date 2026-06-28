import React from 'react';
import { 
  LayoutDashboard, Users, Code2, Trophy, BarChart3, ListFilter, LogOut, ShieldAlert
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user, logoutUser, activeContest } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'participants', label: 'Participants', icon: Users },
    { id: 'submissions', label: 'Submissions', icon: Code2 },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'activities', label: 'Activities', icon: ListFilter }
  ];

  return (
    <aside className="w-64 glass-panel border-r border-brand-border h-screen flex flex-col justify-between p-6">
      <div>
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3 mb-8 px-2">
          <div className="bg-gradient-to-tr from-brand-violet to-brand-cyan p-2.5 rounded-xl shadow-lg animate-pulse-slow">
            <Trophy className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-white">CodeChef</h1>
            <p className="text-[10px] text-brand-cyan uppercase tracking-widest font-semibold">Contest Control</p>
          </div>
        </div>

        {/* Selected Contest details (Quick Status Badge) */}
        {activeContest && (
          <div className="mb-6 p-4 rounded-xl bg-brand-card/40 border border-brand-border/40">
            <p className="text-[11px] text-gray-400 font-medium truncate">{activeContest.name}</p>
            <div className="flex items-center mt-2 space-x-2">
              <span className={`h-2.5 w-2.5 rounded-full ${
                activeContest.status === 'live' ? 'bg-green-500 animate-ping' :
                activeContest.status === 'ended' ? 'bg-red-500' : 'bg-yellow-500'
              }`} />
              <span className="text-xs font-semibold capitalize text-gray-200">
                {activeContest.status}
              </span>
              {activeContest.freeze_start_time && (
                <span className="text-[9px] bg-blue-500/25 text-blue-300 border border-blue-500/30 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">
                  Frozen
                </span>
              )}
            </div>
          </div>
        )}

        {/* Menu Navigation */}
        <nav className="space-y-1.5">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-gradient-to-r from-brand-violet/20 to-brand-pink/5 text-white border-l-4 border-brand-violet shadow-inner'
                    : 'text-gray-400 hover:bg-brand-card hover:text-white border-l-4 border-transparent'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-brand-violet' : 'text-gray-400'}`} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="space-y-4">
        {user && (
          <div className="flex items-center space-x-3 p-3 bg-brand-card/30 border border-brand-border/40 rounded-2xl">
            <div className="bg-brand-violet/20 h-10 w-10 rounded-full flex items-center justify-center border border-brand-violet/40">
              <span className="text-brand-violet font-bold uppercase text-sm">
                {user.username.slice(0, 2)}
              </span>
            </div>
            <div className="truncate flex-1">
              <p className="text-sm font-semibold text-white truncate">{user.username}</p>
              <div className="flex items-center space-x-1.5">
                <ShieldAlert className="h-3 w-3 text-brand-cyan" />
                <span className="text-[10px] uppercase font-bold text-brand-cyan tracking-wider truncate">
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logoutUser}
          className="w-full flex items-center justify-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40 py-2.5 rounded-xl transition-all text-xs font-semibold"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
