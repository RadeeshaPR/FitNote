import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function HeartRateScreen() {
  const router = useRouter();
  const [heartRate, setHeartRate] = useState(78);
  const [newRate, setNewRate] = useState('');

  const handleChange = () => {
    if (newRate && !isNaN(Number(newRate))) {
      setHeartRate(Number(newRate));
      setNewRate('');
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
        <View style={styles.characterContainer}>
          <Image
            source={require('@/assets/images/heart_rate.png')}
            style={styles.characterImage}
            resizeMode="contain"
          />
        </View>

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

      {/* Decorative Circle */}
      <View style={styles.decorativeCircle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCE4EC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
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
    paddingTop: 10,
    position: 'relative',
  },
  rateDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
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
    marginLeft: 10,
  },
  characterContainer: {
    position: 'absolute',
    left: 0,
    bottom: 180,
    width: 200,
    height: 400,
    justifyContent: 'flex-end',
    zIndex: 1,
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  inputSection: {
    marginTop: 'auto',
    marginBottom: 40,
    alignItems: 'flex-end',
    paddingRight: 20,
  },
  input: {
    backgroundColor: '#FADADD',
    borderRadius: 15,
    padding: 20,
    fontSize: 16,
    color: '#E91E63',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
    width: 250,
  },
  changeButton: {
    backgroundColor: '#E91E63',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 50,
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
