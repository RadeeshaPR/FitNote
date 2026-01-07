import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createHealthRecord } from '@/services/firebaseService';

export default function WaterScreen() {
  const router = useRouter();
  const [waterAmount, setWaterAmount] = useState(1.5);
  const [customAmount, setCustomAmount] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const addWater = async (ml: number) => {
    const newWaterAmount = Number((waterAmount + ml / 1000).toFixed(2));
    setWaterAmount(newWaterAmount);
    
    // Save to Firebase
    try {
      setIsSaving(true);
      await createHealthRecord({
        water: { value: newWaterAmount, unit: 'liters' }
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save water data');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async () => {
    if (customAmount && !isNaN(Number(customAmount))) {
      const newWaterAmount = Number((waterAmount + Number(customAmount) / 1000).toFixed(2));
      setWaterAmount(newWaterAmount);
      setCustomAmount('');
      
      // Save to Firebase
      try {
        setIsSaving(true);
        await createHealthRecord({
          water: { value: newWaterAmount, unit: 'liters' }
        });
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to save water data');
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
            <Ionicons name="chevron-back" size={28} color="#2196F3" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="water" size={20} color="#2196F3" />
            <Text style={styles.title}>Water</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Water Display */}
          <View style={styles.waterDisplay}>
            <Text style={styles.waterNumber}>{waterAmount}</Text>
            <Text style={styles.waterUnit}>liters</Text>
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
      </View>

      {/* Character Image - Outside cardContainer */}
      <View style={styles.characterContainer}>
        <Image
          source={require('@/assets/images/water.png')}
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
    backgroundColor: '#E3F2FD',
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
    color: '#2196F3',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 0,
    position: 'relative',
  },
  waterDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 50,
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
    marginLeft: 5,
  },
  characterContainer: {
    position: 'absolute',
    left: -20,
    bottom: 30,
    width: 200,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  addSection: {
    position: 'absolute',
    right: 10,
    bottom: 210,
    alignItems: 'center',
    zIndex: 2,
    width: 200,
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
    paddingVertical: 12,
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  presetButtonText: {
    color: '#2196F3',
    fontSize: 15,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#BBDEFB',
    borderRadius: 15,
    padding: 14,
    fontSize: 15,
    color: '#2196F3',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
    width: '100%',
  },
  addButton: {
    backgroundColor: '#2196F3',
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
    bottom: -33,
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: '#FFE0B2',
    zIndex: 2,
  },
});
