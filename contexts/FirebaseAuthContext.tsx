import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  registerUser, 
  loginUser, 
  logoutUser, 
  onAuthChange,
  getUserProfile 
} from '../services/firebaseService';

interface UserData {
  uid: string;
  name: string;
  email: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  height: number;
  weight: number;
}

interface FirebaseAuthContextType {
  user: User | null;
  userData: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, userData: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextType | undefined>(undefined);

export const FirebaseAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Load user data from Firestore
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile.success) {
            setUserData({
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              ...profile.data
            } as UserData);
          }
        } catch (error) {
          console.error('Error loading user data:', error);
        }
      } else {
        setUserData(null);
      }
      
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await loginUser(email, password);
      if (!result.success) {
        throw new Error('Login failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const register = async (
    email: string, 
    password: string, 
    userInfo: {
      name: string;
      gender: 'male' | 'female' | 'other';
      age: number;
      height: number;
      weight: number;
    }
  ) => {
    try {
      const result = await registerUser(email, password, userInfo);
      if (!result.success) {
        throw new Error('Registration failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setUserData(null);
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  };

  const refreshUserData = async () => {
    if (user) {
      try {
        const profile = await getUserProfile(user.uid);
        if (profile.success) {
          setUserData({
            uid: user.uid,
            email: user.email || '',
            ...profile.data
          } as UserData);
        }
      } catch (error) {
        console.error('Error refreshing user data:', error);
      }
    }
  };

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        userData,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUserData,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
};

export const useFirebaseAuth = () => {
  const context = useContext(FirebaseAuthContext);
  if (context === undefined) {
    throw new Error('useFirebaseAuth must be used within a FirebaseAuthProvider');
  }
  return context;
};
