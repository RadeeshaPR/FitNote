import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

export default function UserDetailsScreen() {
  const router = useRouter();
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | null>('male');
  const [name, setName] = useState('');

  const handleContinue = () => {
    // Navigate to the health details screen
    router.push('/pages/health-details');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Give us some basic</Text>
        <Text style={styles.headerText}>information</Text>
      </View>

      {/* Gender Selection */}
      <View style={styles.genderContainer}>
        <TouchableOpacity
          style={[
            styles.genderCard,
            selectedGender === 'male' && styles.genderCardSelected
          ]}
          onPress={() => setSelectedGender('male')}
          activeOpacity={0.7}
        >
          {selectedGender === 'male' && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
          <View style={styles.genderIcon}>
            <Image
              source={require('@/assets/images/male-icon.png')}
              style={styles.genderIconImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.genderLabel}>Male</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.genderCard,
            selectedGender === 'female' && styles.genderCardSelected
          ]}
          onPress={() => setSelectedGender('female')}
          activeOpacity={0.7}
        >
          {selectedGender === 'female' && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
          <View style={styles.genderIcon}>
            <Image
              source={require('@/assets/images/female-icon.png')}
              style={styles.genderIconImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.genderLabel}>Female</Text>
        </TouchableOpacity>
      </View>

      {/* Name Input */}
      <View style={styles.nameSection}>
        <Text style={styles.nameLabel}>Your Name</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="Enter Your Name Here"
          placeholderTextColor="#7F8C8D"
          value={name}
          onChangeText={setName}
        />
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
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 60,
    gap: 20,
  },
  genderCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E1E8ED',
    position: 'relative',
  },
  genderCardSelected: {
    backgroundColor: '#D4E8F5',
    borderColor: '#D4E8F5',
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#34495E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  genderIcon: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  genderIconImage: {
    width: 60,
    height: 60,
  },
  genderLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  nameSection: {
    marginBottom: 40,
  },
  nameLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 15,
    textAlign: 'center',
  },
  nameInput: {
    backgroundColor: '#D4E8F5',
    borderRadius: 15,
    padding: 20,
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'center',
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
