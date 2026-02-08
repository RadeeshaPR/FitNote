import { useAuth } from "@/context/AuthContext";
import firebaseService from "@/services/firebaseService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface HeartRateAnalysis {
  status: "good" | "bad" | "neutral";
  category: string;
  message: string;
}

export default function HeartRateScreen() {
  const router = useRouter();
  const [heartRate, setHeartRate] = useState(78);
  const [newRate, setNewRate] = useState("");
  const [analysis, setAnalysis] = useState<HeartRateAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load the latest heart rate on mount
  useEffect(() => {
    if (user) loadLatestHeartRate();
  }, [user]);

  const loadLatestHeartRate = async () => {
    if (!user) return;
    try {
      const record = await firebaseService.getLatestHeartRate(user.uid);
      if (record) {
        setHeartRate(record.bpm);
        setAnalysis(record.analysis);
      }
    } catch (error) {
      // No previous records, that's okay
      console.log("No previous heart rate records");
    }
  };

  const handleChange = async () => {
    if (newRate && !isNaN(Number(newRate))) {
      const rate = Number(newRate);

      if (rate < 20 || rate > 250) {
        Alert.alert(
          "Invalid Value",
          "Heart rate must be between 20 and 250 bpm.",
        );
        return;
      }

      setLoading(true);

      try {
        if (!user) throw new Error("User not authenticated");
        // Save heart rate to Firebase
        const record = await firebaseService.saveHeartRate(user.uid, rate);

        setHeartRate(rate);
        setAnalysis(record.analysis);
        setNewRate("");

        // Show analysis result
        const statusEmoji =
          record.analysis.status === "good"
            ? "✅"
            : record.analysis.status === "bad"
              ? "⚠️"
              : "📊";

        Alert.alert(
          `${statusEmoji} ${record.analysis.category}`,
          record.analysis.message,
          [{ text: "OK" }],
        );
      } catch (error: any) {
        Alert.alert(
          "Error",
          error.message ||
          "Failed to save heart rate. Please check your Firebase configuration.",
          [{ text: "OK" }],
        );
      } finally {
        setLoading(false);
      }
    } else {
      Alert.alert("Invalid Input", "Please enter a valid heart rate number.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        style="light"
        backgroundColor="transparent"
        translucent={true}
      />

      <View style={styles.cardContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.push("/(tabs)")}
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

          {/* Input Section */}
          <View style={styles.inputSection}>
            <TextInput
              style={styles.input}
              placeholder="Enter New Rate"
              placeholderTextColor="#E91E63"
              value={newRate}
              onChangeText={setNewRate}
              keyboardType="numeric"
              editable={!loading}
            />

            <TouchableOpacity
              style={[
                styles.changeButton,
                loading && styles.changeButtonDisabled,
              ]}
              onPress={handleChange}
              activeOpacity={0.8}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.changeButtonText}>Change</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.characterContainer}>
        <Image
          source={require("@/assets/images/man.png")}
          style={styles.characterImage}
          resizeMode="contain"
        />
      </View>

      {/* Decorative Circle with Analysis */}
      <View style={styles.decorativeCircle}>
        {analysis && (
          <View style={styles.analysisInCircle}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    analysis.status === "good"
                      ? "#4CAF50"
                      : analysis.status === "bad"
                        ? "#F44336"
                        : "#FF9800",
                },
              ]}
            >
              <Text style={styles.statusText}>
                {analysis.status === "good"
                  ? "✓ "
                  : analysis.status === "bad"
                    ? "⚠ "
                    : "● "}
                {analysis.category}
              </Text>
            </View>
            <Text style={styles.analysisMessage}>{analysis.message}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: "center",
  },
  cardContainer: {
    width: "95%",
    maxWidth: 400,
    flex: 1,
    height: "90%",
    backgroundColor: "#FCE4EC",
    borderRadius: 30,
    position: "relative",
    zIndex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 5,
  },
  backButton: {
    width: 40,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
    marginRight: 40,
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#E91E63",
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 0,
    position: "relative",
  },
  rateDisplay: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: 20,
  },
  rateNumber: {
    fontSize: 80,
    fontWeight: "700",
    color: "#E91E63",
  },
  rateUnit: {
    fontSize: 24,
    fontWeight: "500",
    color: "#E91E63",
    marginLeft: 5,
  },
  analysisContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 10,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  analysisMessage: {
    fontSize: 14,
    color: "#C2185B",
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "500",
  },
  characterContainer: {
    position: "absolute",
    bottom: 250, // Moved up to middle area
    width: "100%",
    height: 400, // Reduced height to fit better
    justifyContent: "center",
    alignItems: "center", // Centered horizontally
    zIndex: 2, // Above the card
    pointerEvents: "none", // Allow clicks through if needed
  },
  characterImage: {
    width: "100%",
    height: "100%",
    opacity: 0.9,
  },
  inputSection: {
    // Removed absolute positioning to put it at the top/flow
    marginTop: 40,
    alignItems: "center",
    width: "100%",
    zIndex: 10,
  },
  input: {
    backgroundColor: "#FADADD",
    borderRadius: 15,
    padding: 18,
    fontSize: 15,
    color: "#E91E63",
    textAlign: "center",
    marginBottom: 15,
    fontWeight: "500",
    width: "80%", // Wider input
  },
  changeButton: {
    backgroundColor: "#E91E63",
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 150,
  },
  changeButtonDisabled: {
    backgroundColor: "#F8BBD0",
  },
  changeButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  decorativeCircle: {
    position: "absolute",
    bottom: 0,
    left: -60,
    right: -60,
    height: 280,
    borderTopLeftRadius: 280,
    borderTopRightRadius: 280,
    backgroundColor: "#F4C8A6",
    zIndex: 2,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  analysisInCircle: {
    alignItems: "center",
    paddingHorizontal: 100,
  },
});
