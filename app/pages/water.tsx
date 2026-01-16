import waterService from '@/services/waterService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function WaterScreen() {
  const router = useRouter();
  const [waterAmount, setWaterAmount] = useState(0);
  const [customAmount, setCustomAmount] = useState('');
  const [inputUnit, setInputUnit] = useState<'ml' | 'l'>('ml');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTodayWater();
  }, []);

  const loadTodayWater = async () => {
    try {
      setLoading(true);
      const response = await waterService.getTodayWater();
      setWaterAmount(Number(response.totals.totalLiters.toFixed(2)));
    } catch (error) {
      // No previous records or server unavailable; start from zero
      console.log('Water load skipped:', error);
      setWaterAmount(0);
    } finally {
      setLoading(false);
    }
  };

  const persistWater = async (ml: number) => {
    if (saving) return;

    try {
      setSaving(true);
      console.log('persistWater: Calling saveWater with ml:', ml);
      const response = await waterService.saveWater(ml);
      console.log('persistWater: Response received:', response);
      setWaterAmount(Number(response.totals.totalLiters.toFixed(2)));
      console.log('persistWater: Updated waterAmount to:', response.totals.totalLiters);
    } catch (error: any) {
      console.error('persistWater: Error occurred:', error);
      Alert.alert('Error', error.message || 'Unable to save water intake.');
    } finally {
      setSaving(false);
    }
  };

  const addWater = (ml: number) => {
    console.log('addWater called with ml:', ml);
    persistWater(ml);
  };

  const handleAdd = () => {
    if (saving) return;

    const normalized = customAmount.replace(',', '.').trim();

    if (!normalized) {
      Alert.alert('Invalid input', 'Please enter a numeric amount in milliliters.');
      return;
    }

    const parsed = parseFloat(normalized);

    if (!Number.isFinite(parsed)) {
      Alert.alert('Invalid input', 'Please enter a numeric amount in milliliters.');
      return;
    }

    const amountMl = inputUnit === 'l' ? Math.round(parsed * 1000) : Math.round(parsed);

    if (amountMl <= 0 || amountMl > 5000) {
      Alert.alert('Out of range', 'Amount must be between 1 and 5000 ml.');
      return;
    }

    persistWater(amountMl);
    setCustomAmount('');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.cardContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.push('/(tabs)')}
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
            <Text style={styles.waterNumber}>{loading ? '--' : waterAmount}</Text>
            <Text style={styles.waterUnit}>liters</Text>
          </View>

          {/* Add Water Section */}
          <View style={styles.addSection}>
            <Text style={styles.addLabel}>Add Water</Text>
            
            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addWater(50)}
              activeOpacity={0.7}
              disabled={saving}
            >
              <Text style={styles.presetButtonText}>50 ml</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addWater(100)}
              activeOpacity={0.7}
              disabled={saving}
            >
              <Text style={styles.presetButtonText}>100 ml</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => addWater(250)}
              activeOpacity={0.7}
              disabled={saving}
            >
              <Text style={styles.presetButtonText}>250 ml</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder={`Enter Amount (${inputUnit === 'l' ? 'liters' : 'ml'})`}
              placeholderTextColor="#2196F3"
              value={customAmount}
              onChangeText={setCustomAmount}
              keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
              inputMode="decimal"
              editable={!saving}
            />

            <View style={styles.unitRow}>
              <TouchableOpacity
                style={[styles.unitButton, inputUnit === 'ml' && styles.unitButtonActive]}
                onPress={() => setInputUnit('ml')}
                disabled={saving}
              >
                <Text style={[styles.unitText, inputUnit === 'ml' && styles.unitTextActive]}>ml</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.unitButton, inputUnit === 'l' && styles.unitButtonActive]}
                onPress={() => setInputUnit('l')}
                disabled={saving}
              >
                <Text style={[styles.unitText, inputUnit === 'l' && styles.unitTextActive]}>liters</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAdd}
              activeOpacity={0.8}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.addButtonText}>Add</Text>
              )}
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
  unitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  unitButton: {
    flex: 1,
    backgroundColor: '#BBDEFB',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  unitButtonActive: {
    backgroundColor: '#2196F3',
  },
  unitText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  unitTextActive: {
    color: '#FFFFFF',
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
