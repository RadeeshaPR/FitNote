import { useAuth } from '@/context/AuthContext';
import firebaseService from '@/services/firebaseService';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { Accelerometer } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';



const WALKING_GOAL_KEY = 'walking_goal';
const WALKING_ALARM_ENABLED_KEY = 'walking_alarm_enabled';

export default function WalkingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [distance, setDistance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Goal & Alarm State
  const [goal, setGoal] = useState(5.0); // Default 5km
  const [isAlarmEnabled, setIsAlarmEnabled] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [tempGoal, setTempGoal] = useState('5.0');
  const [goalUnit, setGoalUnit] = useState<'m' | 'km'>('km');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Automatic Tracking State (Accelerometer Fallback)
  const [isWalking, setIsWalking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [stepsSinceStart, setStepsSinceStart] = useState(0);
  const [sessionDistance, setSessionDistance] = useState(0);
  const sensorSubscription = useRef<any>(null);

  // Step detection internal state
  const lastMagnitude = useRef(0);
  const stepCountRef = useRef(0);
  const isAboveThreshold = useRef(false);
  const lastStepTime = useRef(0);

  // Refs to avoid stale closures in Accelerometer listener
  const isAlarmEnabledRef = useRef(isAlarmEnabled);
  const distanceRef = useRef(distance);
  const goalRef = useRef(goal);

  useEffect(() => {
    isAlarmEnabledRef.current = isAlarmEnabled;
  }, [isAlarmEnabled]);

  useEffect(() => {
    distanceRef.current = distance;
  }, [distance]);

  useEffect(() => {
    goalRef.current = goal;
  }, [goal]);



  useEffect(() => {
    if (user) {
      loadWalkingData();
      loadPreferences();
    }

    return () => {
      if (sensorSubscription.current) {
        sensorSubscription.current.remove();
      }
    };
  }, [user]);

  const loadWalkingData = async () => {
    if (!user) return;
    try {
      const total = await firebaseService.getDailyWalkingTotal(user.uid);
      setDistance(total);
      return total;
    } catch (error) {
      console.error("Error loading walking data:", error);
      return distance;
    } finally {
      setInitialLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const savedGoal = await AsyncStorage.getItem(WALKING_GOAL_KEY);
      const savedAlarm = await AsyncStorage.getItem(WALKING_ALARM_ENABLED_KEY);

      if (savedGoal) {
        setGoal(parseFloat(savedGoal));
        setTempGoal(savedGoal);
      }
      if (savedAlarm) setIsAlarmEnabled(savedAlarm === 'true');
    } catch (error) {
      console.log("Error loading preferences:", error);
    }
  };

  const startWalking = async () => {
    setIsWalking(true);
    setIsPaused(false);

    // Reset detection state to ensure clean start/resume
    isAboveThreshold.current = false;
    lastStepTime.current = Date.now();

    // Only reset counts if it's a completely new session
    if (stepCountRef.current === 0) {
      setStepsSinceStart(0);
      setSessionDistance(0);
    }

    Accelerometer.setUpdateInterval(100);

    sensorSubscription.current = Accelerometer.addListener(data => {
      const { x, y, z } = data;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const threshold = 1.25;
      const now = Date.now();

      if (magnitude > threshold && !isAboveThreshold.current && (now - lastStepTime.current > 300)) {
        isAboveThreshold.current = true;
        stepCountRef.current += 1;
        setStepsSinceStart(stepCountRef.current);

        const km = stepCountRef.current * 0.000762;
        setSessionDistance(km);
        lastStepTime.current = now;

        // Use refs to get current values without stale closure issues
        checkGoalCompletion(distanceRef.current + km, distanceRef.current + km - 0.000762, goalRef.current);
      } else if (magnitude < threshold) {
        isAboveThreshold.current = false;
      }
    });
  };

  const pauseWalking = () => {
    if (sensorSubscription.current) {
      sensorSubscription.current.remove();
      sensorSubscription.current = null;
    }
    setIsPaused(true);
    isAboveThreshold.current = false; // Reset threshold state
  };

  const endWalking = async () => {
    if (sensorSubscription.current) {
      sensorSubscription.current.remove();
      sensorSubscription.current = null;
    }

    if (sessionDistance > 0.0001) {
      setLoading(true);
      try {
        if (!user) throw new Error("User not authenticated");
        await firebaseService.saveWalking(user.uid, sessionDistance, stepsSinceStart);
        await loadWalkingData();
      } catch (error) {
        console.error("Failed to save session:", error);
      } finally {
        setLoading(false);
      }
    }

    setIsWalking(false);
    setIsPaused(false);
    setStepsSinceStart(0);
    setSessionDistance(0);
    stepCountRef.current = 0;
    toggleAlarm(false); // Reset alarm for next session
  };

  const saveGoal = async () => {
    let val = parseFloat(tempGoal);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid number");
      return;
    }

    // Convert to km internally
    const goalInKm = goalUnit === 'm' ? val / 1000 : val;

    // Validation: 10m (0.01km) to 60km
    if (goalInKm < 0.01) {
      Alert.alert("Invalid Goal", "Minimum goal is 10 meters (0.01 km).");
      return;
    }
    if (goalInKm > 60) {
      Alert.alert("Invalid Goal", "Maximum goal is 60 km.");
      return;
    }

    setGoal(goalInKm);
    setTempGoal(goalInKm.toString());

    try {
      await AsyncStorage.setItem(WALKING_GOAL_KEY, goalInKm.toString());
    } catch (error) {
      console.log("Error saving goal:", error);
    }

    setShowGoalModal(false);
  };

  const toggleAlarm = async (value: boolean) => {
    setIsAlarmEnabled(value);
    await AsyncStorage.setItem(WALKING_ALARM_ENABLED_KEY, value.toString());
  };

  const stopAlarm = async () => {
    await toggleAlarm(false);
  };

  const checkGoalCompletion = (newTotal: number, prevTotal: number, targetGoal: number) => {
    // Use a small epsilon to avoid float inaccuracies triggering goal early
    const epsilon = 0.0001;
    // Use ref to check up-to-date alarm state
    if (newTotal >= targetGoal - epsilon && prevTotal < targetGoal - epsilon) {
      // Goal reached for the first time today
      triggerGoalNotification(targetGoal);

      if (isAlarmEnabledRef.current) {
        triggerGoalAlarm(targetGoal);
        toggleAlarm(false); // Auto-off alarm after it triggers
      } else {
        setShowSuccessModal(true);
      }
    }
  };

  const triggerGoalNotification = async (targetGoal: number) => {
    try {
      // Use unique ID to prevent duplicates
      const identifier = 'walking-goal-reached';
      try { await Notifications.cancelScheduledNotificationAsync(identifier); } catch (e) { }

      await Notifications.scheduleNotificationAsync({
        identifier,
        content: {
          title: "Goal Reached! 🏆",
          body: `Congratulations! You've reached your walking goal of ${targetGoal}km.`,
          sound: false,
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
        },
        trigger: null,
      });
    } catch (error) {
      console.log("Error triggering goal notification:", error);
    }
  };

  const triggerGoalAlarm = async (targetGoal: number) => {
    try {
      // Use unique ID to prevent multiples
      const identifier = 'walking-goal-alarm';
      try { await Notifications.cancelScheduledNotificationAsync(identifier); } catch (e) { }

      await Notifications.scheduleNotificationAsync({
        identifier,
        content: {
          title: "Walking Goal Completed! 🚨",
          body: `You've achieved your goal of ${targetGoal}km! Great job today.`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
          // @ts-ignore
          channelId: 'fitnote-alarm-v2',
        },
        trigger: null,
      });
    } catch (error) {
      console.log("Error triggering goal alarm:", error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.cardContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={28} color="#00BCD4" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="walk" size={20} color="#00BCD4" />
            <Text style={styles.title}>Walking</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowGoalModal(true)}
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={24} color="#00BCD4" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Main Display Card */}
          <View style={styles.mainDisplayCard}>
            <View style={styles.alarmRow}>
              <Text style={styles.alarmLabel}>Enable Alarm</Text>
              <Switch
                value={isAlarmEnabled}
                onValueChange={toggleAlarm}
                trackColor={{ false: '#B2EBF2', true: '#00BCD4' }}
                thumbColor={isAlarmEnabled ? '#FFFFFF' : '#F4F4F4'}
              />
            </View>

            <View style={styles.distanceDisplay}>
              {initialLoading ? (
                <ActivityIndicator size="large" color="#00BCD4" />
              ) : (
                <View style={styles.displayContainer}>
                  <View style={styles.mainDistance}>
                    <Text style={styles.distanceNumber}>
                      {(distance + sessionDistance).toFixed(2).replace(/\.?0+$/, '')}
                    </Text>
                    <Text style={styles.distanceUnit}>km</Text>
                  </View>
                  <Text style={styles.goalText}>Goal: {goal}km</Text>
                </View>
              )}
            </View>
          </View>

          {/* Live Tracking Section */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Walking Session</Text>

            <View style={styles.trackingContent}>
              <View style={styles.trackingStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stepsSinceStart}</Text>
                  <Text style={styles.statLabel}>Steps</Text>
                </View>
                <View style={[styles.statItem, styles.statBorder]}>
                  <Text style={styles.statValue}>{sessionDistance.toFixed(3)}</Text>
                  <Text style={styles.statLabel}>Session km</Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                {!isWalking ? (
                  <TouchableOpacity
                    style={styles.startWalkButton}
                    onPress={startWalking}
                    activeOpacity={0.8}
                    disabled={loading}
                  >
                    <Ionicons name="play" size={28} color="#FFFFFF" />
                    <Text style={styles.buttonText}>Start Walking</Text>
                  </TouchableOpacity>
                ) : !isPaused ? (
                  <TouchableOpacity
                    style={styles.pauseWalkButton}
                    onPress={pauseWalking}
                    activeOpacity={0.8}
                    disabled={loading}
                  >
                    <Ionicons name="pause" size={28} color="#FFFFFF" />
                    <Text style={styles.buttonText}>Take a break</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.pausedButtons}>
                    <TouchableOpacity
                      style={styles.resumeButton}
                      onPress={startWalking}
                      activeOpacity={0.8}
                      disabled={loading}
                      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                    >
                      <Ionicons name="play" size={28} color="#FFFFFF" />
                      <Text style={styles.buttonText}>Resume</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.endButton}
                      onPress={endWalking}
                      activeOpacity={0.8}
                      disabled={loading}
                      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="stop" size={28} color="#FFFFFF" />
                          <Text style={styles.buttonText}>End Session</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Goal Selection Modal */}
      <Modal visible={showGoalModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Daily Goal</Text>
            <TextInput
              style={styles.modalInput}
              value={tempGoal}
              onChangeText={setTempGoal}
              keyboardType="numeric"
              placeholder={goalUnit === 'km' ? "e.g. 5.0" : "e.g. 500"}
            />
            <View style={styles.modalUnitToggle}>
              <TouchableOpacity
                onPress={() => setGoalUnit('m')}
                style={[styles.modalUnitBtn, goalUnit === 'm' && styles.modalUnitBtnActive]}
              >
                <Text style={[styles.modalUnitBtnText, goalUnit === 'm' && styles.modalUnitBtnTextActive]}>Meters</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setGoalUnit('km')}
                style={[styles.modalUnitBtn, goalUnit === 'km' && styles.modalUnitBtnActive]}
              >
                <Text style={[styles.modalUnitBtnText, goalUnit === 'km' && styles.modalUnitBtnTextActive]}>Kilometers</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setShowGoalModal(false)} style={styles.modalCancel}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveGoal} style={styles.modalSave}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIcon}>
              <Ionicons name="trophy" size={50} color="#FFD700" />
            </View>
            <Text style={styles.modalTitle}>Goal Reached!</Text>
            <Text style={styles.modalSubtitle}>Congratulations! You've walked your daily goal of {goal}km today. Keep going!</Text>
            <TouchableOpacity onPress={() => setShowSuccessModal(false)} style={styles.modalSuccessButton}>
              <Text style={styles.modalSaveText}>Great!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>


      {/* Character Image - Rendered On Top visually but non-interactive */}
      <View style={styles.characterContainer} pointerEvents="none">
        <Image
          source={require('@/assets/images/walking.png')}
          style={styles.characterImage}
          resizeMode="contain"
        />
      </View>

      {/* Decorative Circle - Rendered behind everything */}
      <View style={styles.decorativeCircle} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  cardContainer: {
    width: '95%',
    maxWidth: 400,
    flex: 1,
    height: '90%',
    backgroundColor: '#E6F4FE',
    borderRadius: 30,
    position: 'relative',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 5,
  },
  backButton: {
    width: 40,
  },
  settingsButton: {
    width: 40,
    alignItems: 'flex-end',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#00BCD4',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  // Main Display Card
  mainDisplayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  alarmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  alarmLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  distanceDisplay: {
    alignItems: 'center',
  },
  displayContainer: {
    alignItems: 'center',
  },
  mainDistance: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  distanceNumber: {
    fontSize: 50,
    fontWeight: '800',
    color: '#00BCD4',
  },
  distanceUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00BCD4',
    marginLeft: 4,
  },
  goalText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#95A5A6',
    marginTop: -4,
  },

  // Section Cards
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#00BCD4',
    marginBottom: 12,
  },

  // Option 1: Tracking Content
  trackingContent: {
    alignItems: 'center',
  },
  trackingStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 15,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: '#F0F0F0',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C3E50',
  },
  statLabel: {
    fontSize: 12,
    color: '#95A5A6',
  },
  actionRow: {
    width: '100%',
    alignItems: 'center',
  },
  startWalkButton: {
    backgroundColor: '#00BCD4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 25,
    borderRadius: 30,
    gap: 12,
    width: '100%',
    elevation: 3,
  },
  pauseWalkButton: {
    backgroundColor: '#FF5722',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 25,
    borderRadius: 30,
    gap: 12,
    width: '100%',
    elevation: 3,
  },
  pausedButtons: {
    flexDirection: 'column',
    gap: 12,
    width: '100%',
  },
  resumeButton: {
    backgroundColor: '#00BCD4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 30,
    gap: 12,
    width: '100%',
    elevation: 3,
  },
  endButton: {
    backgroundColor: '#95A5A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 30,
    gap: 12,
    width: '100%',
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },

  // Modal and Others
  characterContainer: {
    position: 'absolute',
    bottom: 100, // Moved up to fill space
    width: '100%',
    height: 350,
    justifyContent: 'flex-end',
    alignItems: 'center',
    zIndex: 2, // In front of ground
    pointerEvents: 'none',
  },
  characterImage: {
    width: '80%',
    height: '100%',
    resizeMode: "contain",
  },
  decorativeCircle: {
    position: 'absolute',
    bottom: 0, // stick to bottom
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: '#F4C8A6',
    zIndex: 1, // Behind character but visible
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 30,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#00BCD4',
    marginBottom: 20,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  modalInput: {
    backgroundColor: '#F4F4F4',
    borderRadius: 15,
    padding: 15,
    fontSize: 24,
    fontWeight: '700',
    color: '#00BCD4',
    width: '100%',
    textAlign: 'center',
  },
  modalUnitToggle: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginTop: 15,
    marginBottom: 25,
  },
  modalUnitBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  modalUnitBtnActive: {
    backgroundColor: '#00BCD4',
    elevation: 2,
  },
  modalUnitBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  modalUnitBtnTextActive: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
    width: '100%',
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#95A5A6',
  },
  modalSave: {
    flex: 2,
    backgroundColor: '#00BCD4',
    borderRadius: 15,
    paddingVertical: 15,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalSuccessButton: {
    backgroundColor: '#00BCD4',
    borderRadius: 15,
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  successIcon: {
    marginBottom: 20,
  },
  // Alarm Triggered Modal Styles
  alarmModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 30,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  alarmIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E0F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  alarmModalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#00BCD4',
    marginBottom: 10,
    textAlign: 'center',
  },
  alarmModalSubtitle: {
    fontSize: 15,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  alarmModalActions: {
    width: '100%',
  },
  alarmActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
    width: '100%',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  stopButton: {
    backgroundColor: '#FF5252',
  },
  alarmActionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
