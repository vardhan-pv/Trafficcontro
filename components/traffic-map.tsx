'use client';

import { useEffect, useRef, useState } from 'react';
import { Car, AlertTriangle, Zap, Activity } from 'lucide-react';
import TrafficSimulationEngine, { SimulationState } from '@/lib/traffic-simulation';

interface TrafficMapProps {
  simulationRunning: boolean;
}

export function TrafficMap({ simulationRunning }: TrafficMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TrafficSimulationEngine | null>(null);
  const requestRef = useRef<number>();
  const [stats, setStats] = useState({
    activeVehicles: 0,
    congestion: 0,
    avgSpeed: 0,
  });

  // Initialize engine
  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new TrafficSimulationEngine();
    }
    
    // UI update interval (doesn't affect 60fps canvas drawing)
    const uiInterval = setInterval(() => {
      if (engineRef.current) {
        const state = engineRef.current.getState();
        const avgSpeed = state.vehicles.reduce((sum, v) => sum + v.speed, 0) / (state.vehicles.length || 1);
        
        setStats({
          activeVehicles: state.vehicles.length,
          congestion: Math.round(state.congestionLevel),
          avgSpeed: Math.round(avgSpeed * 10), // Scale up for display
        });
      }
    }, 500);

    return () => clearInterval(uiInterval);
  }, []);

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      if (!engineRef.current || !canvasRef.current) return;
      
      let state: SimulationState;
      
      if (simulationRunning) {
        state = engineRef.current.update();
      } else {
        state = engineRef.current.getState();
      }

      // 1. Draw Background (Deep Premium Dark)
      ctx.fillStyle = '#060a1a'; // Darker background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(30, 42, 74, 0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (canvas.height / 10) * i);
        ctx.lineTo(canvas.width, (canvas.height / 10) * i);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo((canvas.width / 10) * i, 0);
        ctx.lineTo((canvas.width / 10) * i, canvas.height);
        ctx.stroke();
      }

      // 2. Draw Roads
      state.roads.forEach(road => {
        // Road base
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.15)'; // Cyan glow base
        ctx.lineWidth = 40; // Wide road
        ctx.beginPath();
        ctx.moveTo(road.startX, road.startY);
        ctx.lineTo(road.endX, road.endY);
        ctx.stroke();
        
        // Road inner area
        ctx.strokeStyle = 'rgba(10, 14, 39, 0.9)'; 
        ctx.lineWidth = 36;
        ctx.stroke();

        // Dashed lines
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([15, 15]);
        ctx.beginPath();
        ctx.moveTo(road.startX, road.startY);
        ctx.lineTo(road.endX, road.endY);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Draw intersections highlighting
      ctx.fillStyle = 'rgba(0, 217, 255, 0.05)';
      ctx.fillRect(380, 180, 40, 40); // Intersection 1 area
      
      // 3. Draw Signals
      state.signals.forEach(signal => {
        const colors = {
          green: '#22c55e',
          yellow: '#eab308',
          red: '#ef4444',
        };
        const color = colors[signal.status];
        
        // Get rough coordinates based on intersection logic in engine
        let x = signal.intersectionId === 'intersection-1' ? 400 : 400;
        let y = signal.intersectionId === 'intersection-1' ? 200 : 600;
        
        // Offset signals visually so they don't overlap in center
        if (signal.id === 'signal-1') { x -= 25; y -= 25; }
        if (signal.id === 'signal-2') { x += 25; y -= 25; }
        if (signal.id === 'signal-3') { x -= 25; y += 25; }
        if (signal.id === 'signal-4') { x += 25; y += 25; }

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner intense core
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Draw Vehicles
      state.vehicles.forEach(vehicle => {
        ctx.shadowColor = vehicle.color;
        ctx.shadowBlur = 15;
        ctx.fillStyle = vehicle.color;
        
        ctx.save();
        ctx.translate(vehicle.x, vehicle.y + (vehicle.lane * 12) - 12);
        
        // Rotate vehicle based on direction (engine moves them left to right mostly)
        // Simplification for current engine logic:
        ctx.beginPath();
        
        if (vehicle.type === 'truck') {
          ctx.roundRect(-15, -6, 30, 12, 3);
        } else if (vehicle.type === 'car') {
          ctx.roundRect(-10, -5, 20, 10, 4);
        } else {
          // motorcycle
          ctx.roundRect(-6, -3, 12, 6, 2);
        }
        ctx.fill();
        
        // Draw headlights
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        if (vehicle.type === 'truck') {
          ctx.arc(13, -3, 2, 0, Math.PI*2);
          ctx.arc(13, 3, 2, 0, Math.PI*2);
        } else if (vehicle.type === 'car') {
          ctx.arc(8, -2, 1.5, 0, Math.PI*2);
          ctx.arc(8, 2, 1.5, 0, Math.PI*2);
        } else {
          ctx.arc(5, 0, 1.5, 0, Math.PI*2);
        }
        ctx.fill();
        
        ctx.restore();
      });
      ctx.shadowBlur = 0; // Reset

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [simulationRunning]);

  return (
    <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl relative">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 pointer-events-none" />
      
      <div className="p-5 border-b border-white/5 bg-black/20 flex justify-between items-center backdrop-blur-sm">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <Activity className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            Live Traffic Map
          </h2>
          <p className="text-sm text-cyan-100/50 mt-1">High-fidelity intersection monitoring</p>
        </div>
        <div className="flex gap-2">
          <span className="flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
        </div>
      </div>
      
      <div className="relative w-full aspect-video bg-[#060a1a]">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full object-cover"
        />
        {/* Overlay Gradients */}
        <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
      
      <div className="p-5 border-t border-white/5 bg-black/40 backdrop-blur-md">
        <div className="grid grid-cols-3 gap-6 text-center">
          <div className="bg-white/5 rounded-lg p-3 border border-white/5">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Car className="w-4 h-4 text-cyan-400" />
              <p className="text-xs font-medium text-cyan-100/70 uppercase tracking-wider">Active Vehicles</p>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{stats.activeVehicles}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 border border-white/5">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-yellow-400" />
              <p className="text-xs font-medium text-cyan-100/70 uppercase tracking-wider">Avg Speed</p>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{stats.avgSpeed} <span className="text-sm text-white/50">km/h</span></p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 border border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-red-500/10" style={{ opacity: stats.congestion / 100 }} />
            <div className="flex items-center justify-center gap-2 mb-1 relative z-10">
              <AlertTriangle className={`w-4 h-4 ${stats.congestion > 50 ? 'text-red-400' : 'text-green-400'}`} />
              <p className="text-xs font-medium text-cyan-100/70 uppercase tracking-wider">Congestion</p>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight relative z-10">{stats.congestion}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
