// Traffic Simulation Engine
// Simulates realistic traffic flow patterns with AI-based vehicle management

export interface Vehicle {
  id: string;
  x: number;
  y: number;
  lane: number;
  speed: number;
  acceleration: number;
  maxSpeed: number;
  braking: number;
  color: string;
  type: 'car' | 'truck' | 'motorcycle';
}

export interface TrafficSignal {
  id: string;
  intersectionId: string;
  status: 'red' | 'yellow' | 'green';
  duration: number;
  cycleTime: number;
  nextSwitch: number;
  congestionLevel: number;
  predictedCongestion: number;
}

export interface Road {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  lanes: number;
  speedLimit: number;
}

export interface SimulationState {
  vehicles: Vehicle[];
  signals: TrafficSignal[];
  roads: Road[];
  time: number;
  totalVehicles: number;
  congestionLevel: number;
  lastS3Upload?: string;
  isUsingSageMaker?: boolean;
}

import AwsService from './aws-service';

class TrafficSimulationEngine {
  private vehicles: Vehicle[] = [];
  private signals: TrafficSignal[] = [];
  private roads: Road[] = [];
  private time: number = 0;
  private deltaTime: number = 0.016; // 16ms (60fps)
  private awsService: AwsService;
  private lastUploadTime: number = 0;
  private uploadInterval: number = 10; // Upload every 10 seconds
  private lastS3Url: string = '';
  private isSageMakerEnabled: boolean = true;

  constructor() {
    this.awsService = AwsService.getInstance();
    this.initializeRoads();
    this.initializeSignals();
    this.initializeVehicles();
  }

  private initializeRoads(): void {
    this.roads = [
      {
        id: 'road-1',
        startX: 0,
        startY: 200,
        endX: 800,
        endY: 200,
        lanes: 3,
        speedLimit: 60,
      },
      {
        id: 'road-2',
        startX: 400,
        startY: 0,
        endX: 400,
        endY: 600,
        lanes: 3,
        speedLimit: 60,
      },
    ];
  }

  private initializeSignals(): void {
    this.signals = [
      {
        id: 'signal-1',
        intersectionId: 'intersection-1',
        status: 'green',
        duration: 45,
        cycleTime: 90,
        nextSwitch: 45,
        congestionLevel: 0,
        predictedCongestion: 0,
      },
      {
        id: 'signal-2',
        intersectionId: 'intersection-1',
        status: 'red',
        duration: 45,
        cycleTime: 90,
        nextSwitch: 45,
        congestionLevel: 0,
        predictedCongestion: 0,
      },
      {
        id: 'signal-3',
        intersectionId: 'intersection-2',
        status: 'yellow',
        duration: 5,
        cycleTime: 90,
        nextSwitch: 5,
        congestionLevel: 0,
        predictedCongestion: 0,
      },
      {
        id: 'signal-4',
        intersectionId: 'intersection-2',
        status: 'red',
        duration: 45,
        cycleTime: 90,
        nextSwitch: 45,
        congestionLevel: 0,
        predictedCongestion: 0,
      },
    ];
  }

  private initializeVehicles(): void {
    const vehicleTypes: ('car' | 'truck' | 'motorcycle')[] = ['car', 'truck', 'motorcycle'];

    for (let i = 0; i < 25; i++) {
      const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const maxSpeed = type === 'truck' ? 40 : type === 'motorcycle' ? 70 : 55;

      this.vehicles.push({
        id: `vehicle-${i}`,
        x: Math.random() * 800,
        y: Math.random() * 600,
        lane: Math.floor(Math.random() * 3),
        speed: Math.random() * maxSpeed * 0.7,
        acceleration: type === 'truck' ? 0.5 : 2,
        maxSpeed,
        braking: type === 'truck' ? 1.5 : 3,
        color: type === 'truck' ? '#ff8c42' : type === 'motorcycle' ? '#fbbf24' : '#ff6b35',
        type,
      });
    }
  }

  public update(): SimulationState {
    this.time += this.deltaTime;

    // Update vehicle positions
    this.updateVehicles();

    // Update signal timings
    this.updateSignals();

    // Calculate congestion
    const congestionLevel = this.calculateCongestion();

    // Periodic telemetry upload to S3
    if (this.time - this.lastUploadTime > this.uploadInterval) {
      this.handleS3Upload();
      this.lastUploadTime = this.time;
    }

    return {
      vehicles: this.vehicles,
      signals: this.signals,
      roads: this.roads,
      time: this.time,
      totalVehicles: this.vehicles.length,
      congestionLevel,
      lastS3Upload: this.lastS3Url,
      isUsingSageMaker: this.isSageMakerEnabled,
    };
  }

  private async handleS3Upload() {
    const snapshot = {
      timestamp: Date.now(),
      vehicleCount: this.vehicles.length,
      avgCongestion: this.calculateCongestion(),
      signals: this.signals.map(s => ({ id: s.id, congestion: s.congestionLevel }))
    };

    const result = await this.awsService.uploadTelemetry(snapshot);
    if (result.success && result.url) {
      this.lastS3Url = result.url;
    }
  }

  private updateVehicles(): void {
    this.vehicles.forEach((vehicle) => {
      // Simple physics-based movement
      vehicle.x += vehicle.speed * this.deltaTime * 10;
      vehicle.y += Math.sin(vehicle.x / 30) * 0.2;

      // Wrap around
      if (vehicle.x > 850) {
        vehicle.x = -50;
        vehicle.y = Math.random() * 600;
        vehicle.lane = Math.floor(Math.random() * 3);
      }

      // Intelligent speed adjustment based on nearby vehicles and signals
      const nearbyVehicles = this.getNearbyvehicles(vehicle, 50);
      if (nearbyVehicles.length > 0) {
        vehicle.speed = Math.max(vehicle.speed - vehicle.braking * this.deltaTime, 0);
      } else if (vehicle.speed < vehicle.maxSpeed) {
        vehicle.speed += vehicle.acceleration * this.deltaTime;
      }

      // Check signal proximity and adapt
      const nearestSignal = this.getNearestSignal(vehicle);
      if (nearestSignal && nearestSignal.status === 'red' && vehicle.x > 350 && vehicle.x < 450) {
        vehicle.speed *= 0.95; // Slow down approaching red light
      } else if (nearestSignal && nearestSignal.status === 'green' && vehicle.x > 350 && vehicle.x < 450) {
        if (vehicle.speed < vehicle.maxSpeed) {
          vehicle.speed = Math.min(vehicle.speed + vehicle.acceleration * 0.5 * this.deltaTime, vehicle.maxSpeed);
        }
      }
    });
  }

  private getNearbyvehicles(vehicle: Vehicle, radius: number): Vehicle[] {
    return this.vehicles.filter((other) => {
      if (other.id === vehicle.id) return false;
      const distance = Math.hypot(other.x - vehicle.x, other.y - vehicle.y);
      return distance < radius;
    });
  }

  private getNearestSignal(vehicle: Vehicle): TrafficSignal | null {
    let nearest: TrafficSignal | null = null;
    let minDistance = Infinity;

    this.signals.forEach((signal) => {
      let signalX = 400;
      let signalY = 200;

      const distance = Math.hypot(signalX - vehicle.x, signalY - vehicle.y);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = signal;
      }
    });

    return minDistance < 150 ? nearest : null;
  }

  private updateSignals(): void {
    this.signals.forEach((signal) => {
      signal.nextSwitch -= this.deltaTime;

      if (signal.nextSwitch <= 0) {
        // Cycle through signal states
        if (signal.status === 'green') {
          signal.status = 'yellow';
          signal.nextSwitch = 5;
        } else if (signal.status === 'yellow') {
          signal.status = 'red';
          signal.nextSwitch = 45;
        } else {
          signal.status = 'green';
          signal.nextSwitch = 45;
        }
      }

      // Update congestion based on vehicles nearby
      signal.congestionLevel = this.calculateSignalCongestion(signal.intersectionId);
      signal.predictedCongestion = this.predictCongestion(signal);
    });
  }

  private calculateSignalCongestion(intersectionId: string): number {
    const vehiclesNear = this.vehicles.filter((v) => {
      return Math.hypot(400 - v.x, 200 - v.y) < 150;
    });
    return Math.min(100, (vehiclesNear.length / 15) * 100);
  }

  private predictCongestion(signal: TrafficSignal): number {
    if (this.isSageMakerEnabled) {
      // Trigger async prediction update
      this.updateSageMakerPrediction(signal);
    }
    // Return current prediction (updated asynchronously)
    return signal.predictedCongestion || signal.congestionLevel;
  }

  private async updateSageMakerPrediction(signal: TrafficSignal) {
    const payload = {
      intersectionId: signal.intersectionId,
      currentCongestion: signal.congestionLevel,
      timestamp: Date.now()
    };
    
    const result = await this.awsService.predictCongestion(payload);
    signal.predictedCongestion = result.prediction;
  }

  private calculateCongestion(): number {
    const avgSpeed = this.vehicles.reduce((sum, v) => sum + v.speed, 0) / this.vehicles.length;
    const maxAvgSpeed = 50;
    return Math.max(0, 100 - (avgSpeed / maxAvgSpeed) * 100);
  }

  public addVehicle(): void {
    const maxVehicles = 25;
    if (this.vehicles.length >= maxVehicles) return;

    const types: ('car' | 'truck' | 'motorcycle')[] = ['car', 'truck', 'motorcycle'];
    const type = types[Math.floor(Math.random() * types.length)];
    const maxSpeed = type === 'truck' ? 50 : type === 'motorcycle' ? 80 : 60;

    this.vehicles.push({
      id: `vehicle-${Date.now()}`,
      x: -50,
      y: Math.random() * 600,
      lane: Math.floor(Math.random() * 3),
      speed: 0,
      acceleration: type === 'truck' ? 0.5 : 2,
      maxSpeed,
      braking: type === 'truck' ? 1.5 : 3,
      color: type === 'truck' ? '#ff8c42' : type === 'motorcycle' ? '#fbbf24' : '#ff6b35',
      type,
    });
  }

  public async optimizeSignalTiming(intersectionId: string) {
    const intersectionSignals = this.signals.filter((s) => s.intersectionId === intersectionId);

    if (this.isSageMakerEnabled) {
      const payload = {
        intersectionId,
        signals: intersectionSignals.map(s => ({ id: s.id, congestion: s.congestionLevel }))
      };
      
      const recommendation = await this.awsService.getOptimizationRecommendation(payload);
      
      intersectionSignals.forEach((signal) => {
        if (signal.status === 'green') {
          // Apply recommended timing adjustment
          signal.nextSwitch = Math.max(10, recommendation.recommendedTiming);
        }
      });
      return;
    }

    intersectionSignals.forEach((signal) => {
      // AI-based optimization: adjust signal timing based on congestion
      if (signal.congestionLevel > 70 && signal.status !== 'green') {
        // Anticipate the need for green light
        if (signal.status === 'yellow') {
          signal.nextSwitch = Math.max(3, signal.nextSwitch - 1);
        }
      } else if (signal.congestionLevel < 30 && signal.status === 'green') {
        // Reduce green time if traffic is light
        signal.nextSwitch = Math.min(signal.nextSwitch, 35);
      }
    });
  }

  public getState(): SimulationState {
    return {
      vehicles: this.vehicles,
      signals: this.signals,
      roads: this.roads,
      time: this.time,
      totalVehicles: this.vehicles.length,
      congestionLevel: this.calculateCongestion(),
    };
  }
}

export default TrafficSimulationEngine;
