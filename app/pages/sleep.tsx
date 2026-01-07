import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createHealthRecord } from '@/services/firebaseService';

export default function SleepScreen() {
  const router = useRouter();
  const [sleepHours, setSleepHours] = useState(8);
  const [customTime, setCustomTime] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const addTime = async (minutes: number) => {
    const newSleepHours = Number((sleepHours + minutes / 60).toFixed(2));
    setSleepHours(newSleepHours);
    
    // Save to Firebase
    try {
      setIsSaving(true);
      await createHealthRecord({
        sleep: { value: newSleepHours, unit: 'hours' }
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save sleep data');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async () => {
    if (customTime && !isNaN(Number(customTime))) {
      const newSleepHours = Number((sleepHours + Number(customTime) / 60).toFixed(2));
      setSleepHours(newSleepHours);
      setCustomTime('');
      
      // Save to Firebase
      try {
        setIsSaving(true);
        await createHealthRecord({
          sleep: { value: newSleepHours, unit: 'hours' }
        });
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to save sleep data');
      } finally {
        setIsSaving(false);
      }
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
            onPress={() => router.back()}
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
            <Text style={styles.sleepNumber}>{sleepHours}</Text>
            <Text style={styles.sleepUnit}>hrs</Text>
          </View>

          {/* Add Time Section */}
          <View style={styles.addSection}>
            <Text style={styles.addLabel}>Add Time</Text>
            
            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addTime(10)}
              activeOpacity={0.7}
            >
              <Text style={styles.presetButtonText}>10 min</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addTime(15)}
              activeOpacity={0.7}
            >
              <Text style={styles.presetButtonText}>15 min</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addTime(30)}
              activeOpacity={0.7}
            >
              <Text style={styles.presetButtonText}>30 min</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Enter Amount"
              placeholderTextColor="#4CAF50"
              value={customTime}
              onChangeText={setCustomTime}
              keyboardType="numeric"
            />
            
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAdd}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Character Image - Outside cardContainer */}
      <View style={styles.characterContainer}>
        <Image
          source={require('@/assets/images/sleeping.png')}
          style={styles.characterImage}
          resizeMode="contain"
        />
      </View>

      {/* Decorative Circle - Outside cardContainer */}
      <View style={styles.decorativeCircle} />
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
    backgroundColor: '#E8F5E9',
    borderRadius: 30,
    position: 'relative',
    zIndex: 1,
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
    marginRight: 40,
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 0,
    position: 'relative',
  },
  sleepDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 50,
  },
  sleepNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#4CAF50',
  },
  sleepUnit: {
    fontSize: 24,
    fontWeight: '500',
    color: '#4CAF50',
    marginLeft: 5,
  },
  characterContainer: {
    position: 'absolute',
    left: -135,
    bottom: 70,
    width: 250,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  characterImage: {
    width: '180%',
    height: '80%',
  },
  addSection: {
    position: 'absolute',
    right: 10,
    bottom: 220,
    alignItems: 'center',
    zIndex: 2,
    width: 200,
  },
  addLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: 15,
    textAlign: 'center',
  },
  presetButton: {
    backgroundColor: '#C8E6C9',
    borderRadius: 15,
    paddingVertical: 12,
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#4CAF50',
    fontSize: 15,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#C8E6C9',
    borderRadius: 15,
    padding: 14,
    fontSize: 15,
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
    width: '100%',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  decorativeCircle: {
    position: 'absolute',
    bottom: -30,
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: '#FFE0B2',
    zIndex: 2,
  },
});
