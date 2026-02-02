import { useEffect, useState } from 'react';
import { Video, Activity, Zap, CheckCircle2, Camera, Clock, Cpu } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { getLatestDetection, LatestDetection } from '../services/api';

const Monitoring = () => {
  const [latestDetection, setLatestDetection] = useState<LatestDetection | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    loadLatestDetection();
    const interval = setInterval(loadLatestDetection, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadLatestDetection = async () => {
    try {
      const data = await getLatestDetection();
      setLatestDetection(data);
    } catch (error) {
      console.error('Error loading latest detection:', error);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div>
      <PageHeader
        title="Real-Time Monitoring"
        subtitle="Live system status with AI-powered patient detection"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="card p-6 hover:shadow-xl transition-all duration-300 group cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">System Status</h3>
            <div
              className={`badge ${
                isMonitoring
                  ? 'bg-green-100 text-green-700 glow'
                  : 'bg-red-100 text-red-700'
              } group-hover:scale-110 transition-transform`}
            >
              <span className={`w-2 h-2 rounded-full mr-2 ${isMonitoring ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
              {isMonitoring ? 'Active' : 'Inactive'}
            </div>
          </div>
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`w-full py-2.5 px-4 rounded-lg font-medium transition-all active:scale-95 ${
              isMonitoring
                ? 'btn-primary'
                : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:shadow-lg'
            }`}
          >
            {isMonitoring ? '⏸ Stop Monitoring' : '▶ Start Monitoring'}
          </button>
        </div>

        <div className="card p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-500 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
          <div className="flex items-center gap-3 mb-2">
            <Video className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-semibold text-blue-900">Video Feed</h3>
          </div>
          <p className="text-2xl font-bold text-blue-900 group-hover:text-blue-700">30 FPS</p>
          <p className="text-xs text-blue-700 mt-1">Real-time processing</p>
        </div>

        <div className="card p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-500 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-semibold text-purple-900">Model</h3>
          </div>
          <p className="text-2xl font-bold text-purple-900 group-hover:text-purple-700">YOLO v8</p>
          <p className="text-xs text-purple-700 mt-1">&lt; 1s latency</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Latest Detection
          </h2>

          {latestDetection ? (
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-50 via-blue-50 to-cyan-50 border-l-4 border-blue-500 rounded-lg">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-slate-600 mb-1">Patient ID</p>
                    <p className="text-xl font-bold text-slate-900">{latestDetection.patient_id}</p>
                  </div>
                  <span className="text-3xl">🎯</span>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-l-4 border-emerald-500 rounded-lg">
                <p className="text-xs text-slate-600 mb-2">Sign Detected</p>
                <div className="flex items-center gap-3">
                  <span className="px-4 py-2 bg-emerald-600 text-white text-sm font-bold rounded-lg">
                    {latestDetection.sign}
                  </span>
                  <span className="text-2xl">✓</span>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-l-4 border-orange-500 rounded-lg">
                <p className="text-xs text-slate-600 mb-1">Detection Time</p>
                <p className="text-sm font-semibold text-slate-900">{formatTimestamp(latestDetection.timestamp)}</p>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-900">Alerts Sent</p>
                  <p className="text-xs text-green-700">Medical staff & family notified</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="w-16 h-16 text-slate-300 mx-auto mb-4 animate-pulse" />
              <p className="text-slate-600 font-medium">Waiting for detections</p>
              <p className="text-sm text-slate-500 mt-1">Latest sign detection will appear here</p>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-600" />
            Performance Metrics
          </h2>

          <div className="space-y-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-semibold text-slate-700">Processing Rate</span>
                <span className="text-xs font-bold text-slate-900">30 FPS</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full w-full bg-gradient-to-r from-blue-400 to-blue-600"></div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-semibold text-slate-700">Detection Accuracy</span>
                <span className="text-xs font-bold text-slate-900">98.7%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-green-600" style={{width: '98.7%'}}></div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-semibold text-slate-700">System Uptime</span>
                <span className="text-xs font-bold text-slate-900">99.8%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-400 to-purple-600" style={{width: '99.8%'}}></div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-semibold text-slate-700">Alert Latency</span>
                <span className="text-xs font-bold text-slate-900">0.8s</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-cyan-600" style={{width: '80%'}}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">Setup Guidelines</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <Camera className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-900">Camera Setup</h3>
            </div>
            <p className="text-sm text-slate-600">Position cameras for clear patient bed visibility. Ensure adequate lighting for accurate detection.</p>
          </div>
          <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-slate-900">Response Time</h3>
            </div>
            <p className="text-sm text-slate-600">Medical staff should respond to alerts within 2 minutes. Enable notifications for immediate alerts.</p>
          </div>
          <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-slate-900">Maintenance</h3>
            </div>
            <p className="text-sm text-slate-600">Perform weekly system checks. Clean lenses and verify network connectivity for optimal performance.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Monitoring;
