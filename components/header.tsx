'use client';

import { Play, Pause, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  simulationRunning: boolean;
  setSimulationRunning: (running: boolean) => void;
}

export function Header({ simulationRunning, setSimulationRunning }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
            <Zap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Smart Traffic Control</h1>
            <p className="text-sm text-muted-foreground">AI-Powered Traffic Management System</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-card rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="text-sm font-semibold text-green-400">
              {simulationRunning ? '● Active' : '● Paused'}
            </p>
          </div>

          <Button
            onClick={() => setSimulationRunning(!simulationRunning)}
            className={`gap-2 ${
              simulationRunning
                ? 'bg-orange-500/80 hover:bg-orange-600'
                : 'bg-primary hover:bg-primary/80'
            }`}
          >
            {simulationRunning ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Resume
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
