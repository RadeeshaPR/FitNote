import { useAuth } from '@/context/AuthContext'; // Import useAuth
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const { user, loading } = useAuth(); // Use auth
  console.log('🟢 app/index: Rendering Welcome Screen. User:', user?.email, 'Loading:', loading);

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace("/(tabs)");
    }
  }, [user, loading]);

  const handleGetStarted = () => {
    router.push("/auth/signup");
  };

  const handleLogin = () => {
    router.push("/auth/login");
  };

  const FeatureIcon = ({ name, label, color }: { name: any, label: string, color: string }) => (
    <View style={styles.iconWrapper}>
      <View style={[styles.iconCircle, { backgroundColor: color }]}>
        <Ionicons name={name} size={30} color="#FFFFFF" />
      </View>
      <Text style={styles.iconLabel}>{label}</Text>
    </View>
  );

  return (
    <LinearGradient
      colors={['#E1F0E5', '#E6E9F0']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.logo}>FitNote</Text>
        <Text style={styles.tagline}>Your health, at a glance</Text>
      </View>

      <View style={styles.gridContainer}>
        <View style={styles.row}>
          <FeatureIcon name="heart" label="Heart Rate" color="#F08A7C" />
          <FeatureIcon name="footsteps" label="Steps" color="#8CC5E1" />
          <FeatureIcon name="water" label="Water Intake" color="#A7E1C5" />
        </View>
        <View style={[styles.row, { marginTop: 30 }]}>
          <FeatureIcon name="moon" label="Sleep" color="#C5B4E1" />
          <FeatureIcon name="medkit" label="Medication" color="#BDE1C5" />
          <FeatureIcon name="notifications" label="Reminders" color="#F0B48C" />
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={handleGetStarted}
          activeOpacity={0.8}
        >
          <Text style={styles.getStartedText}>GET STARTED</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginLink}
          onPress={handleLogin}
          activeOpacity={0.6}
        >
          <Text style={styles.loginLabel}>
            Already have un account? <Text style={styles.loginText}>Log In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 40,
    justifyContent: 'space-between',
    paddingTop: 100,
    paddingBottom: 60,
  },
  header: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 52,
    fontWeight: '900',
    color: '#2C3E50',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 22,
    fontWeight: '500',
    color: '#34495E',
    marginTop: 5,
    opacity: 0.9,
  },
  gridContainer: {
    width: '100%',
    paddingVertical: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  iconWrapper: {
    alignItems: 'center',
    width: width * 0.22,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2C3E50',
    marginTop: 10,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    width: '100%',
  },
  getStartedButton: {
    width: '100%',
    height: 64,
    backgroundColor: '#416080',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 25,
  },
  loginLabel: {
    fontSize: 16,
    color: '#2C3E50',
    opacity: 0.8,
  },
  loginText: {
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
