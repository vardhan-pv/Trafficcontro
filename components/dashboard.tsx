'use client';

import { useState, useEffect } from 'react';
import { TrafficMap } from './traffic-map';
import { SignalControl } from './signal-control';
import { VehicleDetection } from './vehicle-detection';
import { Analytics } from './analytics';
import { Header } from './header';
import { InfoPanel } from './info-panel';
import { TrafficStats } from './traffic-stats';
import { MonitoringDashboard } from './monitoring-dashboard';

export function Dashboard() {
  const [simulationRunning, setSimulationRunning] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-[#0f1527] to-background">
      <Header simulationRunning={simulationRunning} setSimulationRunning={setSimulationRunning} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Traffic Map - Large */}
          <div className="lg:col-span-2">
            <TrafficMap simulationRunning={simulationRunning} />
          </div>
          
          {/* Vehicle Detection - Right */}
          <div className="lg:col-span-1">
            <VehicleDetection simulationRunning={simulationRunning} />
          </div>
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Signal Control */}
          <div>
            <SignalControl simulationRunning={simulationRunning} />
          </div>
          
          {/* Analytics Dashboard */}
          <div>
            <Analytics simulationRunning={simulationRunning} />
          </div>
        </div>

        {/* Traffic Stats Row */}
        <div className="mb-8">
          <TrafficStats simulationRunning={simulationRunning} />
        </div>

        {/* Monitoring Dashboard Row */}
        <div className="mb-8">
          <MonitoringDashboard simulationRunning={simulationRunning} />
        </div>

        {/* Bottom Row - System Info */}
        <div>
          <InfoPanel />
        </div>
      </div>
    </div>
  );
}
