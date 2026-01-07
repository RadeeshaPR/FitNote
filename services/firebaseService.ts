import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// ============ AUTHENTICATION ============

export const registerUser = async (
  email: string,
  password: string,
  userData: {
    name: string;
    gender: 'male' | 'female' | 'other';
    age: number;
    height: number;
    weight: number;
  }
) => {
  try {
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      name: userData.name,
      email: email,
      gender: userData.gender,
      age: userData.age,
      height: userData.height,
      weight: userData.weight,
      createdAt: Timestamp.now(),
    });

    return { success: true, user };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const loginUser = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const onAuthChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// ============ USER PROFILE ============

export const getUserProfile = async (userId: string) => {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      throw new Error('User not found');
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const updateUserProfile = async (
  userId: string,
  data: Partial<{
    name: string;
    age: number;
    height: number;
    weight: number;
  }>
) => {
  try {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, data);
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// ============ HEALTH RECORDS ============

export const createHealthRecord = async (
  userId: string,
  data: {
    date?: Date;
    heartRate?: { value: number };
    walking?: { distance: number; steps?: number };
    sleep?: { hours: number; quality?: string };
    water?: { amount: number };
    calories?: { consumed?: number; burned?: number };
    notes?: string;
  }
) => {
  try {
    const recordDate = data.date || new Date();
    recordDate.setHours(0, 0, 0, 0);

    // Check if record exists for today
    const q = query(
      collection(db, 'healthRecords'),
      where('userId', '==', userId),
      where('date', '==', Timestamp.fromDate(recordDate))
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      // Update existing record
      const docRef = querySnapshot.docs[0].ref;
      await updateDoc(docRef, {
        ...data,
        date: Timestamp.fromDate(recordDate),
        updatedAt: Timestamp.now()
      });
      return { success: true, id: querySnapshot.docs[0].id };
    } else {
      // Create new record
      const docRef = await addDoc(collection(db, 'healthRecords'), {
        userId,
        ...data,
        date: Timestamp.fromDate(recordDate),
        createdAt: Timestamp.now()
      });
      return { success: true, id: docRef.id };
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const getTodayHealthRecord = async (userId: string) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const q = query(
      collection(db, 'healthRecords'),
      where('userId', '==', userId),
      where('date', '==', Timestamp.fromDate(today))
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      return { 
        success: true, 
        data: { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() }
      };
    } else {
      return { success: false, message: 'No record for today' };
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const getHealthRecords = async (
  userId: string,
  startDate?: Date,
  endDate?: Date
) => {
  try {
    let q = query(
      collection(db, 'healthRecords'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const records = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: records };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const getHealthStats = async (userId: string, days: number = 7) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'healthRecords'),
      where('userId', '==', userId),
      where('date', '>=', Timestamp.fromDate(startDate)),
      orderBy('date', 'asc')
    );

    const querySnapshot = await getDocs(q);
    const records = querySnapshot.docs.map(doc => doc.data());

    // Calculate averages
    let totals = {
      heartRate: 0,
      walking: 0,
      sleep: 0,
      water: 0,
      count: {
        heartRate: 0,
        walking: 0,
        sleep: 0,
        water: 0
      }
    };

    records.forEach((record: any) => {
      if (record.heartRate?.value) {
        totals.heartRate += record.heartRate.value;
        totals.count.heartRate++;
      }
      if (record.walking?.distance) {
        totals.walking += record.walking.distance;
        totals.count.walking++;
      }
      if (record.sleep?.hours) {
        totals.sleep += record.sleep.hours;
        totals.count.sleep++;
      }
      if (record.water?.amount) {
        totals.water += record.water.amount;
        totals.count.water++;
      }
    });

    return {
      success: true,
      data: {
        period: `${days} days`,
        totalRecords: records.length,
        averages: {
          heartRate: totals.count.heartRate > 0 ? (totals.heartRate / totals.count.heartRate).toFixed(2) : 0,
          walking: totals.count.walking > 0 ? (totals.walking / totals.count.walking).toFixed(2) : 0,
          sleep: totals.count.sleep > 0 ? (totals.sleep / totals.count.sleep).toFixed(2) : 0,
          water: totals.count.water > 0 ? (totals.water / totals.count.water).toFixed(2) : 0,
        },
        totals: {
          walking: totals.walking.toFixed(2),
          sleep: totals.sleep.toFixed(2),
          water: totals.water.toFixed(2),
        }
      }
    };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const deleteHealthRecord = async (recordId: string) => {
  try {
    await deleteDoc(doc(db, 'healthRecords', recordId));
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// ============ MEDICAL RECORDS ============

export const createMedicalRecord = async (
  userId: string,
  data: {
    type: string;
    title: string;
    description?: string;
    date?: Date;
    doctor?: any;
    medication?: any;
    isActive?: boolean;
  }
) => {
  try {
    const docRef = await addDoc(collection(db, 'medicalRecords'), {
      userId,
      ...data,
      date: data.date ? Timestamp.fromDate(data.date) : Timestamp.now(),
      createdAt: Timestamp.now()
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const getMedicalRecords = async (
  userId: string,
  type?: string,
  isActive?: boolean
) => {
  try {
    let q = query(
      collection(db, 'medicalRecords'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    let records = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter by type and isActive if provided
    if (type) {
      records = records.filter((r: any) => r.type === type);
    }
    if (isActive !== undefined) {
      records = records.filter((r: any) => r.isActive === isActive);
    }

    return { success: true, data: records };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const updateMedicalRecord = async (recordId: string, data: any) => {
  try {
    const docRef = doc(db, 'medicalRecords', recordId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const deleteMedicalRecord = async (recordId: string) => {
  try {
    await deleteDoc(doc(db, 'medicalRecords', recordId));
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
};
