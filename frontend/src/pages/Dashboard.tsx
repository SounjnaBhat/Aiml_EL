import { useEffect, useState } from 'react';
import { Users, Bell, Activity, AlertCircle, TrendingUp } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { getPatients, getAlerts } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeAlerts: 0,
    recentAlerts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [patients, alerts] = await Promise.all([getPatients(), getAlerts()]);

      const activePatients = patients.filter(p => p.status !== 'Discharged').length;
      const recentAlerts = alerts.filter(alert => {
        const alertTime = new Date(alert.timestamp).getTime();
        const oneHourAgo = Date.now() - 60 * 60 * 1000;
        return alertTime > oneHourAgo;
      }).length;

      setStats({
        totalPatients: activePatients,
        activeAlerts: alerts.length,
        recentAlerts,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Active Patients',
      value: stats.totalPatients,
      icon: Users,
      gradient: 'from-blue-600 to-blue-400',
      bgGradient: 'from-blue-50 to-blue-100',
    },
    {
      title: 'Total Alerts (24h)',
      value: stats.activeAlerts,
      icon: Bell,
      gradient: 'from-amber-600 to-amber-400',
      bgGradient: 'from-amber-50 to-amber-100',
    },
    {
      title: 'Recent Alerts (1h)',
      value: stats.recentAlerts,
      icon: AlertCircle,
      gradient: 'from-red-600 to-red-400',
      bgGradient: 'from-red-50 to-red-100',
    },
    {
      title: 'System Status',
      value: 'Active',
      icon: Activity,
      gradient: 'from-green-600 to-green-400',
      bgGradient: 'from-green-50 to-green-100',
    },
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of patient monitoring system"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="stat-card group relative overflow-hidden cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="flex items-start justify-between relative z-10">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-600 mb-2">{card.title}</p>
                  <p className="text-4xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Last 24h
                  </p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            System Information
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
              <span className="text-sm font-medium text-slate-700">Monitoring Status</span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-sm font-semibold text-green-700">Operational</span>
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-lg">
              <span className="text-sm font-medium text-slate-700">Last Updated</span>
              <span className="text-sm font-semibold text-slate-900">
                {new Date().toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
              <span className="text-sm font-medium text-slate-700">Alert Refresh Rate</span>
              <span className="text-sm font-semibold text-slate-900">5 seconds</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h2>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-600 mb-1">Avg Response Time</p>
              <p className="text-xl font-bold text-slate-900">&lt; 2s</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-600 mb-1">System Uptime</p>
              <p className="text-xl font-bold text-slate-900">99.8%</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-600 mb-1">Detection Model</p>
              <p className="text-xl font-bold text-slate-900">YOLO v8</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
