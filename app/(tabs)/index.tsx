import { useAuth } from '@/context/AuthContext';
import firebaseService from '@/services/firebaseService';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CountUp = ({ value, decimals = 0 }: { value: number; decimals?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    const duration = 1000;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setDisplayValue(progress * value);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);

  return <>{displayValue.toFixed(decimals).replace(/\.?0+$/, '') || '0'}</>;
};

export default function HomeScreen() {
  const router = useRouter();
  const [heartRate, setHeartRate] = useState(0);
  const [walking, setWalking] = useState(0);
  const [sleep, setSleep] = useState(0);
  const [water, setWater] = useState(0);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [medicineCount, setMedicineCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [greeting, setGreeting] = useState("Hello");
  const { user, signOut } = useAuth();

  // Weekly stats state
  const [weeklyWalking, setWeeklyWalking] = useState(0);
  const [weeklySleep, setWeeklySleep] = useState(0);
  const [weeklyMedStats, setWeeklyMedStats] = useState({ takenCount: 0, totalExpected: 0 });

  // Load all health data
  const loadHealthData = async () => {
    if (!user) return;
    try {
      setLoading(true);

      // Load heart rate
      const heartRateRecord = await firebaseService.getLatestHeartRate(user.uid);
      if (heartRateRecord) {
        setHeartRate(heartRateRecord.bpm);
      }

      // Load walking
      const walkingTotal = await firebaseService.getDailyWalkingTotal(user.uid);
      setWalking(walkingTotal);

      // Load sleep
      const sleepRecord = await firebaseService.getLatestSleep(user.uid);
      if (sleepRecord) {
        setSleep(sleepRecord.hours);
      }

      // Load water
      const waterTotal = await firebaseService.getDailyWaterTotal(user.uid);
      setWater(waterTotal);

      // Load medicine count
      const medList = await firebaseService.getMedicines(user.uid);
      setMedicines(medList);
      setMedicineCount(medList.length);

      // Load weekly stats
      const wWalking = await firebaseService.getWeeklyWalkingTotal(user.uid);
      const wSleep = await firebaseService.getWeeklySleepAverage(user.uid);
      const wMed = await firebaseService.getWeeklyMedicineStats(user.uid);

      setWeeklyWalking(wWalking);
      setWeeklySleep(wSleep);
      setWeeklyMedStats(wMed);

      // Set greeting
      updateGreeting();
    } catch (error) {
      console.log('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good Morning");
    else if (hours < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  };

  const getNextMedicine = () => {
    const upcoming = medicines.filter(m => m.status === 'Upcoming' && m.time);
    if (upcoming.length === 0) return null;

    // Simple sort for today's medicines
    return upcoming.sort((a, b) => {
      const timeA = a.time || "";
      const timeB = b.time || "";
      return timeA.localeCompare(timeB);
    })[0];
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.log('Logout error:', error);
      Alert.alert("Error", "Failed to sign out. Please try again.");
    }
  };

  const nextMed = getNextMedicine();

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user) loadHealthData();
    }, [user])
  );

  // Also load on mount
  useEffect(() => {
    if (user) loadHealthData();
  }, [user]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="transparent" translucent={true} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{user?.displayName || "User"} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => {
              Alert.alert(
                "Sign Out",
                "Are you sure you want to sign out?",
                [
                  { text: "Cancel", style: "cancel" },
                  { text: "Sign Out", style: "destructive", onPress: handleLogout }
                ]
              );
            }}
          >
            <Ionicons name="log-out-outline" size={24} color="#2C3E50" />
          </TouchableOpacity>
        </View>

        {/* Today Section & Quick Strip */}
        <View style={styles.todaySection}>
          <Text style={styles.todayText}>Today</Text>
          <TouchableOpacity activeOpacity={0.7} onPress={loadHealthData}>
            <Ionicons name="refresh-outline" size={24} color="#7F8C8D" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.glanceStrip}
          contentContainerStyle={styles.glanceContent}
        >
          {nextMed && (
            <View style={styles.glanceChip}>
              <Text style={styles.glanceText}>💊 {nextMed.time}</Text>
            </View>
          )}
          <View style={styles.glanceChip}>
            <Text style={styles.glanceText}>🚶 {walking.toFixed(1)}km done</Text>
          </View>
          <View style={styles.glanceChip}>
            <Text style={styles.glanceText}>💧 {water}L</Text>
          </View>
        </ScrollView>

        {/* Hero Card: Medicine */}
        <TouchableOpacity
          style={[styles.metricCard, styles.heroCard, styles.medicineCard]}
          onPress={() => router.push('/pages/medicine')}
          activeOpacity={0.8}
        >
          <View style={styles.heroLayout}>
            <View style={styles.cardHeader}>
              <Ionicons name="medkit" size={24} color="#E91E63" style={styles.mutedIcon} />
              <View>
                <Text style={styles.cardLabel}>Medicine</Text>
                <Text style={styles.heroStatus}>
                  {nextMed ? `Next: ${nextMed.time}` : "All tasks done"}
                </Text>
              </View>
            </View>
            <View style={styles.heroValueContainer}>
              <Text style={[styles.valueNumber, styles.medicineText]}>
                <CountUp value={medicineCount} />
              </Text>
              <Text style={[styles.valueUnit, styles.medicineText]}>reminders</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#E91E63" style={styles.chevron} />
        </TouchableOpacity>

        {/* Vitals Section */}
        <Text style={styles.sectionTitle}>Vitals</Text>
        <View style={styles.metricsGrid}>
          {/* Heart Rate Card */}
          <TouchableOpacity
            style={[styles.metricCard, styles.heartRateCard]}
            onPress={() => router.push('/pages/heart-rate')}
            activeOpacity={0.7}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardHeader}>
                <Ionicons name="heart" size={20} color="#E91E63" style={styles.mutedIcon} />
                <Text style={styles.cardLabel}>Pulse</Text>
              </View>
              <Text style={styles.statusLabel}>{heartRate > 100 ? "High" : heartRate < 60 ? "Low" : "Normal"}</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.heartRateText]}>
                <CountUp value={heartRate} />
              </Text>
              <Text style={[styles.valueUnit, styles.heartRateText]}>bpm</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#E91E63" style={styles.miniChevron} />
          </TouchableOpacity>

          {/* Sleep Card */}
          <TouchableOpacity
            style={[styles.metricCard, styles.sleepCard]}
            onPress={() => router.push('/pages/sleep')}
            activeOpacity={0.7}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardHeader}>
                <Ionicons name="moon" size={20} color="#4CAF50" style={styles.mutedIcon} />
                <Text style={styles.cardLabel}>Sleep</Text>
              </View>
              <Text style={styles.statusLabel}>{sleep >= 7 ? "Solid" : "Poor"}</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.sleepText]}>
                <CountUp value={sleep < 1 ? sleep * 60 : sleep} decimals={sleep < 1 ? 0 : 1} />
              </Text>
              <Text style={[styles.valueUnit, styles.sleepText]}>{sleep < 1 ? "mins" : "hrs"}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#4CAF50" style={styles.miniChevron} />
          </TouchableOpacity>
        </View>

        {/* Habits Section */}
        <Text style={styles.sectionTitle}>Habits</Text>
        <View style={styles.metricsGrid}>
          {/* Walking Card */}
          <TouchableOpacity
            style={[styles.metricCard, styles.walkingCard]}
            onPress={() => router.push('/pages/walking')}
            activeOpacity={0.7}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardHeader}>
                <Ionicons name="walk" size={20} color="#00BCD4" style={styles.mutedIcon} />
                <Text style={styles.cardLabel}>Walking</Text>
              </View>
              <Text style={styles.statusLabel}>{walking >= 5 ? "Goal met" : "Active"}</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.walkingText]}>
                <CountUp value={walking} decimals={1} />
              </Text>
              <Text style={[styles.valueUnit, styles.walkingText]}>km</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#00BCD4" style={styles.miniChevron} />
          </TouchableOpacity>

          {/* Water Card */}
          <TouchableOpacity
            style={[styles.metricCard, styles.waterCard]}
            onPress={() => router.push('/pages/water')}
            activeOpacity={0.7}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardHeader}>
                <Ionicons name="water" size={20} color="#2196F3" style={styles.mutedIcon} />
                <Text style={styles.cardLabel}>Water</Text>
              </View>
              <Text style={styles.statusLabel}>Hydrated</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.waterText]}>
                <CountUp value={water} decimals={2} />
              </Text>
              <Text style={[styles.valueUnit, styles.waterText]}>L</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#2196F3" style={styles.miniChevron} />
          </TouchableOpacity>
        </View>

        {/* Weekly Progress Section */}
        <Text style={styles.sectionTitle}>Performance</Text>
        <TouchableOpacity
          style={styles.weeklyCard}
          activeOpacity={0.8}
        >
          <View style={styles.weeklyHeader}>
            <Ionicons name="bar-chart" size={20} color="#34495E" />
            <Text style={styles.weeklyTitle}>This Week</Text>
          </View>

          <View style={styles.weeklyStatsContent}>
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatBullet}>•</Text>
              <Text style={styles.weeklyStatText}>Walked <Text style={styles.weeklyStatHighlight}>{weeklyWalking.toFixed(1)} km</Text></Text>
            </View>
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatBullet}>•</Text>
              <Text style={styles.weeklyStatText}>Slept avg <Text style={styles.weeklyStatHighlight}>{weeklySleep.toFixed(1)} hrs</Text></Text>
            </View>
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatBullet}>•</Text>
              <Text style={styles.weeklyStatText}>Medications taken <Text style={styles.weeklyStatHighlight}>{weeklyMedStats.totalExpected > 0 ? Math.round((weeklyMedStats.takenCount / weeklyMedStats.totalExpected) * 100) : 0}%</Text></Text>
            </View>
          </View>

          <View style={styles.weeklyFooter}>
            <Text style={styles.weeklyActionText}>View details</Text>
            <Ionicons name="chevron-forward" size={16} color="#34495E" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  header: {
    marginBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileButton: {
    padding: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    marginTop: 5,
  },
  greeting: {
    fontSize: 24,
    color: '#2C3E50',
    marginBottom: 5,
  },
  name: {
    fontSize: 40,
    fontWeight: '700',
    color: '#2C3E50',
  },
  todaySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  todayText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2C3E50',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '47.5%',
    borderRadius: 24,
    padding: 16,
    minHeight: 130,
    justifyContent: 'space-between',
    marginBottom: 15,
    backgroundColor: '#F8F9FA',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  heroCard: {
    width: '100%',
    minHeight: 120,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  heroLayout: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroStatus: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '600',
    marginTop: 2,
  },
  heroValueContainer: {
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#34495E',
    marginTop: 10,
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  glanceStrip: {
    marginBottom: 15,
    marginTop: -5,
  },
  glanceContent: {
    paddingRight: 20,
    gap: 10,
  },
  glanceChip: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECEFF1',
  },
  glanceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#546E7A',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#546E7A',
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#90A4AE',
    textTransform: 'uppercase',
  },
  cardValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 10,
  },
  valueNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: '#263238',
  },
  valueUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#546E7A',
  },
  mutedIcon: {
    opacity: 0.8,
  },
  chevron: {
    marginLeft: 10,
    opacity: 0.3,
  },
  miniChevron: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    opacity: 0.2,
  },
  // Weekly Card Styles
  weeklyCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 24,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#ECEFF1',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  weeklyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  weeklyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34495E',
  },
  weeklyStatsContent: {
    paddingLeft: 5,
    gap: 8,
    marginBottom: 15,
  },
  weeklyStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weeklyStatBullet: {
    fontSize: 18,
    color: '#34495E',
    fontWeight: '700',
  },
  weeklyStatText: {
    fontSize: 14,
    color: '#7F8C8D',
    fontWeight: '500',
  },
  weeklyStatHighlight: {
    color: '#34495E',
    fontWeight: '700',
  },
  weeklyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: '#ECEFF1',
    paddingTop: 12,
  },
  weeklyActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34495E',
  },
  // Specific Card Colors (保持柔和度但加深文字)
  heartRateCard: { backgroundColor: '#FCE4EC' },
  heartRateText: { color: '#880E4F' },
  walkingCard: { backgroundColor: '#E0F7FA' },
  walkingText: { color: '#006064' },
  sleepCard: { backgroundColor: '#E8F5E9' },
  sleepText: { color: '#1B5E20' },
  waterCard: { backgroundColor: '#E3F2FD' },
  waterText: { color: '#0D47A1' },
  medicineCard: { backgroundColor: '#FCE4EC' },
  medicineText: { color: '#880E4F' },
});
