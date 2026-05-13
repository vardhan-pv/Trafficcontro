import { useEffect, useRef, useState, useCallback } from 'react';
import TrafficSimulationEngine, { SimulationState } from '@/lib/traffic-simulation';

export function useTrafficSimulation(running: boolean) {
  const engineRef = useRef<TrafficSimulationEngine | null>(null);
  const [state, setState] = useState<SimulationState | null>(null);
  const animationRef = useRef<number>();

  // Initialize engine
  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new TrafficSimulationEngine();
      setState(engineRef.current.getState());
    }
  }, []);

  // Animation loop
  useEffect(() => {
    if (!running || !engineRef.current) return;

    const animate = () => {
      if (engineRef.current) {
        const newState = engineRef.current.update();
        setState(newState);
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [running]);

  const addVehicle = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.addVehicle();
      setState(engineRef.current.getState());
    }
  }, []);

  const optimizeSignals = useCallback((intersectionId: string) => {
    if (engineRef.current) {
      engineRef.current.optimizeSignalTiming(intersectionId);
      setState(engineRef.current.getState());
    }
  }, []);

  return {
    state,
    addVehicle,
    optimizeSignals,
    engine: engineRef.current,
  };
}
