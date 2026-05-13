'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, AlertCircle, TrendingUp, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface SystemAlert {
  id: string;
  level: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: number;
  intersection?: string;
  resolved: boolean;
}

interface MonitoringDashboardProps {
  simulationRunning: boolean;
}

export function MonitoringDashboard({ simulationRunning }: MonitoringDashboardProps) {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [systemHealth, setSystemHealth] = useState(95);
  const [uptime, setUptime] = useState('99.9%');
  const [lastCheck, setLastCheck] = useState<number>(Date.now());

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      // Simulate alerts
      const random = Math.random();
      const newAlerts: SystemAlert[] = [];

      if (random > 0.85) {
        newAlerts.push({
          id: `alert-${Date.now()}`,
          level: 'warning',
          message: 'High congestion detected at Intersection 2',
          timestamp: Date.now(),
          intersection: 'Intersection 2',
          resolved: false,
        });
      }

      if (random > 0.92) {
        newAlerts.push({
          id: `alert-${Date.now() + 1}`,
          level: 'info',
          message: 'Signal optimization applied at Intersection 1',
          timestamp: Date.now(),
          intersection: 'Intersection 1',
          resolved: false,
        });
      }

      if (random > 0.95) {
        newAlerts.push({
          id: `alert-s3-${Date.now()}`,
          level: 'info',
          message: 'Simulation telemetry snapshot uploaded to S3',
          timestamp: Date.now(),
          resolved: false,
        });
      }

      if (random > 0.97) {
        newAlerts.push({
          id: `alert-sagemaker-${Date.now()}`,
          level: 'info',
          message: 'SageMaker: Signal optimization model updated',
          timestamp: Date.now(),
          resolved: false,
        });
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => {
          const combined = [...newAlerts, ...prev].slice(0, 10);
          return combined;
        });
      }

      // Auto-resolve old alerts
      setAlerts((prev) =>
        prev.map((alert) => {
          const age = Date.now() - alert.timestamp;
          if (age > 8000 && !alert.resolved) {
            return { ...alert, resolved: true };
          }
          return alert;
        })
      );

      // Update system health
      setSystemHealth((prev) => Math.max(85, Math.min(100, prev + (Math.random() - 0.5) * 2)));
      setLastCheck(Date.now());
    }, 3000);

    return () => clearInterval(interval);
  }, [simulationRunning]);

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-blue-400" />;
    }
  };

  const getAlertBg = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-500/10 border-red-500/30';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30';
      default:
        return 'bg-blue-500/10 border-blue-500/30';
    }
  };

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const healthStatus = systemHealth > 90 ? 'Excellent' : systemHealth > 75 ? 'Good' : 'Fair';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* System Health Card */}
      <Card className="bg-card border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            System Health
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Health Score */}
          <div className="text-center">
            <div className="relative w-40 h-40 mx-auto mb-4">
              <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#1e2a4a"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#healthGradient)"
                  strokeWidth="8"
                  strokeDasharray={`${(systemHealth / 100) * 283} 283`}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00d9ff" />
                    <stop offset="100%" stopColor="#ff6b35" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-bold text-primary">{Math.round(systemHealth)}%</div>
                <div className="text-xs text-muted-foreground mt-1">{healthStatus}</div>
              </div>
            </div>
          </div>

          {/* Status Items */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Uptime</span>
              <span className="font-semibold text-green-400">{uptime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">API Availability</span>
              <span className="font-semibold text-green-400">99.98%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Response Time</span>
              <span className="font-semibold text-accent">45ms avg</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active Intersections</span>
              <span className="font-semibold text-primary">4/4</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Active Alerts */}
      <Card className="bg-card border border-border overflow-hidden lg:col-span-2">
        <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              Active Alerts
            </h2>
            <span className="px-3 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-full font-semibold border border-orange-500/30">
              {activeAlerts.length} Active
            </span>
          </div>
        </div>

        <div className="p-6">
          {activeAlerts.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className={`p-3 rounded-lg border ${getAlertBg(alert.level)} flex items-start gap-3`}>
                  <div className="mt-0.5">{getAlertIcon(alert.level)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{alert.message}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      {alert.intersection && (
                        <>
                          <span>{alert.intersection}</span>
                          <span>•</span>
                        </>
                      )}
                      <Clock className="w-3 h-3" />
                      <span>{Math.round((Date.now() - alert.timestamp) / 1000)}s ago</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-green-400/50 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No active alerts</p>
              <p className="text-muted-foreground text-xs mt-1">System operating normally</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
