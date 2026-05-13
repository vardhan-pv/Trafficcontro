'use client';

import { useEffect, useState } from 'react';
import { Zap, Activity } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface DetectionData {
  timestamp: number;
  vehicleCount: number;
  confidence: number;
  detectedClasses: {
    cars: number;
    trucks: number;
    motorcycles: number;
  };
}

interface VehicleDetectionProps {
  simulationRunning: boolean;
}

export function VehicleDetection({ simulationRunning }: VehicleDetectionProps) {
  const [detectionData, setDetectionData] = useState<DetectionData>({
    timestamp: Date.now(),
    vehicleCount: 12,
    confidence: 94.2,
    detectedClasses: { cars: 8, trucks: 3, motorcycles: 1 },
  });

  const [history, setHistory] = useState<number[]>([12]);

  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      setDetectionData((prev) => {
        const newCount = Math.max(
          5,
          Math.min(25, prev.vehicleCount + (Math.random() - 0.5) * 4)
        );
        const newConfidence = 90 + Math.random() * 9;

        return {
          timestamp: Date.now(),
          vehicleCount: Math.round(newCount),
          confidence: parseFloat(newConfidence.toFixed(1)),
          detectedClasses: {
            cars: Math.floor(newCount * 0.65),
            trucks: Math.floor(newCount * 0.25),
            motorcycles: Math.ceil(newCount * 0.1),
          },
        };
      });

      setHistory((prev) => {
        const newHistory = [...prev, detectionData.vehicleCount];
        return newHistory.slice(-12);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [simulationRunning, detectionData.vehicleCount]);

  return (
    <Card className="bg-card border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Zap className="w-5 h-5 text-secondary" />
          AWS Rekognition Detection
        </h2>
        <p className="text-xs text-muted-foreground mt-1">AI-powered vehicle recognition</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Main Count */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Detected Vehicles</p>
          <div className="text-5xl font-bold text-primary">{detectionData.vehicleCount}</div>
          <p className="text-xs text-muted-foreground">
            Confidence: <span className="text-accent font-semibold">{detectionData.confidence}%</span>
          </p>
        </div>

        {/* Class Breakdown */}
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Vehicle Types</p>

          <div className="space-y-2">
            {/* Cars */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-foreground">Cars</span>
                <span className="text-sm font-semibold text-primary">
                  {detectionData.detectedClasses.cars}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                  style={{
                    width: `${(detectionData.detectedClasses.cars / detectionData.vehicleCount) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Trucks */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-foreground">Trucks</span>
                <span className="text-sm font-semibold text-secondary">
                  {detectionData.detectedClasses.trucks}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-secondary transition-all duration-500"
                  style={{
                    width: `${(detectionData.detectedClasses.trucks / detectionData.vehicleCount) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Motorcycles */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-foreground">Motorcycles</span>
                <span className="text-sm font-semibold text-yellow-400">
                  {detectionData.detectedClasses.motorcycles}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 transition-all duration-500"
                  style={{
                    width: `${(detectionData.detectedClasses.motorcycles / detectionData.vehicleCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-green-400" />
            <span className="text-muted-foreground">
              System Status: <span className="text-green-400 font-semibold">Online</span>
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm mt-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-muted-foreground text-xs">Real-time detection active</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
