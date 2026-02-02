import { useEffect, useState } from 'react';
import { RefreshCw, Bell, AlertTriangle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAlerts, Alert } from '../services/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSignConfig = (sign: string) => {
    const config: Record<string, { badge: string; bg: string; icon: string }> = {
      Help: { badge: 'bg-red-100 text-red-700', bg: 'border-l-4 border-red-500', icon: '🆘' },
      Pain: { badge: 'bg-amber-100 text-amber-700', bg: 'border-l-4 border-amber-500', icon: '😣' },
      Water: { badge: 'bg-blue-100 text-blue-700', bg: 'border-l-4 border-blue-500', icon: '💧' },
      Bathroom: { badge: 'bg-green-100 text-green-700', bg: 'border-l-4 border-green-500', icon: '🚽' },
      Emergency: { badge: 'bg-red-100 text-red-700', bg: 'border-l-4 border-red-600', icon: '🚨' },
    };
    return config[sign] || { badge: 'bg-slate-100 text-slate-700', bg: 'border-l-4 border-slate-500', icon: '📌' };
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <PageHeader
        title="Alert History"
        subtitle="Real-time alerts from the last 24 hours"
        action={
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
            <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
            <span className="text-sm font-medium text-blue-700">Auto-refreshing (5s)</span>
          </div>
        }
      />

      {alerts.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 font-medium mb-1">No alerts in the last 24 hours</p>
          <p className="text-sm text-slate-500">System is monitoring all patients</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="card p-4 bg-blue-50 border-l-4 border-blue-500">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-blue-900">Total Alerts</p>
                <p className="text-xs text-blue-700">{alerts.length} alerts recorded</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {alerts.map((alert, index) => {
              const config = getSignConfig(alert.sign);
              return (
                <div key={alert.id || index} className={`card p-4 ${config.bg} hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group`}>
                  <div className="flex items-start gap-4">
                    <span className="text-3xl group-hover:scale-125 transition-transform duration-300">{config.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-slate-950">{alert.patient_name || alert.patient_id}</span>
                        <span className={`badge text-xs ${config.badge} group-hover:scale-105 transition-transform`}>
                          {alert.sign}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
                        <div>
                          <p className="text-xs text-slate-600">Patient ID</p>
                          <p className="text-sm font-medium text-slate-900 font-mono">{alert.patient_id}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-600">Bed Number</p>
                          <p className="text-sm font-medium text-slate-900">{alert.bed_number || 'N/A'}</p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-xs text-slate-600">Time</p>
                          <p className="text-sm font-medium text-slate-900">{formatTimestamp(alert.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 whitespace-nowrap bg-slate-100 px-2.5 py-1 rounded-lg group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">#{index + 1}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;
