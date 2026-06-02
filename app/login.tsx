import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import { styles } from "./styles/index.styles";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    const { data: signInData, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      const userId = signInData.user?.id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_complete')
        .eq('id', userId)
        .single();

      if (profile?.onboarding_complete) {
        router.replace("/dashboard/dashboard");
      } else {
        router.replace("/onboarding/welcome");
      }
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: 48, left: 16, zIndex: 10 }}>
        <Ionicons name="chevron-back" size={28} color="#5AB9A8" />
      </TouchableOpacity>
      <View style={styles.cornerlogo}>
        <Image
          source={require("../assets/images/Load Lifter colour_full.png")}
          style={styles.miniLogo}
        />
        <Text style={{ fontSize: 40, fontWeight: "bold", paddingRight: 5 }}> Log In</Text>
      </View>

      <View style={styles.spacerSmall} />

      <View style={styles.center}>
        <View>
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

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttonWrapper}>
            <TouchableOpacity activeOpacity={0.9} style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
              <Text style={styles.primaryButtonText}>{loading ? "Logging in..." : "Log In"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Forgot your username or password?</Text>
          <Text>Tap here to reset.</Text>
        </View>
      </View>

      <View style={styles.spacerLarge2} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>
    </View>
  );
}
