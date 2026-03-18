import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutGrid, Activity, History, Settings } from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, to }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        isActive 
          ? 'bg-primary-900/30 border border-primary-500/30 text-primary-400 drop-shadow-[0_0_5px_rgba(0,153,255,0.8)] ' 
          : 'text-slate-400 hover:bg-slate-800/60'
      }`
    }
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </NavLink>
);

const Layout = () => {
  return (
    <div className="flex h-screen bg-slate-800/40 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border border-slate-800 shadow-neon border-r border-slate-700/50 flex flex-col ">
        <div className="p-6 border-b border-slate-700/30 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center text-white font-bold shadow-md">
            H
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
            Halleyx
          </h1>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarItem to="/workflows" icon={LayoutGrid} label="Workflows" />
          <SidebarItem to="/executions" icon={Activity} label="Active Executions" />
          <SidebarItem to="/audit" icon={History} label="Audit Log" />
          <SidebarItem to="/settings" icon={Settings} label="Settings" />
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Top Header */}
        <header className="h-16 bg-slate-900 border border-slate-800 shadow-neon border-b border-slate-700/50 flex items-center px-8  justify-between shrink-0">
          <h2 className="text-lg font-semibold text-slate-100">Workspace</h2>
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white  flex items-center justify-center text-sm font-medium text-slate-400">
              admin
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
