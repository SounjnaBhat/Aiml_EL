import { Link, useLocation } from 'react-router-dom';
import { Home, UserPlus, Users, Bell, Monitor, Stethoscope } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/register', label: 'Register Patient', icon: UserPlus },
    { path: '/patients', label: 'Manage Patients', icon: Users },
    { path: '/alerts', label: 'Alerts', icon: Bell },
    { path: '/monitoring', label: 'Monitoring', icon: Monitor },
  ];

  return (
    <div className="h-screen w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 fixed left-0 top-0 flex flex-col shadow-2xl">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">HealthGuard</h1>
            <p className="text-xs text-slate-400">Patient Monitoring</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 mb-2 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-lg p-3">
          <p className="text-xs text-slate-300">System Status</p>
          <p className="text-sm font-semibold text-green-400 mt-1">Operational</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
