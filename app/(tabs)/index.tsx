import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import firebaseService from '@/services/firebaseService';
import walkingService from '@/services/walkingService';

export default function HomeScreen() {
  const router = useRouter();
  const [heartRate, setHeartRate] = useState(78);
  const [walking, setWalking] = useState(10);
  const [sleep, setSleep] = useState(8);
  const [water, setWater] = useState(1.5);
  const [loading, setLoading] = useState(false);

  // Load all health data
  const loadHealthData = async () => {
    try {
      setLoading(true);
      
      // Load heart rate
      const heartRateRecord = await firebaseService.getLatestHeartRate();
      if (heartRateRecord) {
        setHeartRate(heartRateRecord.bpm);
      }

      // Load step-based walking (auto-calculated distance)
      const walkingData = await walkingService.getAllStepWalking('default');
      if (walkingData.data && walkingData.data.length > 0) {
        // Get the latest record
        const latestWalking = walkingData.data[walkingData.data.length - 1];
        setWalking(latestWalking.distance);
      }

      // Load sleep
      const sleepRecord = await firebaseService.getLatestSleep();
      if (sleepRecord) {
        setSleep(sleepRecord.hours);
      }

      // Load water
      const waterRecord = await firebaseService.getLatestWater();
      if (waterRecord) {
        setWater(waterRecord.amount);
      }
    } catch (error) {
      console.log('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadHealthData();
    }, [])
  );

  // Also load on mount
  useEffect(() => {
    loadHealthData();
  }, []);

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
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.name}>Name</Text>
          </View>
        </View>

        {/* Today Section */}
        <View style={styles.todaySection}>
          <Text style={styles.todayText}>Today</Text>
          <TouchableOpacity activeOpacity={0.7} onPress={loadHealthData}>
            <Ionicons name="refresh-outline" size={24} color="#7F8C8D" />
          </TouchableOpacity>
        </View>

        {/* Health Metrics Grid */}
        <View style={styles.metricsGrid}>
          {/* Heart Rate Card */}
          <TouchableOpacity 
            style={[styles.metricCard, styles.heartRateCard]}
            onPress={() => router.push('/pages/heart-rate')}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="heart" size={20} color="#E91E63" />
              <Text style={styles.cardLabel}>Heart Rate</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.heartRateText]}>{heartRate}</Text>
              <Text style={[styles.valueUnit, styles.heartRateText]}>bpm</Text>
            </View>
          </TouchableOpacity>

          {/* Walking Card */}
          <TouchableOpacity 
            style={[styles.metricCard, styles.walkingCard]}
            onPress={() => router.push('/pages/walking')}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="walk" size={20} color="#00BCD4" />
              <Text style={styles.cardLabel}>Walking</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.walkingText]}>{walking}</Text>
              <Text style={[styles.valueUnit, styles.walkingText]}>km</Text>
            </View>
          </TouchableOpacity>

          {/* Sleep Card */}
          <TouchableOpacity 
            style={[styles.metricCard, styles.sleepCard]}
            onPress={() => router.push('/pages/sleep')}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="moon" size={20} color="#4CAF50" />
              <Text style={styles.cardLabel}>Sleep</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.sleepText]}>{sleep}</Text>
              <Text style={[styles.valueUnit, styles.sleepText]}>hrs</Text>
            </View>
          </TouchableOpacity>

          {/* Water Card */}
          <TouchableOpacity 
            style={[styles.metricCard, styles.waterCard]}
            onPress={() => router.push('/pages/water')}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="water" size={20} color="#2196F3" />
              <Text style={styles.cardLabel}>Water</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.waterText]}>{water}</Text>
              <Text style={[styles.valueUnit, styles.waterText]}>liters</Text>
            </View>
          </TouchableOpacity>

          {/* Medicals Card */}
          <TouchableOpacity 
            style={[styles.metricCard, styles.medicalsCard]}
            onPress={() => router.push('/pages/medicals')}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="medkit" size={20} color="#E91E63" />
              <Text style={styles.cardLabel}>Medicals</Text>
            </View>
            <View style={styles.cardValue}>
              <Text style={[styles.valueNumber, styles.medicalsText]}>4</Text>
              <Text style={[styles.valueUnit, styles.medicalsText]}>reminders</Text>
            </View>
          </TouchableOpacity>
        </View>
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
    borderRadius: 20,
    padding: 20,
    minHeight: 140,
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  cardValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  valueNumber: {
    fontSize: 48,
    fontWeight: '700',
  },
  valueUnit: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Heart Rate Card
  heartRateCard: {
    backgroundColor: '#FCE4EC',
  },
  heartRateText: {
    color: '#E91E63',
  },
  // Exercise Card
  exerciseCard: {
    backgroundColor: '#F3E5F5',
  },
  exerciseText: {
    color: '#9C27B0',
  },
  // Walking Card
  walkingCard: {
    backgroundColor: '#E0F7FA',
  },
  walkingText: {
    color: '#00BCD4',
  },
  // Sleep Card
  sleepCard: {
    backgroundColor: '#E8F5E9',
  },
  sleepText: {
    color: '#4CAF50',
  },
  // Water Card
  waterCard: {
    backgroundColor: '#E3F2FD',
  },
  waterText: {
    color: '#2196F3',
  },
  // Medicals Card
  medicalsCard: {
    backgroundColor: '#FCE4EC',
  },
  medicalsText: {
    color: '#E91E63',
  },
});
