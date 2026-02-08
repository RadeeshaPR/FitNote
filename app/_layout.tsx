import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, loading } = useAuth();
  const segments = useSegments();

  // Universal Alarm State - MUST be declared before any conditional returns
  const [isAlarmTriggered, setIsAlarmTriggered] = useState(false);
  const [alarmTitle, setAlarmTitle] = useState('Reminder');
  const [alarmSubtitle, setAlarmSubtitle] = useState('');
  const [alarmType, setAlarmType] = useState<'medicine' | 'sleep' | 'walking'>('medicine');
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    configureNotifications();

    // 1. Foreground listener
    const foregroundSub = Notifications.addNotificationReceivedListener(notification => {
      handleNotificationTrigger(notification);
    });

    // 2. Response listener (opened from background/closed)
    const responseSub = Notifications.addNotificationResponseReceivedListener(response => {
      handleNotificationTrigger(response.notification);
    });

    return () => {
      foregroundSub.remove();
      responseSub.remove();
      stopBeepSound();
    };
  }, []);

  const configureNotifications = async () => {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('fitnote-alarm-v2', {
          name: 'FitNote Alarm',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
          bypassDnd: true,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          audioAttributes: {
            usage: Notifications.AndroidAudioUsage.ALARM,
            contentType: Notifications.AndroidAudioContentType.SONIFICATION,
          },
        });
      } catch (error) {
        console.log("Error setting notification channel:", error);
      }
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
  };

  const handleNotificationTrigger = (notification: Notifications.Notification) => {
    // If an alarm is already showing, ignore new triggers to prevent duplicates/interruptions
    if (isAlarmTriggered) return;

    const title = notification.request.content.title || "";
    const body = notification.request.content.body || "";

    if (title.includes("Medicine Reminder")) {
      const medName = body.replace("Time to take your ", "");
      setAlarmType('medicine');
      setAlarmTitle("Medicine Time! 💊");
      setAlarmSubtitle(`It's time to take your ${medName}. Don't forget!`);
      setIsAlarmTriggered(true);
      playBeepSound();
    }
    else if (title.includes("Wake Up!")) {
      setAlarmType('sleep');
      setAlarmTitle("Wake Up! ☀️");
      setAlarmSubtitle("You've reached your sleep goal. Time to start the day!");
      setIsAlarmTriggered(true);
      playBeepSound();
    }
    else if (title.includes("Walking Goal Completed!")) {
      setAlarmType('walking');
      setAlarmTitle("Goal Achieved! 🏆");
      setAlarmSubtitle("Fantastic work! You've reached your walking target for today.");
      setIsAlarmTriggered(true);
      playBeepSound();
    }
  };

  const playBeepSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
        { shouldPlay: true, isLooping: true }
      );
      soundRef.current = sound;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      console.log('Error playing beep sound:', error);
    }
  };

  const stopBeepSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    } catch (error) {
      console.log('Error stopping beep sound:', error);
    }
  };

  const stopAlarm = () => {
    setIsAlarmTriggered(false);
    stopBeepSound();
  };


  // Navigation guards - AFTER all hooks
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }



  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="pages" options={{ headerShown: false }} />
      </Stack>
      <StatusBar hidden />

      {/* Universal Alarm Triggered Modal */}
      <Modal
        visible={isAlarmTriggered}
        transparent
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={stopAlarm}
      >
        <View style={styles.alarmModalOverlay}>
          <View style={styles.alarmModalContent}>
            <View style={[
              styles.alarmIconContainer,
              alarmType === 'sleep' && styles.sleepIconContainer,
              alarmType === 'walking' && styles.walkingIconContainer
            ]}>
              <Ionicons
                name={alarmType === 'medicine' ? "notifications" : alarmType === 'sleep' ? "sunny" : "trophy"}
                size={60}
                color={alarmType === 'medicine' ? "#FF5252" : alarmType === 'sleep' ? "#FFB300" : "#4CAF50"}
              />
            </View>
            <Text style={[
              styles.alarmModalTitle,
              alarmType === 'sleep' && styles.sleepTitle,
              alarmType === 'walking' && styles.walkingTitle
            ]}>{alarmTitle}</Text>
            <Text style={styles.alarmModalSubtitle}>{alarmSubtitle}</Text>

            <View style={styles.alarmModalActions}>
              <TouchableOpacity
                style={[
                  styles.alarmActionButton,
                  styles.stopButton,
                  alarmType === 'sleep' && styles.sleepStopButton,
                  alarmType === 'walking' && styles.walkingStopButton
                ]}
                onPress={stopAlarm}
              >
                <Ionicons name="stop-circle-outline" size={24} color="#FFFFFF" />
                <Text style={styles.alarmActionText}>Stop Alarm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View >
      </Modal >
    </ThemeProvider >
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  alarmModalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alarmModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 36,
    padding: 32,
    width: '88%',
    maxWidth: 380,
    alignItems: 'center',
    // Removed alignSelf as it's already centered by parent flex
    elevation: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
  },
  alarmIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  alarmModalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FF5252',
    marginBottom: 10,
    textAlign: 'center',
  },
  sleepTitle: {
    color: '#FFB300',
  },
  walkingTitle: {
    color: '#4CAF50',
  },
  alarmModalSubtitle: {
    fontSize: 18,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  alarmModalActions: {
    width: '100%',
  },
  alarmActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 20,
    gap: 12,
  },
  stopButton: {
    backgroundColor: '#FF5252',
  },
  sleepStopButton: {
    backgroundColor: '#FFB300',
  },
  walkingStopButton: {
    backgroundColor: '#4CAF50',
  },
  alarmActionText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  sleepIconContainer: {
    backgroundColor: '#FFF8E1',
  },
  walkingIconContainer: {
    backgroundColor: '#E8F5E9',
  },
});
