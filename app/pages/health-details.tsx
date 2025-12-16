import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

export default function HealthDetailsScreen() {
  const router = useRouter();
  const [age, setAge] = useState(25);
  const [height, setHeight] = useState(180);
  const [weight, setWeight] = useState(80);

  const handleContinue = () => {
    // Navigate to the main app
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Give us some basic</Text>
        <Text style={styles.headerText}>information</Text>
      </View>

      {/* Age Input */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Your Age</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputValue}>{age} years</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setAge(Math.max(1, age - 1))}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setAge(age + 1)}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Height Input */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Height</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputValue}>{height}cm</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setHeight(Math.max(1, height - 1))}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setHeight(height + 1)}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Weight Input */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Weight</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputValue}>{weight}kg</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setWeight(Math.max(1, weight - 1))}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setWeight(weight + 1)}
              activeOpacity={0.7}
            >
              <Text style={styles.controlButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Navigation Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.arrowButton}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.arrowText}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 40,
    marginTop: 20,
  },
  headerText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2C3E50',
    lineHeight: 40,
  },
  inputSection: {
    marginBottom: 30,
  },
  inputLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 15,
    textAlign: 'center',
  },
  inputContainer: {
    backgroundColor: '#D4E8F5',
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C3E50',
    flex: 1,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 15,
  },
  controlButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#2C3E50',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: 20,
    paddingBottom: 20,
  },
  arrowButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#34495E',
    justifyContent: 'center',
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
  arrowText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
});
