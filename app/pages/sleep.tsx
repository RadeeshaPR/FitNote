import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { useAuth } from "@/context/AuthContext";
import firebaseService from "@/services/firebaseService";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from "expo-notifications";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useRef, useState } from "react";



export default function SleepScreen() {
  const router = useRouter();
  const [sleepHours, setSleepHours] = useState(8);
  const [customTime, setCustomTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedButton, setSelectedButton] = useState<number | null>(null);
  const [timeUnit, setTimeUnit] = useState<"minutes" | "hours">("minutes");
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [inputMode, setInputMode] = useState<"preset" | "custom">("preset");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedSleepHours, setSavedSleepHours] = useState(0);
  const [isAlarmEnabled, setIsAlarmEnabled] = useState(false);
  const toastOpacity = React.useRef(new Animated.Value(0)).current;

  const ALARM_ENABLED_KEY = "isAlarmEnabled";
  const ALARM_TARGET_TIME_KEY = "alarmTargetTime";
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user } = useAuth();

  // Load the latest sleep record on mount
  useEffect(() => {
    if (user) {
      loadLatestSleep();
      loadAlarmPreference();
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      if (user) checkAlarmStatus();

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }, [user])
  );

  const checkAlarmStatus = async () => {
    try {
      const targetTimeStr = await AsyncStorage.getItem(ALARM_TARGET_TIME_KEY);
      if (targetTimeStr) {
        const targetTime = parseInt(targetTimeStr, 10);
        const now = Date.now();

        if (now >= targetTime) {
          // Alarm time passed, turn off
          setIsAlarmEnabled(false);
          await AsyncStorage.setItem(ALARM_ENABLED_KEY, "false");
          await AsyncStorage.removeItem(ALARM_TARGET_TIME_KEY);
        } else {
          // Alarm is in future, schedule turn off
          const delay = targetTime - now;
          if (timerRef.current) clearTimeout(timerRef.current);

          timerRef.current = setTimeout(async () => {
            setIsAlarmEnabled(false);
            await AsyncStorage.setItem(ALARM_ENABLED_KEY, "false");
            await AsyncStorage.removeItem(ALARM_TARGET_TIME_KEY);
          }, delay);
        }
      }
    } catch (e) {
      console.log("Error checking alarm status", e);
    }
  };

  const loadAlarmPreference = async () => {
    try {
      const value = await AsyncStorage.getItem(ALARM_ENABLED_KEY);
      if (value !== null) {
        setIsAlarmEnabled(value === "true");
      }
    } catch (e) {
      console.log("Failed to load alarm preference", e);
    }
  };

  const toggleAlarm = async (value: boolean) => {
    setIsAlarmEnabled(value);
    try {
      if (!value) {
        // If turning off, clear pending alarm data
        await AsyncStorage.removeItem(ALARM_TARGET_TIME_KEY);
        if (timerRef.current) clearTimeout(timerRef.current);
      }
      await AsyncStorage.setItem(ALARM_ENABLED_KEY, String(value));
    } catch (e) {
      console.log("Failed to save alarm preference", e);
    }
  };

  const showToastNotification = (message: string) => {
    setToastMessage(message);
    setShowToast(true);

    Animated.sequence([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowToast(false);
    });
  };

  const loadLatestSleep = async () => {
    if (!user) return;
    try {
      const record = await firebaseService.getLatestSleep(user.uid);
      if (record) {
        setSleepHours(record.hours);
      }
    } catch (error) {
      // No previous records, that's okay
      console.log("No previous sleep records");
    }
  };

  const addTime = (minutes: number) => {
    setSelectedButton(minutes);
  };



  const scheduleAlarm = async (minutes: number, force: boolean = false) => {
    // If forced (from modal), we enable alarm. Otherwise respect the toggle.
    if (!isAlarmEnabled && !force) {
      return;
    }

    // If forced, ensure state and storage reflect enabled
    if (force) {
      setIsAlarmEnabled(true);
      await AsyncStorage.setItem(ALARM_ENABLED_KEY, "true");
    }

    try {

      // Revert to seconds-based trigger, but use explicit type to satisfy validation
      const seconds = Math.ceil(minutes * 60);

      // 1. Cancel any existing sleep alarm to prevent duplicates
      try {
        await Notifications.cancelScheduledNotificationAsync('sleep-wakeup-alarm');
      } catch (e) { }

      // 2. Schedule with unique identifier
      await Notifications.scheduleNotificationAsync({
        identifier: 'sleep-wakeup-alarm',
        content: {
          title: "Wake Up! ☀️",
          body: `Your sleep goal of ${minutes >= 60 ? (minutes / 60).toFixed(1) + ' hours' : minutes + ' minutes'} is complete.`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
          // @ts-ignore: channelId is valid for Android
          channelId: 'fitnote-alarm-v2',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: seconds > 0 ? seconds : 1,
          repeats: false,
          channelId: 'fitnote-alarm-v2', // Updated channelId
        } as Notifications.TimeIntervalTriggerInput,
      });

      const targetTime = Date.now() + minutes * 60 * 1000;
      await AsyncStorage.setItem(ALARM_TARGET_TIME_KEY, targetTime.toString());

      // Schedule auto-off
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        setIsAlarmEnabled(false);
        await AsyncStorage.setItem(ALARM_ENABLED_KEY, "false");
        await AsyncStorage.removeItem(ALARM_TARGET_TIME_KEY);
      }, minutes * 60 * 1000);

      const hoursPart = Math.floor(minutes / 60);
      const minutesPart = minutes % 60;

      let timeString = "";
      if (hoursPart > 0) {
        timeString += `${hoursPart} ${hoursPart === 1 ? 'hour' : 'hours'}`;
        if (minutesPart > 0) {
          timeString += ` ${minutesPart} ${minutesPart === 1 ? 'minute' : 'minutes'}`;
        }
      } else {
        timeString = `${minutesPart} ${minutesPart === 1 ? 'minute' : 'minutes'}`;
      }

      showToastNotification(`The alarm will go off in ${timeString}`);
    } catch (error) {
      console.log("Error scheduling alarm:", error);
      Alert.alert("Alarm Error", "Could not schedule alarm");
    }
  };

  const stopAlarm = async () => {
    await toggleAlarm(false);
    await AsyncStorage.removeItem(ALARM_TARGET_TIME_KEY);
    if (timerRef.current) clearTimeout(timerRef.current);
  };



  const savePresetTime = async () => {
    if (selectedButton === null) return;

    setLoading(true);

    try {
      if (!user) throw new Error("User not authenticated");
      // Save sleep data to Firestore (service handles conversion)
      const response = await firebaseService.saveSleep(
        user.uid,
        selectedButton,
        "minutes",
      );

      // Update UI with the latest saved value (not cumulative)
      setSleepHours(response.hours);
      setSavedSleepHours(response.hours);
      setSelectedButton(null);
      setLoading(false);

      // Show success modal
      setShowSuccessModal(true);
    } catch (error: any) {
      setLoading(false);
      Alert.alert(
        "Error",
        error.message || "Failed to save sleep time. Please try again.",
        [{ text: "OK" }],
      );
    }
  };

  const handleAdd = async () => {
    if (!customTime) {
      Alert.alert("Validation", "Please enter a sleep time value.");
      return;
    }

    const timeValue = Number(customTime);

    // Validate: must be a number, must be an integer, and must be greater than 0
    if (isNaN(timeValue) || !Number.isInteger(timeValue) || timeValue <= 0) {
      Alert.alert(
        "Invalid Input",
        "Please enter a valid positive integer (no decimals).",
      );
      return;
    }

    // Convert to minutes for range validation
    const minutesValue = timeUnit === "minutes" ? timeValue : timeValue * 60;

    // Validate range: minimum 5 minutes, maximum 18 hours (1080 minutes)
    if (minutesValue < 1) {
      Alert.alert(
        "Too Low",
        "Sleep time must be at least 1 minute.",
      );
      return;
    }

    if (minutesValue > 1080) {
      Alert.alert(
        "Too High",
        "Sleep time cannot exceed 18 hours.",
      );
      return;
    }

    setLoading(true);

    try {
      if (!user) throw new Error("User not authenticated");
      // Save sleep data to Firestore (service handles conversion)
      const response = await firebaseService.saveSleep(user.uid, timeValue, timeUnit);

      // Update UI with the latest saved value (not cumulative)
      setSleepHours(response.hours);
      setSavedSleepHours(response.hours);
      setCustomTime("");
      setLoading(false);

      // Show success modal
      setShowSuccessModal(true);
    } catch (error: any) {
      console.error("handleAdd Error:", error);
      setLoading(false);
      Alert.alert(
        "Error",
        error.message || "Failed to save sleep time. Please try again.",
        [{ text: "OK" }],
      );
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
            onPress={() => router.push("/(tabs)")}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={28} color="#4CAF50" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="moon" size={20} color="#4CAF50" />
            <Text style={styles.title}>Sleep</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Sleep Display */}
          <View style={styles.sleepDisplay}>
            <Text
              style={styles.sleepNumber}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {sleepHours < 1
                ? Math.round(sleepHours * 60)
                : parseFloat(sleepHours.toFixed(1))}
            </Text>
            <Text style={styles.sleepUnit}>
              {sleepHours < 1 ? "mins" : "hrs"}
            </Text>
          </View>

          {/* Add Time Section */}
          <View style={styles.addSection}>
            {/* Alarm Toggle */}
            <View style={styles.alarmContainer}>
              <View style={styles.alarmLabelContainer}>
                <Ionicons
                  name={isAlarmEnabled ? "alarm" : "alarm-outline"}
                  size={24}
                  color={isAlarmEnabled ? "#4CAF50" : "#7F8C8D"}
                />
                <Text style={[
                  styles.alarmLabel,
                  isAlarmEnabled && styles.alarmLabelActive
                ]}>
                  Set Alarm
                </Text>
              </View>
              <Switch
                trackColor={{ false: "#D1D1D1", true: "#A5D6A7" }}
                thumbColor={isAlarmEnabled ? "#4CAF50" : "#F4F3F4"}
                ios_backgroundColor="#3e3e3e"
                onValueChange={toggleAlarm}
                value={isAlarmEnabled}
              />
            </View>

            {/* Mode Switcher */}
            <View style={styles.modeSwitcher}>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  inputMode === "preset" && styles.modeButtonActive,
                  loading && styles.modeButtonDisabled,
                ]}
                onPress={() => setInputMode("preset")}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    inputMode === "preset" && styles.modeButtonTextActive,
                  ]}
                >
                  Quick
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  inputMode === "custom" && styles.modeButtonActive,
                  loading && styles.modeButtonDisabled,
                ]}
                onPress={() => setInputMode("custom")}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    inputMode === "custom" && styles.modeButtonTextActive,
                  ]}
                >
                  Custom
                </Text>
              </TouchableOpacity>
            </View>

            {/* Preset Buttons */}
            {inputMode === "preset" && (
              <>
                <TouchableOpacity
                  style={[
                    styles.presetButton,
                    selectedButton === 30 && styles.presetButtonSelected,
                  ]}
                  onPress={() => addTime(30)}
                  activeOpacity={0.7}
                  disabled={false}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      selectedButton === 30 && styles.presetButtonTextSelected,
                    ]}
                  >
                    30 mins
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.presetButton,
                    selectedButton === 360 && styles.presetButtonSelected,
                  ]}
                  onPress={() => addTime(360)}
                  activeOpacity={0.7}
                  disabled={false}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      selectedButton === 360 && styles.presetButtonTextSelected,
                    ]}
                  >
                    6 hrs
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.presetButton,
                    selectedButton === 480 && styles.presetButtonSelected,
                  ]}
                  onPress={() => addTime(480)}
                  activeOpacity={0.7}
                  disabled={false}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      selectedButton === 480 && styles.presetButtonTextSelected,
                    ]}
                  >
                    8 hrs
                  </Text>
                </TouchableOpacity>

                {/* Save Button - Only shown when a preset is selected */}
                {selectedButton !== null && (
                  <TouchableOpacity
                    style={[
                      styles.addButton,
                      loading && styles.addButtonDisabled,
                    ]}
                    onPress={savePresetTime}
                    activeOpacity={0.8}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.addButtonText}>Save</Text>
                    )}
                  </TouchableOpacity>
                )}
              </>
            )}

            {/* Custom Input Section */}
            {inputMode === "custom" && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Enter Sleep Time"
                  placeholderTextColor="#A5D6A7"
                  value={customTime}
                  onChangeText={(text) => {
                    const filtered = text.replace(/[^0-9]/g, "");
                    setCustomTime(filtered);
                  }}
                  keyboardType="number-pad"
                  maxLength={3}
                  editable={!loading}
                  selectTextOnFocus
                />

                {/* Unit Selection */}
                <View style={styles.unitSelector}>
                  <TouchableOpacity
                    style={[
                      styles.unitButton,
                      timeUnit === "minutes" && styles.unitButtonActive,
                      loading && styles.unitButtonDisabled,
                    ]}
                    onPress={() => setTimeUnit("minutes")}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.unitButtonText,
                        timeUnit === "minutes" && styles.unitButtonTextActive,
                      ]}
                    >
                      min
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.unitButton,
                      timeUnit === "hours" && styles.unitButtonActive,
                      loading && styles.unitButtonDisabled,
                    ]}
                    onPress={() => setTimeUnit("hours")}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.unitButtonText,
                        timeUnit === "hours" && styles.unitButtonTextActive,
                      ]}
                    >
                      hrs
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[
                    styles.addButton,
                    loading && styles.addButtonDisabled,
                  ]}
                  onPress={handleAdd}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.addButtonText}>Add</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>

      {/* Character Image - Outside cardContainer */}
      <View style={styles.characterContainer}>
        <Image
          source={require("@/assets/images/sleeping.png")}
          style={styles.characterImage}
          resizeMode="contain"
        />
      </View>

      {/* Decorative Circle - Outside cardContainer */}
      <View style={styles.decorativeCircle} />

      {/* Toast Notification */}
      {showToast && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              opacity: toastOpacity,
            },
          ]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
            </View>
            <Text style={styles.modalTitle}>Sleep time is set successfully.</Text>
            <View style={styles.sleepDisplayModal}>
              <Text style={styles.sleepNumberModal}>
                {savedSleepHours < 1
                  ? Math.round(savedSleepHours * 60)
                  : parseFloat(savedSleepHours.toFixed(1))}
              </Text>
              <Text style={styles.sleepUnitModal}>
                {savedSleepHours < 1 ? "mins" : "hrs"}
              </Text>
            </View>
            <View style={styles.modalButtonGroup}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowSuccessModal(false)}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextSecondary]}>Okay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={async () => {
                  await scheduleAlarm(savedSleepHours * 60, true);
                  setShowSuccessModal(false);
                }}
              >
                <Text style={styles.modalButtonText}>Set Alarm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

// Responsive dimensions
const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;
const isSmallScreen = windowWidth < 380;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: "center",
  },
  cardContainer: {
    width: "95%",
    maxWidth: 400,
    flex: 1,
    height: "90%",
    backgroundColor: "#E8F5E9",
    borderRadius: 30,
    position: "relative",
    zIndex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 5,
  },
  backButton: {
    width: 40,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
    marginRight: 40,
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#4CAF50",
  },
  content: {
    flex: 1,
    paddingHorizontal: isSmallScreen ? 20 : 30,
    paddingTop: 0,
    position: "relative",
  },
  sleepDisplay: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: isSmallScreen ? 40 : 50,
  },
  sleepNumber: {
    fontSize: isSmallScreen ? 70 : 80,
    fontWeight: "700",
    color: "#4CAF50",
  },
  sleepUnit: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: "500",
    color: "#4CAF50",
    marginLeft: 5,
  },
  characterContainer: {
    position: "absolute",
    bottom: 50, // Moved down to bottom area
    width: "100%",
    height: 300, // Reduced height significantly
    justifyContent: "flex-end",
    alignItems: "center",
    zIndex: 4, // Higher than ground (ground is likely 2 or 3)
    pointerEvents: "none",
  },
  characterImage: {
    width: "80%", // Reduced width
    height: "100%",
    resizeMode: "contain",
  },
  addSection: {
    // Removed absolute positioning to put it at the top/flow
    marginTop: 20,
    alignItems: "center",
    width: "100%",
    zIndex: 10,
  },
  addLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
    marginBottom: 15,
    textAlign: "center",
  },
  modeSwitcher: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 16,
    width: "100%",
  },
  modeButton: {
    flex: 1,
    backgroundColor: "#C8E6C9",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#C8E6C9",
  },
  modeButtonActive: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  modeButtonDisabled: {
    opacity: 0.6,
  },
  modeButtonText: {
    color: "#4CAF50",
    fontSize: 13,
    fontWeight: "600",
  },
  modeButtonTextActive: {
    color: "#FFFFFF",
  },
  presetButton: {
    backgroundColor: "#C8E6C9",
    borderRadius: 15,
    paddingVertical: isSmallScreen ? 10 : 12,
    width: "100%",
    marginBottom: 12,
    alignItems: "center",
  },
  presetButtonDisabled: {
    opacity: 0.6,
  },
  presetButtonSelected: {
    backgroundColor: "#4CAF50",
  },
  presetButtonText: {
    color: "#4CAF50",
    fontSize: 15,
    fontWeight: "500",
  },
  presetButtonTextSelected: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "#C8E6C9",
    borderRadius: 15,
    padding: 14,
    fontSize: 15,
    color: "#4CAF50",
    textAlign: "center",
    marginBottom: 15,
    fontWeight: "500",
    width: "100%",
  },
  unitSelector: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 15,
    width: "100%",
  },
  unitButton: {
    flex: 1,
    backgroundColor: "#C8E6C9",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#C8E6C9",
  },
  unitButtonActive: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  unitButtonDisabled: {
    opacity: 0.6,
  },
  unitButtonText: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "600",
  },
  unitButtonTextActive: {
    color: "#FFFFFF",
  },
  addButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 25,
    paddingVertical: 14,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  decorativeCircle: {
    position: "absolute",
    bottom: -30,
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: "#FFE0B2",
    zIndex: 2,
  },
  toastContainer: {
    position: "absolute",
    bottom: 60,
    left: 20,
    right: 20,
    backgroundColor: "#4CAF50",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    zIndex: 100,
  },
  toastText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 40,
    paddingHorizontal: 30,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    minWidth: 300,
  },
  successIcon: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 25,
    textAlign: "center",
  },
  sleepDisplayModal: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: 30,
  },
  sleepNumberModal: {
    fontSize: 48,
    fontWeight: "700",
    color: "#4CAF50",
  },
  sleepUnitModal: {
    fontSize: 18,
    fontWeight: "500",
    color: "#4CAF50",
    marginLeft: 8,
  },
  modalButtonGroup: {
    flexDirection: "row",
    gap: 15,
  },
  modalButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    minWidth: 100,
    alignItems: "center",
  },
  modalButtonPrimary: {
    backgroundColor: "#4CAF50",
  },
  modalButtonSecondary: {
    backgroundColor: "#E0E0E0",
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  modalButtonTextSecondary: {
    color: "#757575",
  },
  alarmContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2.0,
    elevation: 2,
  },
  alarmLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  alarmLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#7F8C8D",
  },
  alarmLabelActive: {
    color: "#4CAF50",
    fontWeight: "600",
  },
  // Alarm Triggered Modal Styles
  alarmModalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 30,
    width: "90%",
    maxWidth: 400,
    alignItems: "center",
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  alarmIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFEBEE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  alarmModalTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FF5252",
    marginBottom: 10,
    textAlign: "center",
  },
  alarmModalSubtitle: {
    fontSize: 15,
    color: "#7F8C8D",
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 20,
  },
  alarmModalActions: {
    width: "100%",
    gap: 12,
  },
  alarmActionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
    width: "100%",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  stopButton: {
    backgroundColor: "#FF5252",
  },
  alarmActionText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
});
