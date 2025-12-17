import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function SleepScreen() {
  const router = useRouter();
  const [sleepHours, setSleepHours] = useState(8);
  const [customTime, setCustomTime] = useState('');

  const addTime = (minutes: number) => {
    setSleepHours(Number((sleepHours + minutes / 60).toFixed(2)));
  };

  const handleAdd = () => {
    if (customTime && !isNaN(Number(customTime))) {
      setSleepHours(Number((sleepHours + Number(customTime) / 60).toFixed(2)));
      setCustomTime('');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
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
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Sleep Display */}
        <View style={styles.sleepDisplay}>
          <Text style={styles.sleepNumber}>{sleepHours}</Text>
          <Text style={styles.sleepUnit}>hrs</Text>
        </View>

        {/* Character Image */}
        <View style={styles.characterContainer}>
          <View style={styles.characterPlaceholder}>
            <Text style={styles.characterEmoji}>🧘</Text>
          </View>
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

      {/* Decorative Circle */}
      <View style={styles.decorativeCircle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F5E9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 15,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  sleepDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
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
    marginLeft: 10,
  },
  characterContainer: {
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingLeft: 20,
  },
  characterPlaceholder: {
    width: 150,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterEmoji: {
    fontSize: 140,
  },
  addSection: {
    marginTop: 'auto',
    marginBottom: 40,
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
    paddingVertical: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#C8E6C9',
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 16,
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
    bottom: -100,
    left: -50,
    right: -50,
    height: 300,
    borderTopLeftRadius: 300,
    borderTopRightRadius: 300,
    backgroundColor: '#FADADD',
    zIndex: -1,
  },
});
