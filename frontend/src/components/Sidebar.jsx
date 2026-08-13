import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileSearch,
  History,
  Briefcase,
  Users,
  BarChart3,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const studentLinks = [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/analyze', label: 'Analyze Resume', icon: FileSearch },
    { to: '/student/history', label: 'Analysis History', icon: History },
  ];

  const recruiterLinks = [
    { to: '/recruiter', label: 'Overview', icon: LayoutDashboard },
    { to: '/recruiter/bulk', label: 'Bulk Screening', icon: Users },
    { to: '/recruiter/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
    { to: '/admin/users', label: 'User Management', icon: UserCheck },
  ];

  const links = role === 'admin' ? adminLinks : (role === 'recruiter' ? recruiterLinks : studentLinks);

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 min-h-[calc(100vh-61px)] p-4 flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <h3 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Navigation — {role}
          </h3>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800">
        <div className="text-[11px] font-semibold text-slate-300">ResumeIQ v1.0 MVP</div>
        <div className="text-[10px] text-slate-500">Data Mavericks Hackathon</div>
      </div>
    </aside>
  );
};
