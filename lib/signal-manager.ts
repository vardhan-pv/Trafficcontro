// Smart Traffic Signal Management System
// AI-powered adaptive signal timing based on traffic patterns and predictions

export interface SignalTiming {
  greenDuration: number;
  yellowDuration: number;
  redDuration: number;
  cycleTime: number;
}

export interface IntersectionSignal {
  id: string;
  intersectionId: string;
  direction: 'north-south' | 'east-west';
  currentStatus: 'red' | 'yellow' | 'green';
  nextStatus: 'red' | 'yellow' | 'green';
  timing: SignalTiming;
  remainingTime: number;
  cycleProgress: number;
  congestionLevel: number;
  predictedCongestion: number;
  throughput: number;
  lastSwitchTime: number;
  optimizationScore: number;
}

export interface IntersectionData {
  id: string;
  name: string;
  location: { latitude: number; longitude: number };
  signals: IntersectionSignal[];
  vehicleCount: number;
  avgWaitTime: number;
  efficiency: number;
  peakHour: boolean;
  alerts: string[];
}

interface OptimizationConfig {
  enableAI: boolean;
  maxWaitTime: number;
  minGreenTime: number;
  maxGreenTime: number;
  adaptationRate: number;
  predictiveWindow: number;
}

class SignalManager {
  private intersections: Map<string, IntersectionData> = new Map();
  private config: OptimizationConfig;
  private optimizationHistory: Array<{ timestamp: number; improvement: number }> = [];
  private lastOptimizationTime: number = 0;

  constructor(config: Partial<OptimizationConfig> = {}) {
    this.config = {
      enableAI: config.enableAI !== false,
      maxWaitTime: config.maxWaitTime || 120,
      minGreenTime: config.minGreenTime || 15,
      maxGreenTime: config.maxGreenTime || 60,
      adaptationRate: config.adaptationRate || 0.1,
      predictiveWindow: config.predictiveWindow || 30,
    };

    this.initializeIntersections();
  }

  private initializeIntersections(): void {
    // Create mock intersections for simulation
    const intersectionIds = ['intersection-1', 'intersection-2', 'intersection-3', 'intersection-4'];

    intersectionIds.forEach((id, index) => {
      const signal1: IntersectionSignal = {
        id: `signal-${id}-ns`,
        intersectionId: id,
        direction: 'north-south',
        currentStatus: index === 0 ? 'green' : 'red',
        nextStatus: index === 0 ? 'yellow' : 'green',
        timing: {
          greenDuration: 45,
          yellowDuration: 5,
          redDuration: 45,
          cycleTime: 95,
        },
        remainingTime: 45,
        cycleProgress: 0,
        congestionLevel: Math.random() * 100,
        predictedCongestion: Math.random() * 100,
        throughput: 0,
        lastSwitchTime: Date.now(),
        optimizationScore: 0,
      };

      const signal2: IntersectionSignal = {
        id: `signal-${id}-ew`,
        intersectionId: id,
        direction: 'east-west',
        currentStatus: index === 0 ? 'red' : 'green',
        nextStatus: index === 0 ? 'green' : 'yellow',
        timing: {
          greenDuration: 45,
          yellowDuration: 5,
          redDuration: 45,
          cycleTime: 95,
        },
        remainingTime: 45,
        cycleProgress: 0,
        congestionLevel: Math.random() * 100,
        predictedCongestion: Math.random() * 100,
        throughput: 0,
        lastSwitchTime: Date.now(),
        optimizationScore: 0,
      };

      this.intersections.set(id, {
        id,
        name: `Intersection ${index + 1}`,
        location: {
          latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
          longitude: -74.006 + (Math.random() - 0.5) * 0.01,
        },
        signals: [signal1, signal2],
        vehicleCount: Math.floor(Math.random() * 50) + 20,
        avgWaitTime: Math.random() * 60,
        efficiency: 60 + Math.random() * 30,
        peakHour: false,
        alerts: [],
      });
    });
  }

  /**
   * Update signal timings based on real-time traffic data
   */
  public updateSignals(trafficData: { [key: string]: any }): void {
    this.intersections.forEach((intersection) => {
      intersection.signals.forEach((signal) => {
        // Simulate time progression
        signal.remainingTime = Math.max(0, signal.remainingTime - 1);
        signal.cycleProgress = ((signal.timing.cycleTime - signal.remainingTime) / signal.timing.cycleTime) * 100;

        // Switch signal if time is up
        if (signal.remainingTime <= 0) {
          this.switchSignal(signal);
        }

        // Update congestion metrics
        signal.congestionLevel = Math.max(0, Math.min(100, signal.congestionLevel + (Math.random() - 0.5) * 5));
        signal.predictedCongestion = this.predictCongestion(signal);
      });

      // Update intersection metrics
      intersection.vehicleCount = Math.max(5, Math.min(80, intersection.vehicleCount + (Math.random() - 0.5) * 8));
      intersection.avgWaitTime = Math.max(5, Math.min(120, intersection.avgWaitTime + (Math.random() - 0.5) * 3));
      intersection.peakHour = intersection.vehicleCount > 60;

      // Generate alerts
      this.updateAlerts(intersection);
    });

    // Run optimization if AI is enabled
    if (this.config.enableAI) {
      this.optimizeSignals();
    }
  }

  /**
   * Switch signal to next phase
   */
  private switchSignal(signal: IntersectionSignal): void {
    const previousStatus = signal.currentStatus;

    // Cycle: green -> yellow -> red -> green
    if (signal.currentStatus === 'green') {
      signal.currentStatus = 'yellow';
      signal.remainingTime = signal.timing.yellowDuration;
    } else if (signal.currentStatus === 'yellow') {
      signal.currentStatus = 'red';
      signal.remainingTime = signal.timing.redDuration;
    } else {
      signal.currentStatus = 'green';
      signal.remainingTime = signal.timing.greenDuration;
    }

    signal.lastSwitchTime = Date.now();

    // Calculate throughput (vehicles passing per cycle)
    if (previousStatus === 'green') {
      // Estimate throughput based on congestion and duration
      const baseThroughput = 10; // vehicles per cycle
      signal.throughput = baseThroughput * (1 - signal.congestionLevel / 100);
    }
  }

  /**
   * AI-powered signal optimization
   */
  private optimizeSignals(): void {
    const now = Date.now();
    if (now - this.lastOptimizationTime < 5000) return; // Optimize every 5 seconds

    this.intersections.forEach((intersection) => {
      const nsSignal = intersection.signals.find((s) => s.direction === 'north-south');
      const ewSignal = intersection.signals.find((s) => s.direction === 'east-west');

      if (!nsSignal || !ewSignal) return;

      // Calculate optimization based on congestion patterns
      const totalCongestion = nsSignal.congestionLevel + ewSignal.congestionLevel;
      const nsCongestion = nsSignal.congestionLevel;

      let improvement = 0;

      // If one direction is significantly congested, adjust timing
      if (nsCongestion > 70) {
        // Increase green time for N-S
        const increase = Math.min(10, (nsCongestion - 70) * 0.5);
        nsSignal.timing.greenDuration = Math.min(
          this.config.maxGreenTime,
          nsSignal.timing.greenDuration + increase * this.config.adaptationRate
        );
        ewSignal.timing.greenDuration = Math.max(
          this.config.minGreenTime,
          ewSignal.timing.greenDuration - increase * this.config.adaptationRate
        );
        improvement = increase;
      } else if (nsCongestion < 40 && ewSignal.congestionLevel > 70) {
        // Increase green time for E-W
        const increase = Math.min(10, (ewSignal.congestionLevel - 70) * 0.5);
        ewSignal.timing.greenDuration = Math.min(
          this.config.maxGreenTime,
          ewSignal.timing.greenDuration + increase * this.config.adaptationRate
        );
        nsSignal.timing.greenDuration = Math.max(
          this.config.minGreenTime,
          nsSignal.timing.greenDuration - increase * this.config.adaptationRate
        );
        improvement = increase;
      }

      // Calculate optimization score
      nsSignal.optimizationScore = Math.max(0, 100 - nsSignal.congestionLevel);
      ewSignal.optimizationScore = Math.max(0, 100 - ewSignal.congestionLevel);

      // Record optimization
      if (improvement > 0) {
        this.optimizationHistory.push({
          timestamp: now,
          improvement,
        });

        if (this.optimizationHistory.length > 100) {
          this.optimizationHistory.shift();
        }
      }
    });

    this.lastOptimizationTime = now;
  }

  /**
   * Predict future congestion using simple trend analysis
   */
  private predictCongestion(signal: IntersectionSignal): number {
    // Simple prediction: assume congestion tends toward average
    const currentCongestion = signal.congestionLevel;
    const averageCongestion = 50;
    const trend = (currentCongestion - averageCongestion) * 0.8; // Damping factor

    return Math.max(0, Math.min(100, averageCongestion + trend + (Math.random() - 0.5) * 10));
  }

  /**
   * Generate alerts for abnormal conditions
   */
  private updateAlerts(intersection: IntersectionData): void {
    intersection.alerts = [];

    // Check for excessive wait times
    if (intersection.avgWaitTime > this.config.maxWaitTime) {
      intersection.alerts.push(`High wait times: ${Math.round(intersection.avgWaitTime)}s`);
    }

    // Check for stuck signals
    const now = Date.now();
    intersection.signals.forEach((signal) => {
      if (now - signal.lastSwitchTime > signal.timing.cycleTime * 2000) {
        intersection.alerts.push(`Signal malfunction detected: ${signal.id}`);
      }
    });

    // Check for peak hour conditions
    if (intersection.peakHour && intersection.efficiency < 70) {
      intersection.alerts.push('Peak hour congestion');
    }
  }

  /**
   * Get intersection data
   */
  public getIntersection(id: string): IntersectionData | undefined {
    return this.intersections.get(id);
  }

  /**
   * Get all intersections
   */
  public getAllIntersections(): IntersectionData[] {
    return Array.from(this.intersections.values());
  }

  /**
   * Get optimization statistics
   */
  public getOptimizationStats() {
    const stats = {
      totalOptimizations: this.optimizationHistory.length,
      avgImprovement: 0,
      totalImprovement: 0,
      lastOptimization: this.lastOptimizationTime,
    };

    if (this.optimizationHistory.length > 0) {
      stats.totalImprovement = this.optimizationHistory.reduce((sum, h) => sum + h.improvement, 0);
      stats.avgImprovement = stats.totalImprovement / this.optimizationHistory.length;
    }

    return stats;
  }

  /**
   * Manually adjust signal timing
   */
  public adjustSignalTiming(signalId: string, timing: Partial<SignalTiming>): void {
    for (const intersection of this.intersections.values()) {
      const signal = intersection.signals.find((s) => s.id === signalId);
      if (signal) {
        signal.timing = { ...signal.timing, ...timing };
        signal.timing.cycleTime = signal.timing.greenDuration + signal.timing.yellowDuration + signal.timing.redDuration;
        return;
      }
    }
  }

  /**
   * Configure manager settings
   */
  public configure(config: Partial<OptimizationConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Reset manager state
   */
  public reset(): void {
    this.optimizationHistory = [];
    this.lastOptimizationTime = 0;
    this.initializeIntersections();
  }
}

export default SignalManager;
