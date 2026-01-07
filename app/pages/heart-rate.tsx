import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { healthAPI } from '@/services/api';

export default function HeartRateScreen() {
  const router = useRouter();
  const [heartRate, setHeartRate] = useState(78);
  const [newRate, setNewRate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async () => {
    if (newRate && !isNaN(Number(newRate))) {
      const rate = Number(newRate);
      setHeartRate(rate);
      setNewRate('');
      
      // Save to API
      try {
        setIsSaving(true);
        await healthAPI.createOrUpdateRecord({
          heartRate: { value: rate }
        });
        Alert.alert('Success', 'Heart rate updated!');
      } catch (error: any) {
        Alert.alert('Error', error.response?.data?.message || 'Failed to save heart rate');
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
            <Ionicons name="chevron-back" size={28} color="#E91E63" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="heart" size={20} color="#E91E63" />
            <Text style={styles.title}>Heart Rate</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Heart Rate Display */}
          <View style={styles.rateDisplay}>
            <Text style={styles.rateNumber}>{heartRate}</Text>
            <Text style={styles.rateUnit}>bpm</Text>
          </View>

          {/* Character Image */}
          

          {/* Input Section */}
          <View style={styles.inputSection}>
            <TextInput
              style={styles.input}
              placeholder="Enter New Rate"
              placeholderTextColor="#E91E63"
              value={newRate}
              onChangeText={setNewRate}
              keyboardType="numeric"
            />
            
            <TouchableOpacity
              style={styles.changeButton}
              onPress={handleChange}
              activeOpacity={0.8}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={styles.characterContainer}>
            <Image
              source={require('@/assets/images/man.png')}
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
    

    backgroundColor: '#FCE4EC',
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
    color: '#E91E63',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 0,
    position: 'relative',
  },
  rateDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 50,
  },
  rateNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#E91E63',
  },
  rateUnit: {
    fontSize: 24,
    fontWeight: '500',
    color: '#E91E63',
    marginLeft: 5,
  },
  characterContainer: {
    position: 'absolute',
    left: -55,
    bottom: 70,
    width: 300,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  inputSection: {
    position: 'absolute',
    right: 10,
    bottom: 320,
    alignItems: 'center',
    zIndex: 2,
  },
  input: {
    backgroundColor: '#FADADD',
    borderRadius: 15,
    padding: 18,
    fontSize: 15,
    color: '#E91E63',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
    width: 200,
  },
  changeButton: {
    backgroundColor: '#E91E63',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 40,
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
  changeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  decorativeCircle: {
    position: 'absolute',
    bottom: 0,
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: '#F4C8A6',
    zIndex: 2,
  },
});
