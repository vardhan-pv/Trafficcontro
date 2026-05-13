'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CircleDot } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface Signal {
  id: string;
  name: string;
  status: 'green' | 'yellow' | 'red';
  duration: number;
  nextSwitch: number;
  congestion: number;
}

interface SignalControlProps {
  simulationRunning: boolean;
}

export function SignalControl({ simulationRunning }: SignalControlProps) {
  const [signals, setSignals] = useState<Signal[]>([
    { id: '1', name: 'North Ave', status: 'green', duration: 45, nextSwitch: 15, congestion: 35 },
    { id: '2', name: 'East Lane', status: 'red', duration: 45, nextSwitch: 30, congestion: 65 },
    { id: '3', name: 'South St', status: 'yellow', duration: 5, nextSwitch: 3, congestion: 48 },
    { id: '4', name: 'West Blvd', status: 'red', duration: 45, nextSwitch: 25, congestion: 72 },
  ]);

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      setSignals((prev) =>
        prev.map((signal) => {
          let newStatus = signal.status;
          let newNextSwitch = signal.nextSwitch - 1;

          if (newNextSwitch <= 0) {
            // Cycle through colors
            if (signal.status === 'green') {
              newStatus = 'yellow';
              newNextSwitch = 5;
            } else if (signal.status === 'yellow') {
              newStatus = 'red';
              newNextSwitch = 45;
            } else {
              newStatus = 'green';
              newNextSwitch = 45;
            }
          }

          return {
            ...signal,
            status: newStatus,
            nextSwitch: Math.max(0, newNextSwitch),
            congestion: Math.max(30, Math.min(85, signal.congestion + (Math.random() - 0.5) * 8)),
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [simulationRunning]);

  const statusColors = {
    green: { bg: 'bg-green-500/20', border: 'border-green-500', text: 'text-green-400', glow: 'shadow-green-500/50' },
    yellow: { bg: 'bg-yellow-500/20', border: 'border-yellow-500', text: 'text-yellow-400', glow: 'shadow-yellow-500/50' },
    red: { bg: 'bg-red-500/20', border: 'border-red-500', text: 'text-red-400', glow: 'shadow-red-500/50' },
  };

  return (
    <Card className="bg-card border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-accent" />
          Smart Signal Control
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Adaptive traffic light management</p>
      </div>

      <div className="p-6 space-y-4">
        {signals.map((signal) => {
          const colors = statusColors[signal.status];
          return (
            <div
              key={signal.id}
              className={`p-4 rounded-lg border-2 ${colors.border} ${colors.bg} backdrop-blur-sm transition-all duration-300 hover:shadow-lg ${colors.glow} shadow-sm`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <CircleDot className={`w-5 h-5 ${colors.text} animate-pulse`} />
                  <div>
                    <p className="font-semibold text-foreground">{signal.name}</p>
                    <p className={`text-xs ${colors.text} uppercase tracking-wide font-bold`}>{signal.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${colors.text}`}>{signal.nextSwitch}s</p>
                  <p className="text-xs text-muted-foreground">Time to switch</p>
                </div>
              </div>

              {/* Congestion Indicator */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Congestion Level</span>
                  <span className="text-xs font-semibold text-foreground">{Math.round(signal.congestion)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      signal.congestion > 70
                        ? 'bg-red-500'
                        : signal.congestion > 50
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                    }`}
                    style={{ width: `${signal.congestion}%` }}
                  />
                </div>
              </div>

              {/* AI Recommendation */}
              {signal.status === 'red' && signal.congestion > 65 && (
                <div className="mt-3 text-xs bg-orange-500/10 border border-orange-500/30 rounded px-2 py-1 text-orange-300">
                  🤖 AI suggests extending green phase by 10s
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
