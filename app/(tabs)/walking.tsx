import { Pedometer } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

const STEP_LENGTH_METERS = 0.75; // average step length
const GOAL_KM = 2; // user walking goal (can change)

export default function WalkingScreen() {
  const [steps, setSteps] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [goalCompleted, setGoalCompleted] = useState(false);

  // STEP SENSOR
  useEffect(() => {
    let subscription: any;

    Pedometer.isAvailableAsync().then(result => {
      setIsAvailable(result);

      if (result) {
        subscription = Pedometer.watchStepCount(result => {
          setSteps(result.steps);

          const meters = result.steps * STEP_LENGTH_METERS;
          setDistanceKm(meters / 1000);
        });
      }
    });

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  // GOAL CHECK
  useEffect(() => {
    if (distanceKm >= GOAL_KM && !goalCompleted) {
      setGoalCompleted(true);

      Alert.alert(
        '🎉 Goal Completed!',
        `You walked ${GOAL_KM} km successfully`
      );

      sendDataToBackend();
    }
  }, [distanceKm]);

  // SEND TO BACKEND
  const sendDataToBackend = async () => {
    try {
      await fetch('http://YOUR_PC_IP:3000/api/walking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          steps,
          goalKm: GOAL_KM,
          userId: 'user1'
        })
      });
    } catch (error) {
      console.log('Backend error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.title}>🚶 Walking Tracker</Text>

      {isAvailable === false && (
        <Text style={styles.error}>
          ❌ Step sensor not available on this device
        </Text>
      )}

      <Text style={styles.value}>Steps: {steps}</Text>

      <Text style={styles.value}>
        Distance: {distanceKm.toFixed(2)} km
      </Text>

      <Text style={styles.value}>Goal: {GOAL_KM} km</Text>

      {goalCompleted && (
        <Text style={styles.success}>✅ Goal Achieved!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 25,
    color: '#00796B'
  },
  value: {
    fontSize: 18,
    marginVertical: 6,
    color: '#004D40'
  },
  success: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: 'green'
  },
  error: {
    color: 'red',
    marginBottom: 10
  }
});
