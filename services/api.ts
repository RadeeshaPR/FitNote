import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
// For Android Emulator, use: http://10.0.2.2:3000/api
// For physical device, use your computer's IP: http://192.168.x.x:3000/api
const API_BASE_URL = 'http://172.17.74.163:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  register: async (userData: {
    name: string;
    email: string;
    password: string;
    gender: 'male' | 'female' | 'other';
    age: number;
    height: number;
    weight: number;
  }) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.success && response.data.data.token) {
      await AsyncStorage.setItem('authToken', response.data.data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.success && response.data.data.token) {
      await AsyncStorage.setItem('authToken', response.data.data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userData');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// User APIs
export const userAPI = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data: {
    name?: string;
    age?: number;
    height?: number;
    weight?: number;
  }) => {
    const response = await api.put('/users/profile', data);
    if (response.data.success) {
      await AsyncStorage.setItem('userData', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/users/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

// Health APIs
export const healthAPI = {
  createOrUpdateRecord: async (data: {
    date?: string;
    heartRate?: { value: number };
    walking?: { distance: number; steps?: number };
    sleep?: { hours: number; quality?: string };
    water?: { amount: number };
    calories?: { consumed?: number; burned?: number };
    notes?: string;
  }) => {
    const response = await api.post('/health/record', data);
    return response.data;
  },

  getTodayRecord: async () => {
    const response = await api.get('/health/record/today');
    return response.data;
  },

  getRecords: async (startDate?: string, endDate?: string) => {
    const params: any = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const response = await api.get('/health/records', { params });
    return response.data;
  },

  getStats: async (period: number = 7) => {
    const response = await api.get('/health/stats', {
      params: { period },
    });
    return response.data;
  },

  deleteRecord: async (recordId: string) => {
    const response = await api.delete(`/health/record/${recordId}`);
    return response.data;
  },
};

// Medical Records APIs
export const medicalAPI = {
  createRecord: async (data: any) => {
    const response = await api.post('/health/medical', data);
    return response.data;
  },

  getRecords: async (type?: string, isActive?: boolean) => {
    const params: any = {};
    if (type) params.type = type;
    if (isActive !== undefined) params.isActive = isActive;
    const response = await api.get('/health/medical', { params });
    return response.data;
  },

  getRecordById: async (recordId: string) => {
    const response = await api.get(`/health/medical/${recordId}`);
    return response.data;
  },

  updateRecord: async (recordId: string, data: any) => {
    const response = await api.put(`/health/medical/${recordId}`, data);
    return response.data;
  },

  deleteRecord: async (recordId: string) => {
    const response = await api.delete(`/health/medical/${recordId}`);
    return response.data;
  },
};

export default api;
