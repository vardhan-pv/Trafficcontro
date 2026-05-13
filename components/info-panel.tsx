'use client';

import { Server, Cloud, Cpu, Database, Brain } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function InfoPanel() {
  return (
    <Card className="bg-card border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-card via-card to-[#1a2a4a]">
        <h2 className="text-lg font-semibold text-foreground">System Architecture</h2>
        <p className="text-xs text-muted-foreground mt-1">AWS-powered traffic management</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Architecture Overview */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Components</h3>
          
          {/* EC2 Instances */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 hover:border-blue-500/40 transition-all">
            <div className="flex items-start gap-3">
              <Server className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-foreground">EC2 Instances</p>
                <p className="text-xs text-muted-foreground mt-1">
                  t3.medium instances running signal control algorithms and traffic optimization AI
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded border border-blue-500/30">
                    2x Active
                  </span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded border border-green-500/30">
                    ✓ Healthy
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rekognition */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border border-orange-500/20 hover:border-orange-500/40 transition-all">
            <div className="flex items-start gap-3">
              <Cloud className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-foreground">AWS Rekognition</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Computer vision API detecting vehicles, analyzing traffic density, and classifying vehicle types
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded border border-orange-500/30">
                    Real-time
                  </span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded border border-green-500/30">
                    ✓ Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Engine */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 hover:border-purple-500/40 transition-all">
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-foreground">SageMaker Inference</p>
                <p className="text-xs text-muted-foreground mt-1">
                  High-performance ML endpoints providing real-time traffic forecasts and signal optimization
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded border border-purple-500/30">
                    Endpoint: active
                  </span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded border border-green-500/30">
                    ✓ Connected
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* S3 Data Lake */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-teal-500/10 to-emerald-500/10 border border-teal-500/20 hover:border-teal-500/40 transition-all">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-foreground">S3 Data Lake</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Scalable object storage for traffic telemetry, training datasets, and model artifacts
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="px-2 py-1 bg-teal-500/20 text-teal-300 text-xs rounded border border-teal-500/30">
                    Logging: ON
                  </span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded border border-green-500/30">
                    ✓ Syncing
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="pt-4 border-t border-border space-y-3">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Performance</h3>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-2 bg-muted/30 rounded border border-border">
              <p className="text-muted-foreground text-xs">API Calls/Hour</p>
              <p className="text-foreground font-semibold">1,847</p>
            </div>
            <div className="p-2 bg-muted/30 rounded border border-border">
              <p className="text-muted-foreground text-xs">Avg Response</p>
              <p className="text-foreground font-semibold">23ms</p>
            </div>
            <div className="p-2 bg-muted/30 rounded border border-border">
              <p className="text-muted-foreground text-xs">Uptime Today</p>
              <p className="text-green-400 font-semibold">100%</p>
            </div>
            <div className="p-2 bg-muted/30 rounded border border-border">
              <p className="text-muted-foreground text-xs">Cost/Hour</p>
              <p className="text-foreground font-semibold">$2.47</p>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="pt-4 border-t border-border space-y-2">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Enabled Features</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2 text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Real-time vehicle detection
            </li>
            <li className="flex items-center gap-2 text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Adaptive signal timing
            </li>
            <li className="flex items-center gap-2 text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Congestion prediction
            </li>
            <li className="flex items-center gap-2 text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Emission reduction tracking
            </li>
            <li className="flex items-center gap-2 text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              24/7 monitoring & alerts
            </li>
          </ul>
        </div>
      </div>
    </Card>
  );
}
