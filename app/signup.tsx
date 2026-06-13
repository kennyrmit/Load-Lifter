// Sign-up screen: collects name/email/password and creates a Supabase auth account.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import { styles } from "./styles/index.styles";

const TERMS_URL = "https://gettermscdn.com/view/Rfbmk/terms-of-service/en-au";
const PRIVACY_URL = "https://gettermscdn.com/view/Rfbmk/privacy/en-au";

// Note: email confirmation is disabled in development, so new accounts can sign in
// immediately. It is re-enabled at client handover (see project handover notes).

export default function SignUp() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSignUp = async () => {
    setError("");

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!agreed) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { first_name: firstName, last_name: lastName } },
      });

      if (error) {
        setError(
          error.message === "User already registered"
            ? "This email is already registered. Try logging in instead."
            : error.message
        );
      } else if (data.user?.identities?.length === 0) {
        setError("This email is already registered. Try logging in instead.");
      } else {
        router.replace("/onboarding/welcome");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FAFAFA" }}>
      <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: 48, left: 16, zIndex: 10 }}>
        <Ionicons name="chevron-back" size={28} color="#5AB9A8" />
      </TouchableOpacity>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: "center", paddingTop: 80, paddingBottom: 16, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cornerlogo}>
          <Image
            source={require("../assets/images/Load Lifter colour_full.png")}
            style={styles.miniLogo}
          />
          <Text style={{ fontSize: 40, fontWeight: "bold", paddingRight: 5 }}> Sign Up</Text>
        </View>

        <View style={styles.spacerSmall} />

        <View style={{ width: 300 }}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>First Name</Text>
            <TextInput
              placeholder="Enter first name"
              placeholderTextColor="#999"
              value={firstName}
              onChangeText={setFirstName}
              style={styles.inputCompact}
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Last Name</Text>
            <TextInput
              placeholder="Enter last name"
              placeholderTextColor="#999"
              value={lastName}
              onChangeText={setLastName}
              style={styles.inputCompact}
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              placeholder="Enter email address"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.inputCompact}
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              placeholder="Enter password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.inputCompact}
            />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Confirm</Text>
            <TextInput
              placeholder="Confirm password"
              placeholderTextColor="#999"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              style={styles.inputCompact}
            />
          </View>

          <TouchableOpacity
            onPress={() => setAgreed(!agreed)}
            style={{ flexDirection: "row", alignItems: "center", marginTop: 16, gap: 8 }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={agreed ? "checkbox" : "square-outline"}
              size={22}
              color="#5AB9A8"
            />
            <Text style={{ fontSize: 13, color: "#444", flexShrink: 1 }}>
              I agree to the{" "}
              <Text
                style={{ color: "#5AB9A8", textDecorationLine: "underline" }}
                onPress={() => Linking.openURL(TERMS_URL)}
              >
                Terms of Service
              </Text>
              {" "}and{" "}
              <Text
                style={{ color: "#5AB9A8", textDecorationLine: "underline" }}
                onPress={() => Linking.openURL(PRIVACY_URL)}
              >
                Privacy Policy
              </Text>
            </Text>
          </TouchableOpacity>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttonWrapper}>
            <TouchableOpacity activeOpacity={0.9} style={styles.primaryButton} onPress={handleSignUp} disabled={loading}>
              <Text style={styles.primaryButtonText}>{loading ? "Signing up..." : "Sign Up"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.spacerLarge2} />
        <Text style={styles.footerText}>T&Cs associated with signing up.</Text>
      </ScrollView>
    </View>
  );
}
