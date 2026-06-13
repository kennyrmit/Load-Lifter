// Login screen: email/password sign-in, plus the password-reset request modal.
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import { styles } from "./styles/index.styles";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetVisible, setResetVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState<"idle" | "sent" | "error">("idle");
  const [resetLoading, setResetLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!resetEmail) return;
    setResetLoading(true);
    // Sends Supabase's password-reset email. redirectTo is the app's custom deep-link scheme
    // (loadlifter://, registered in app.json), so tapping the emailed link opens the in-app
    // reset-password screen rather than a web page.
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
      redirectTo: 'loadlifter://auth/reset-password',
    });
    setResetLoading(false);
    setResetStatus(error ? "error" : "sent");
  };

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
      if (!signInData.user) {
        setError("Login failed. Please try again.");
        return;
      }
      const userId = signInData.user.id;
      try {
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
      } catch {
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

          <TouchableOpacity style={styles.footer} onPress={() => { setResetVisible(true); setResetStatus("idle"); setResetEmail(""); }}>
            <Text>Forgot your username or password?</Text>
            <Text style={{ color: "#5AB9A8", fontWeight: "600" }}>Tap here to reset.</Text>
          </TouchableOpacity>
        </View>

      </View>

      <View style={styles.spacerLarge2} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>

      <Modal visible={resetVisible} transparent animationType="fade" onRequestClose={() => setResetVisible(false)}>
        <View style={st.overlay}>
          <View style={st.card}>
            <Text style={st.title}>Reset your password</Text>

            {resetStatus === "sent" ? (
              <>
                <Text style={st.body}>Check your email — we've sent you a link to reset your password.</Text>
                <TouchableOpacity style={st.primaryBtn} onPress={() => setResetVisible(false)}>
                  <Text style={st.primaryBtnText}>Done</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={st.body}>Enter your email address and we'll send you a reset link.</Text>
                <TextInput
                  style={st.input}
                  placeholder="Email address"
                  placeholderTextColor="#999"
                  value={resetEmail}
                  onChangeText={setResetEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                {resetStatus === "error" && (
                  <Text style={st.errorText}>Something went wrong. Please try again.</Text>
                )}
                <TouchableOpacity style={st.primaryBtn} onPress={handleResetPassword} disabled={resetLoading}>
                  <Text style={st.primaryBtnText}>{resetLoading ? "Sending…" : "Send reset link"}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={st.cancelBtn} onPress={() => setResetVisible(false)}>
                  <Text style={st.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A2A42",
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1A2A42",
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    color: "#D94F4F",
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: "#1A2A42",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  cancelBtn: {
    alignItems: "center",
    paddingVertical: 10,
  },
  cancelBtnText: {
    color: "#5AB9A8",
    fontWeight: "600",
    fontSize: 15,
  },
});
