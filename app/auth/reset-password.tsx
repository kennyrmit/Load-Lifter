import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";
import { pendingAuthUrl } from "../../lib/pendingAuthUrl";

type ScreenState = "loading" | "ready" | "saving" | "done" | "error";

function parseParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const [, rest] = url.split(/[?#]/);
  if (!rest) return params;
  rest.split("&").forEach(pair => {
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) return;
    const key = decodeURIComponent(pair.slice(0, eqIdx));
    const val = decodeURIComponent(pair.slice(eqIdx + 1));
    if (key) params[key] = val;
  });
  return params;
}

export default function ResetPassword() {
  const router = useRouter();
  const [screenState, setScreenState] = useState<ScreenState>("loading");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function handleUrl(url: string) {
      const params = parseParams(url);
      const code = params["code"];
      const accessToken = params["access_token"];
      const refreshToken = params["refresh_token"];

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) { setScreenState("error"); setErrorMsg(error.message); }
        else { setScreenState("ready"); }
      } else if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        if (error) { setScreenState("error"); setErrorMsg(error.message); }
        else { setScreenState("ready"); }
      } else {
        setScreenState("error");
        setErrorMsg("No auth token found in link. Please request a new reset email.");
      }
    }

    const url = pendingAuthUrl.consume();
    if (url) {
      handleUrl(url);
    } else {
      setScreenState("error");
      setErrorMsg("Reset link not detected. Please request a new reset email.");
    }
  }, []);

  const handleSave = async () => {
    setErrorMsg("");
    if (!password || !confirmPassword) { setErrorMsg("Please fill in both fields."); return; }
    if (password !== confirmPassword)  { setErrorMsg("Passwords do not match."); return; }
    if (password.length < 8)           { setErrorMsg("Password must be at least 8 characters."); return; }

    setScreenState("saving");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setScreenState("ready"); setErrorMsg(error.message); }
    else { setScreenState("done"); }
  };

  return (
    <SafeAreaView style={st.safe}>
      <View style={st.container}>
        <Ionicons name="lock-closed-outline" size={48} color="#5AB9A8" style={st.icon} />
        <Text style={st.title}>Set a new password</Text>

        {screenState === "loading" && (
          <Text style={st.body}>Verifying your reset link…</Text>
        )}

        {screenState === "error" && (
          <>
            <Text style={st.errorText}>{errorMsg}</Text>
            <TouchableOpacity style={st.primaryBtn} onPress={() => router.replace("/login")}>
              <Text style={st.primaryBtnText}>Back to login</Text>
            </TouchableOpacity>
          </>
        )}

        {(screenState === "ready" || screenState === "saving") && (
          <>
            <Text style={st.body}>Choose a new password for your account.</Text>
            <TextInput
              style={st.input}
              placeholder="New password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TextInput
              style={st.input}
              placeholder="Confirm new password"
              placeholderTextColor="#999"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
            {errorMsg ? <Text style={st.errorText}>{errorMsg}</Text> : null}
            <TouchableOpacity style={st.primaryBtn} onPress={handleSave} disabled={screenState === "saving"}>
              <Text style={st.primaryBtnText}>{screenState === "saving" ? "Saving…" : "Save new password"}</Text>
            </TouchableOpacity>
          </>
        )}

        {screenState === "done" && (
          <>
            <Text style={st.body}>Your password has been updated. You can now log in.</Text>
            <TouchableOpacity style={st.primaryBtn} onPress={() => router.replace("/login")}>
              <Text style={st.primaryBtnText}>Go to login</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: "#FAFAFA" },
  container: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  icon:      { marginBottom: 16 },
  title:     { fontSize: 22, fontWeight: "700", color: "#1A2A42", marginBottom: 8, textAlign: "center" },
  body:      { fontSize: 15, color: "#666", lineHeight: 22, textAlign: "center", marginBottom: 24 },
  input: {
    width: "100%", borderWidth: 1, borderColor: "#EDEDED", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: "#1A2A42",
    backgroundColor: "#fff", marginBottom: 12,
  },
  errorText:      { fontSize: 13, color: "#D94F4F", textAlign: "center", marginBottom: 12 },
  primaryBtn:     { width: "100%", backgroundColor: "#1A2A42", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 4 },
  primaryBtnText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});
