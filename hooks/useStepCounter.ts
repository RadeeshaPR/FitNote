import { useState, useEffect } from 'react';
import { Pedometer } from 'expo-sensors';

const AVERAGE_STRIDE_LENGTH = 0.762; // Average stride length in kilometers (approximately 30 inches)

export interface StepCounterData {
  steps: number;
  distance: number; // in km
  isAvailable: boolean;
  isActive: boolean;
}

export const useStepCounter = () => {
  const [stepData, setStepData] = useState<StepCounterData>({
    steps: 0,
    distance: 0,
    isAvailable: false,
    isActive: false,
  });
  const [pastStepCount, setPastStepCount] = useState(0);

  useEffect(() => {
    let subscription: any;

    const initializePedometer = async () => {
      try {
        // Check if pedometer is available
        const isAvailable = await Pedometer.isAvailableAsync();
        
        if (!isAvailable) {
          setStepData(prev => ({ ...prev, isAvailable: false }));
          console.warn('Pedometer is not available on this device');
          return;
        }

        setStepData(prev => ({ ...prev, isAvailable: true }));

        // Get steps from the beginning of today
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // Get past step count from start of day
        const pastSteps = await Pedometer.getStepCountAsync(startOfDay, now);
        setPastStepCount(pastSteps.steps);

        // Watch for new steps
        subscription = Pedometer.watchStepCount(result => {
          const totalSteps = pastSteps.steps + result.steps;
          const distanceInKm = (totalSteps * AVERAGE_STRIDE_LENGTH) / 1000;

          setStepData({
            steps: totalSteps,
            distance: Math.round(distanceInKm * 100) / 100, // Round to 2 decimals
            isAvailable: true,
            isActive: true,
          });
        });
      } catch (error) {
        console.error('Error initializing pedometer:', error);
        setStepData(prev => ({ ...prev, isAvailable: false }));
      }
    };

    initializePedometer();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const resetSteps = () => {
    setStepData({
      steps: 0,
      distance: 0,
      isAvailable: stepData.isAvailable,
      isActive: stepData.isActive,
    });
    setPastStepCount(0);
  };

  return {
    ...stepData,
    resetSteps,
  };
};
