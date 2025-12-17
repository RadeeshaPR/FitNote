import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function MedicalsScreen() {
  const router = useRouter();
  const reminderCount = 4;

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
          <Ionicons name="medkit" size={20} color="#E91E63" />
          <Text style={styles.title}>Medical</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Reminder Count Display */}
        <View style={styles.reminderDisplay}>
          <Text style={styles.reminderNumber}>{reminderCount}</Text>
          <Text style={styles.reminderUnit}>reminders</Text>
        </View>

        {/* Character Image */}
        <View style={styles.characterContainer}>
          <View style={styles.characterPlaceholder}>
            <Text style={styles.characterEmoji}>👨‍⚕️</Text>
          </View>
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
    color: '#E91E63',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  reminderDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 30,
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
    marginLeft: 10,
  },
  characterContainer: {
    alignItems: 'flex-start',
    marginBottom: 40,
    paddingLeft: 20,
  },
  characterPlaceholder: {
    width: 180,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterEmoji: {
    fontSize: 160,
  },
  buttonSection: {
    marginTop: 'auto',
    marginBottom: 40,
    gap: 15,
  },
  actionButton: {
    backgroundColor: '#E91E63',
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
  actionButtonText: {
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
