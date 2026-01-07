import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext';

export default function CompleteRegistrationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { register } = useFirebaseAuth();
  
  const [age, setAge] = useState(25);
  const [height, setHeight] = useState(180);
  const [weight, setWeight] = useState(80);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    try {
      setIsLoading(true);
      
      // Get data from previous screens
      const name = params.name as string;
      const gender = params.gender as 'male' | 'female';
      const email = params.email as string;
      const password = params.password as string;

      if (!name || !gender || !email || !password) {
        Alert.alert('Error', 'Missing required information');
        return;
      }

      await register(email, password, {
        name,
        gender,
        age,
        height,
        weight
      });

      // Navigate to main app
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Almost there!</Text>
        <Text style={styles.subHeaderText}>Tell us about your health</Text>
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
              disabled={isLoading}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setAge(age + 1)}
              activeOpacity={0.7}
              disabled={isLoading}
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
              disabled={isLoading}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setHeight(height + 1)}
              activeOpacity={0.7}
              disabled={isLoading}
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
              disabled={isLoading}
            >
              <Text style={styles.controlButtonText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setWeight(weight + 1)}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              <Text style={styles.controlButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Complete Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.completeButton, isLoading && styles.disabledButton]}
          onPress={handleRegister}
          activeOpacity={0.8}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Complete Registration</Text>
          )}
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
  },
  headerText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  subHeaderText: {
    fontSize: 18,
    color: '#7F8C8D',
  },
  inputSection: {
    marginBottom: 25,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 12,
  },
  inputContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3498DB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3498DB',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controlButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  completeButton: {
    backgroundColor: '#27AE60',
    borderRadius: 30,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#27AE60',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
