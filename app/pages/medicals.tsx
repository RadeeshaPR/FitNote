import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function MedicalsScreen() {
  const router = useRouter();
  const reminderCount = 4;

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
            <Ionicons name="chevron-back" size={28} color="#E91E63" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="medkit" size={20} color="#E91E63" />
            <Text style={styles.title}>Medical</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Reminder Count Display */}
          <View style={styles.reminderDisplay}>
            <Text style={styles.reminderNumber}>{reminderCount}</Text>
            <Text style={styles.reminderUnit}>reminders</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonSection}>
            <TouchableOpacity
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <Text style={styles.actionButtonText}>View reminders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <Text style={styles.actionButtonText}>Add new</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Character Image - Outside cardContainer */}
      <View style={styles.characterContainer}>
        <Image
          source={require('@/assets/images/medical.png')}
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
  reminderDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 50,
  },
  reminderNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#E91E63',
  },
  reminderUnit: {
    fontSize: 24,
    fontWeight: '500',
    color: '#E91E63',
    marginLeft: 5,
  },
  characterContainer: {
    position: 'absolute',
    left: -100,
    bottom: 100,
    width: 350,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  characterImage: {
    width: '130%',
    height: '100%',
  },
  buttonSection: {
    position: 'absolute',
    right: 5,
    bottom: 240,
    alignItems: 'center',
    zIndex: 2,
    width: 200,
    gap: 15,
  },
  actionButton: {
    backgroundColor: '#E91E63',
    borderRadius: 25,
    paddingVertical: 16,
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
  actionButtonText: {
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
