import { useAuth } from '@/context/AuthContext';
import firebaseService, { Medicine } from '@/services/firebaseService';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function MedicineScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false);

  // New medicine form state
  const [newName, setNewName] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newTimeDate, setNewTimeDate] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [newInterval, setNewInterval] = useState('');
  const [scheduleType, setScheduleType] = useState<'time' | 'interval'>('time');

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const strMinutes = minutes < 10 ? '0' + minutes : minutes;
    const strHours = hours < 10 ? '0' + hours : hours;
    return `${strHours}:${strMinutes} ${ampm}`;
  };

  useEffect(() => {
    // Initial set of formatted time
    if (!newTime) {
      setNewTime(formatTime(newTimeDate));
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadMedicines();
    }
  }, [user]);



  const loadMedicines = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await firebaseService.getMedicines(user.uid);

      // Auto-reset "Taken" status if last action was on a previous day
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let updated = false;
      const processedData = await Promise.all(data.map(async (med) => {
        if (med.status === 'Taken' && med.lastActionTimestamp) {
          const actionDate = med.lastActionTimestamp.toDate();
          if (actionDate < today) {
            await firebaseService.updateMedicineStatus(user.uid, med.id, 'Upcoming');
            updated = true;
            return { ...med, status: 'Upcoming' as const };
          }
        }
        return med;
      }));

      setMedicines(processedData);
    } catch (error) {
      console.error("Failed to load medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = async () => {
    if (!newName.trim()) {
      Alert.alert("Error", "Please enter a medicine name");
      return;
    }

    if (scheduleType === 'time' && !newTime.trim()) {
      Alert.alert("Error", "Please enter a time (e.g. 08:00 AM)");
      return;
    }

    if (scheduleType === 'interval' && !newInterval.trim()) {
      Alert.alert("Error", "Please enter an interval in hours");
      return;
    }

    setLoading(true);
    try {
      const intervalVal = scheduleType === 'interval' ? parseInt(newInterval) : undefined;

      if (scheduleType === 'interval' && (isNaN(intervalVal!) || intervalVal! <= 0)) {
        Alert.alert("Error", "Please enter a valid number for interval");
        setLoading(false);
        return;
      }

      const medicineData: any = {
        name: newName.trim(),
        status: 'Upcoming',
      };

      if (scheduleType === 'time') {
        medicineData.time = newTime.trim();
      } else {
        medicineData.interval = intervalVal;
      }

      console.log("Saving medicine data:", medicineData);
      if (!user) throw new Error("User not authenticated");
      const saved = await firebaseService.saveMedicine(user.uid, medicineData);

      try {
        await scheduleMedicineNotification(saved);
      } catch (notifError: any) {
        console.error("Failed to schedule notification:", notifError);
        Alert.alert("Note", `Medicine saved, but notification failed: ${notifError.message || 'Check settings'}`);
      }

      setMedicines(prev => [...prev, saved]);

      // Immediate feedback notification
      await Notifications.scheduleNotificationAsync({
        identifier: 'med-added-feedback',
        content: {
          title: "Medicine Added! ✅",
          body: `${newName.trim()} has been scheduled successfully.`,
          sound: true,
        },
        trigger: null,
      });

      setShowAddModal(false);
      resetForm();
    } catch (error: any) {
      console.error("Failed to save medicine:", error);
      Alert.alert("Error", `Failed to save medicine: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const onTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setNewTimeDate(selectedDate);
      setNewTime(formatTime(selectedDate));
    }
  };

  const resetForm = () => {
    setNewName('');
    const now = new Date();
    setNewTimeDate(now);
    setNewTime(formatTime(now));
    setNewInterval('');
    setScheduleType('time');
  };

  const scheduleMedicineNotification = async (medicine: Medicine) => {
    let trigger: any = null;

    if (medicine.time) {
      // Parse "HH:MM AM/PM"
      try {
        const timeStr = medicine.time.toUpperCase();
        const matches = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/);

        if (!matches) throw new Error("Invalid time format");

        let hours = parseInt(matches[1]);
        const minutes = parseInt(matches[2]);
        const ampm = matches[3];

        if (ampm === 'PM' && hours < 12) hours += 12;
        if (ampm === 'AM' && hours === 12) hours = 0;

        trigger = {
          type: 'daily',
          hour: hours,
          minute: minutes,
        };
      } catch (e) {
        console.error("Failed to parse time:", medicine.time, e);
        return;
      }
    } else if (medicine.interval && !isNaN(medicine.interval)) {
      trigger = {
        type: 'timeInterval',
        seconds: medicine.interval * 3600,
        repeats: true,
      };
    }

    if (trigger) {
      // 1. Cancel existing notification for this medicine to prevent duplicates
      try {
        await Notifications.cancelScheduledNotificationAsync(medicine.id);
      } catch (e) {
        console.log("No existing notification to cancel for ID:", medicine.id);
      }

      // 2. Schedule with explicit identifier
      await Notifications.scheduleNotificationAsync({
        identifier: medicine.id,
        content: {
          title: "Medicine Reminder 💊",
          body: `Time to take your ${medicine.name}`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
          data: { medicineId: medicine.id },
          // @ts-ignore
          channelId: 'fitnote-alarm-v2',
        },
        trigger,
      });
    }
  };

  const toggleStatus = async (medicine: Medicine) => {
    const newStatus = medicine.status === 'Taken' ? 'Upcoming' : 'Taken';
    try {
      if (!user) throw new Error("User not authenticated");
      await firebaseService.updateMedicineStatus(user.uid, medicine.id, newStatus);
      setMedicines(medicines.map(m => m.id === medicine.id ? { ...m, status: newStatus } : m));
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const deleteMedicine = async (id: string) => {
    try {
      if (!user) throw new Error("User not authenticated");
      await firebaseService.deleteMedicine(user.uid, id);
      setMedicines(medicines.filter(m => m.id !== id));
    } catch (error) {
      console.error("Failed to delete medicine:", error);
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
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={28} color="#E91E63" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Ionicons name="medkit" size={20} color="#E91E63" />
            <Text style={styles.title}>Medicine</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Reminder Count Display */}
          <View style={styles.reminderDisplay}>
            {loading ? (
              <ActivityIndicator size="large" color="#E91E63" />
            ) : (
              <>
                <Text style={styles.reminderNumber}>{medicines.length}</Text>
                <View style={styles.reminderTextStack}>
                  <Text style={styles.reminderUnit}>active</Text>
                  <Text style={styles.reminderUnit}>reminders</Text>
                </View>
              </>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonSection}>
            <TouchableOpacity
              style={styles.actionButton}
              activeOpacity={0.8}
              onPress={() => setShowListModal(true)}
            >
              <Ionicons name="list" size={20} color="#E91E63" style={{ marginRight: 8 }} />
              <Text style={styles.actionButtonText}>View reminders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.addMainButton]}
              activeOpacity={0.8}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add-circle" size={24} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={[styles.actionButtonText, styles.addMainButtonText]}>Add new</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Add Medicine Modal */}
      <Modal visible={showAddModal} transparent animationType="slide" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Medicine</Text>

            <TextInput
              style={styles.input}
              placeholder="Medicine Name (e.g. Paracetamol)"
              value={newName}
              onChangeText={setNewName}
              placeholderTextColor="#95A5A6"
            />

            <View style={styles.scheduleToggle}>
              <TouchableOpacity
                style={[styles.toggleBtn, scheduleType === 'time' && styles.toggleBtnActive]}
                onPress={() => setScheduleType('time')}
              >
                <Text style={[styles.toggleText, scheduleType === 'time' && styles.toggleTextActive]}>Specific Time</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, scheduleType === 'interval' && styles.toggleBtnActive]}
                onPress={() => setScheduleType('interval')}
              >
                <Text style={[styles.toggleText, scheduleType === 'interval' && styles.toggleTextActive]}>Interval</Text>
              </TouchableOpacity>
            </View>

            {scheduleType === 'time' ? (
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={{ color: newTime ? '#2C3E50' : '#95A5A6' }}>
                  {newTime || "Select Time"}
                </Text>
              </TouchableOpacity>
            ) : (
              <TextInput
                style={styles.input}
                placeholder="Every X hours (e.g. 12)"
                value={newInterval}
                onChangeText={setNewInterval}
                keyboardType="numeric"
                placeholderTextColor="#95A5A6"
              />
            )}

            {showTimePicker && (
              <DateTimePicker
                value={newTimeDate}
                mode="time"
                is24Hour={false}
                display="default"
                onChange={onTimeChange}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAddMedicine} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveBtnText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* View Reminders Modal */}
      <Modal visible={showListModal} transparent animationType="fade" onRequestClose={() => setShowListModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.listModalContent]}>
            <View style={styles.listHeader}>
              <Text style={styles.modalTitle}>Reminders</Text>
              <TouchableOpacity onPress={() => setShowListModal(false)}>
                <Ionicons name="close" size={28} color="#E91E63" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
              {medicines.length === 0 ? (
                <Text style={styles.emptyText}>No reminders yet</Text>
              ) : (
                medicines.map((med) => (
                  <View key={med.id} style={styles.medicineItem}>
                    <View style={styles.medInfo}>
                      <Text style={styles.medName}>{med.name}</Text>
                      <Text style={styles.medTime}>
                        {med.time ? med.time : `Every ${med.interval} hrs`}
                      </Text>
                    </View>
                    <View style={styles.medActions}>
                      <TouchableOpacity
                        style={[styles.statusBadge, med.status === 'Taken' ? styles.takenBadge : styles.upcomingBadge]}
                        onPress={() => toggleStatus(med)}
                      >
                        <Text style={[styles.statusText, med.status === 'Taken' ? styles.takenText : styles.upcomingText]}>
                          {med.status}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteMedicine(med.id)}>
                        <Ionicons name="trash-outline" size={20} color="#BDC3C7" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Character Image */}
      <View style={styles.characterContainer} pointerEvents="none">
        <Image
          source={require('@/assets/images/medicine.png')}
          style={styles.characterImage}
          resizeMode="contain"
        />
      </View>

      {/* Decorative Circle */}
      <View style={styles.decorativeCircle} pointerEvents="none" />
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
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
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
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E91E63',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  reminderDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 15,
  },
  reminderNumber: {
    fontSize: 90,
    fontWeight: '800',
    color: '#E91E63',
  },
  reminderTextStack: {
    justifyContent: 'center',
  },
  reminderUnit: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E91E63',
    lineHeight: 22,
    textTransform: 'uppercase',
  },
  buttonSection: {
    width: '100%',
    paddingHorizontal: 10,
    marginTop: 20,
    gap: 15,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(233, 30, 99, 0.1)',
    borderRadius: 20,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(233, 30, 99, 0.2)',
  },
  actionButtonText: {
    color: '#E91E63',
    fontSize: 18,
    fontWeight: '700',
  },
  addMainButton: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  addMainButtonText: {
    color: '#FFFFFF',
  },
  characterContainer: {
    position: 'absolute',
    left: -100,
    bottom: 100,
    width: 350,
    height: 600,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  characterImage: {
    width: '130%',
    height: '100%',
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
    zIndex: -1,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 30,
    maxHeight: '80%',
  },
  listModalContent: {
    height: '70%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#E91E63',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#FCE4EC',
    borderRadius: 15,
    padding: 15,
    fontSize: 16,
    color: '#2C3E50',
    marginBottom: 20,
  },
  scheduleToggle: {
    flexDirection: 'row',
    backgroundColor: '#FCE4EC',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleBtnActive: {
    backgroundColor: '#E91E63',
  },
  toggleText: {
    color: '#E91E63',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#95A5A6',
    fontSize: 16,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#E91E63',
    borderRadius: 15,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // List Styles
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listContainer: {
    flex: 1,
  },
  medicineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#FAD1E0',
  },
  medInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
  },
  medTime: {
    fontSize: 14,
    color: '#95A5A6',
    marginTop: 2,
  },
  medActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  upcomingBadge: {
    backgroundColor: '#E1F5FE',
  },
  takenBadge: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  upcomingText: {
    color: '#0288D1',
  },
  takenText: {
    color: '#388E3C',
  },
  emptyText: {
    textAlign: 'center',
    color: '#95A5A6',
    marginTop: 40,
    fontSize: 16,
  },
});
