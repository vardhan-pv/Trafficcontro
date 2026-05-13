'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface AnalyticsProps {
  simulationRunning: boolean;
}

export function Analytics({ simulationRunning }: AnalyticsProps) {
  const [metrics, setMetrics] = useState({
    throughput: 87,
    avgWaitTime: 18,
    efficiency: 91.2,
    emissions: -12.5,
    historyThroughput: [75, 78, 82, 80, 85, 88, 87],
    historyWaitTime: [25, 23, 21, 22, 20, 19, 18],
  });

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      setMetrics((prev) => ({
        ...prev,
        throughput: Math.max(60, Math.min(95, prev.throughput + (Math.random() - 0.5) * 4)),
        avgWaitTime: Math.max(12, Math.min(35, prev.avgWaitTime + (Math.random() - 0.5) * 3)),
        efficiency: Math.max(75, Math.min(99, prev.efficiency + (Math.random() - 0.5) * 2)),
        emissions: prev.emissions + (Math.random() - 0.5) * 0.5,
        historyThroughput: [
          ...prev.historyThroughput.slice(1),
          Math.max(60, Math.min(95, prev.throughput + (Math.random() - 0.5) * 4)),
        ],
        historyWaitTime: [
          ...prev.historyWaitTime.slice(1),
          Math.max(12, Math.min(35, prev.avgWaitTime + (Math.random() - 0.5) * 3)),
        ],
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [simulationRunning]);

  return (
    <Card className="bg-card border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          System Analytics
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Real-time performance metrics</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Throughput */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <p className="text-xs text-muted-foreground mb-1">THROUGHPUT</p>
            <div className="text-3xl font-bold text-primary">{Math.round(metrics.throughput)}%</div>
            <p className="text-xs text-primary/70 mt-1">vehicles/min</p>
          </div>

          {/* Avg Wait Time */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
            <p className="text-xs text-muted-foreground mb-1">AVG WAIT TIME</p>
            <div className="text-3xl font-bold text-yellow-400">{Math.round(metrics.avgWaitTime)}s</div>
            <p className="text-xs text-yellow-400/70 mt-1">per vehicle</p>
          </div>

          {/* Efficiency */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">EFFICIENCY</p>
            <div className="text-3xl font-bold text-green-400">{metrics.efficiency.toFixed(1)}%</div>
            <p className="text-xs text-green-400/70 mt-1">system optimization</p>
          </div>

          {/* Emissions Reduction */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
            <p className="text-xs text-muted-foreground mb-1">CO₂ REDUCTION</p>
            <div className="text-3xl font-bold text-cyan-400">{metrics.emissions.toFixed(1)}%</div>
            <p className="text-xs text-cyan-400/70 mt-1">vs baseline</p>
          </div>
        </div>

        {/* Mini Charts */}
        <div className="space-y-4">
          {/* Throughput Trend */}
          <div className="p-3 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground font-semibold">THROUGHPUT TREND</p>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <div className="h-12 flex items-end gap-1">
              {metrics.historyThroughput.map((value, i) => (
                <div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-primary to-accent rounded-sm transition-all duration-300"
                  style={{ height: `${(value / 100) * 100}%` }}
                />
              ))}
            </div>
          </div>

          {/* Wait Time Trend */}
          <div className="p-3 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground font-semibold">WAIT TIME TREND</p>
              <TrendingUp className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="h-12 flex items-end gap-1">
              {metrics.historyWaitTime.map((value, i) => (
                <div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-yellow-400 to-orange-400 rounded-sm transition-all duration-300"
                  style={{ height: `${(value / 40) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="pt-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">EC2 Instances</span>
            <span className="font-semibold text-green-400">2 Active</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Rekognition Calls</span>
            <span className="font-semibold text-primary">128/day</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">API Latency</span>
            <span className="font-semibold text-accent">23ms</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
