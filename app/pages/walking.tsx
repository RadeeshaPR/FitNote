import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function WalkingScreen() {
  const router = useRouter();
  const [distance, setDistance] = useState(10);
  const [customAmount, setCustomAmount] = useState('');

  const addDistance = (amount: number) => {
    setDistance(distance + amount);
  };

  const handleAdd = () => {
    if (customAmount && !isNaN(Number(customAmount))) {
      setDistance(distance + Number(customAmount));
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
          <Ionicons name="chevron-back" size={28} color="#00BCD4" />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Ionicons name="walk" size={20} color="#00BCD4" />
          <Text style={styles.title}>Walking</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Distance Display */}
        <View style={styles.distanceDisplay}>
          <Text style={styles.distanceNumber}>{distance}</Text>
          <Text style={styles.distanceUnit}>km</Text>
        </View>

        {/* Character Image */}
        <View style={styles.characterContainer}>
          <View style={styles.characterPlaceholder}>
            <Text style={styles.characterEmoji}>🏃‍♀️</Text>
          </View>
        </View>

        {/* Add Distance Section */}
        <View style={styles.addSection}>
          <Text style={styles.addLabel}>Add Distance</Text>
          
          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addDistance(0.5)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>500m</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addDistance(0.75)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>750m</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => addDistance(1)}
            activeOpacity={0.7}
          >
            <Text style={styles.presetButtonText}>1000m</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Enter Amount"
            placeholderTextColor="#00BCD4"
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
    backgroundColor: '#E0F7FA',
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
    color: '#00BCD4',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  distanceDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
  },
  distanceNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#00BCD4',
  },
  distanceUnit: {
    fontSize: 24,
    fontWeight: '500',
    color: '#00BCD4',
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
    color: '#00BCD4',
    marginBottom: 15,
    textAlign: 'center',
  },
  presetButton: {
    backgroundColor: '#B2EBF2',
    borderRadius: 15,
    paddingVertical: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#00BCD4',
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#B2EBF2',
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: '#00BCD4',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#00BCD4',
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
