'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingDown, Clock, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface TrafficStatsProps {
  simulationRunning: boolean;
}

export function TrafficStats({ simulationRunning }: TrafficStatsProps) {
  const [stats, setStats] = useState({
    peakHour: false,
    avgTravelTime: 12.5,
    freeFlowPercentage: 65,
    delayedVehicles: 23,
    estimatedEmissions: 245.8,
  });

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      setStats((prev) => ({
        peakHour: Math.random() > 0.7,
        avgTravelTime: Math.max(8, Math.min(25, prev.avgTravelTime + (Math.random() - 0.5) * 1.5)),
        freeFlowPercentage: Math.max(45, Math.min(90, prev.freeFlowPercentage + (Math.random() - 0.5) * 5)),
        delayedVehicles: Math.max(5, Math.min(35, prev.delayedVehicles + Math.floor((Math.random() - 0.5) * 6))),
        estimatedEmissions: Math.max(150, Math.min(400, prev.estimatedEmissions + (Math.random() - 0.5) * 20)),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [simulationRunning]);

  return (
    <Card className="bg-card border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Traffic Statistics
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Detailed traffic flow analysis</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-4">
          {/* Travel Time */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">AVG TRAVEL TIME</p>
                <p className="text-2xl font-bold text-cyan-400">{stats.avgTravelTime.toFixed(1)}m</p>
              </div>
              <Clock className="w-5 h-5 text-cyan-400/60" />
            </div>
            <p className="text-xs text-cyan-400/70 mt-2">per intersection</p>
          </div>

          {/* Free Flow */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">FREE FLOW</p>
                <p className="text-2xl font-bold text-green-400">{stats.freeFlowPercentage.toFixed(0)}%</p>
              </div>
              <TrendingDown className="w-5 h-5 text-green-400/60" />
            </div>
            <p className="text-xs text-green-400/70 mt-2">traffic moving freely</p>
          </div>

          {/* Delayed Vehicles */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">DELAYED VEHICLES</p>
                <p className="text-2xl font-bold text-orange-400">{stats.delayedVehicles}</p>
              </div>
              <Zap className="w-5 h-5 text-orange-400/60" />
            </div>
            <p className="text-xs text-orange-400/70 mt-2">waiting at signals</p>
          </div>

          {/* CO2 Emissions */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">CO₂ EMISSIONS</p>
                <p className="text-2xl font-bold text-teal-400">{stats.estimatedEmissions.toFixed(0)}kg</p>
              </div>
              <span className="text-2xl">🌍</span>
            </div>
            <p className="text-xs text-teal-400/70 mt-2">estimated hourly</p>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-3 pt-4 border-t border-border">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Current Status</h3>

          <div className="space-y-3">
            {/* Intersection Load */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-foreground">Intersection Load</span>
                <span className="text-sm font-semibold text-primary">73%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: '73%' }} />
              </div>
            </div>

            {/* Signal Efficiency */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-foreground">Signal Efficiency</span>
                <span className="text-sm font-semibold text-green-400">87%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '87%' }} />
              </div>
            </div>

            {/* Network Health */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-foreground">Network Health</span>
                <span className="text-sm font-semibold text-accent">94%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-accent" style={{ width: '94%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* System Alert */}
        {stats.peakHour && (
          <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
            <p className="text-sm text-orange-300 font-semibold">⚠️ Peak Hour Detected</p>
            <p className="text-xs text-orange-300/70 mt-1">
              System has activated congestion mitigation protocols
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
