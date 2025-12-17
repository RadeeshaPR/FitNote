import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function WaterScreen() {
  const router = useRouter();
  const [waterAmount, setWaterAmount] = useState(1.5);
  const [customAmount, setCustomAmount] = useState('');

  const addWater = (ml: number) => {
    setWaterAmount(Number((waterAmount + ml / 1000).toFixed(2)));
  };

  const handleAdd = () => {
    if (customAmount && !isNaN(Number(customAmount))) {
      setWaterAmount(Number((waterAmount + Number(customAmount) / 1000).toFixed(2)));
      setCustomAmount('');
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
          <Ionicons name="chevron-back" size={28} color="#2196F3" />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Ionicons name="water" size={20} color="#2196F3" />
          <Text style={styles.title}>Water</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Water Display */}
        <View style={styles.waterDisplay}>
          <Text style={styles.waterNumber}>{waterAmount}</Text>
          <Text style={styles.waterUnit}>liters</Text>
        </View>

        {/* Character Image */}
        <View style={styles.characterContainer}>
          <View style={styles.characterPlaceholder}>
            <Text style={styles.characterEmoji}>🥤</Text>
          </View>
        </View>

        {/* Add Water Section */}
        <View style={styles.addSection}>
          <Text style={styles.addLabel}>Add Water</Text>
          
          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addWater(50)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>50 ml</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addWater(100)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>100 ml</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addWater(250)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>250 ml</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Enter Amount"
            placeholderTextColor="#2196F3"
            value={customAmount}
            onChangeText={setCustomAmount}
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
    backgroundColor: '#E3F2FD',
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
    color: '#2196F3',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  waterDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
  },
  waterNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#2196F3',
  },
  waterUnit: {
    fontSize: 24,
    fontWeight: '500',
    color: '#2196F3',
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
    color: '#2196F3',
    marginBottom: 15,
    textAlign: 'center',
  },
  presetButton: {
    backgroundColor: '#BBDEFB',
    borderRadius: 15,
    paddingVertical: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#BBDEFB',
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: '#2196F3',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#2196F3',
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
