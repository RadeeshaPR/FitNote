import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createHealthRecord } from '@/services/firebaseService';

export default function WalkingScreen() {
  const router = useRouter();
  const [distance, setDistance] = useState(10);
  const [customAmount, setCustomAmount] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const addDistance = async (amount: number) => {
    const newDistance = distance + amount;
    setDistance(newDistance);
    
    // Save to Firebase
    try {
      setIsSaving(true);
      await createHealthRecord({
        walking: { value: newDistance, unit: 'km' }
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save walking data');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async () => {
    if (customAmount && !isNaN(Number(customAmount))) {
      const newDistance = distance + Number(customAmount);
      setDistance(newDistance);
      setCustomAmount('');
      
      // Save to Firebase
      try {
        setIsSaving(true);
        await createHealthRecord({
          walking: { value: newDistance, unit: 'km' }
        });
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to save walking data');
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
            <Ionicons name="chevron-back" size={28} color="#00BCD4" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="walk" size={20} color="#00BCD4" />
            <Text style={styles.title}>Walking</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Distance Display */}
          <View style={styles.distanceDisplay}>
            <Text style={styles.distanceNumber}>{distance}</Text>
            <Text style={styles.distanceUnit}>km</Text>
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
      </View>

      {/* Character Image - Outside cardContainer */}
      <View style={styles.characterContainer}>
        <Image
          source={require('@/assets/images/walking.png')}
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
    backgroundColor: '#E0F7FA',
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
    color: '#00BCD4',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 0,
    position: 'relative',
  },
  distanceDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 50,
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
    marginLeft: 5,
  },
  characterContainer: {
    position: 'absolute',
    left: -110,
    bottom:90,
    width: 350,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  characterImage: {
    width: '110%',
    height: '100%',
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
    color: '#00BCD4',
    marginBottom: 15,
    textAlign: 'center',
  },
  presetButton: {
    backgroundColor: '#B2EBF2',
    borderRadius: 15,
    paddingVertical: 12,
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#00BCD4',
    fontSize: 15,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#B2EBF2',
    borderRadius: 15,
    padding: 14,
    fontSize: 15,
    color: '#00BCD4',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
    width: '100%',
  },
  addButton: {
    backgroundColor: '#00BCD4',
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
    backgroundColor: '#F4C8A6',
    zIndex: 2,
  },
});
