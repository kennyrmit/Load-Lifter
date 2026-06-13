// Root layout: app-wide providers, the ErrorBoundary, deep-link handling, and the navigation Stack.
import { Stack, useRouter } from "expo-router";
import { Component, ErrorInfo, ReactNode, useEffect } from "react";
import * as Linking from "expo-linking";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";
import { TaskProvider } from "../context/TaskContext";
import { pendingAuthUrl } from "../lib/pendingAuthUrl";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

SplashScreen.preventAutoHideAsync();

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Unhandled render error:", error, info); }
  render() {
    if (this.state.error) {
      return (
        <SafeAreaView style={eb.safe}>
          <View style={eb.container}>
            <Text style={eb.title}>Something went wrong</Text>
            <Text style={eb.body}>The app encountered an unexpected error. Please try again.</Text>
            <Pressable style={eb.button} onPress={() => this.setState({ error: null })}>
              <Text style={eb.buttonText}>Try again</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const eb = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: "#FAFAFA" },
  container:  { flex: 1, justifyContent: "center", alignItems: "center", padding: 32 },
  title:      { fontSize: 20, fontWeight: "600", color: "#1A2A42", marginBottom: 12 },
  body:       { fontSize: 15, color: "#4A4A4A", textAlign: "center", lineHeight: 22 },
  button:     { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: "#5AB9A8" },
  buttonText: { color: "#FAFAFA", fontSize: 15, fontWeight: "600" },
});

export default function RootLayout() {
  const router = useRouter();

  const [fontsLoaded, fontError] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (event === "TOKEN_REFRESHED" && !session)) {
        router.replace("/");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const capture = (url: string) => {
      if (url.includes("auth/reset-password")) pendingAuthUrl.set(url);
    };
    Linking.getInitialURL().then(url => { if (url) capture(url); }).catch(err => console.warn('getInitialURL error:', err));
    const sub = Linking.addEventListener("url", ({ url }) => capture(url));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <TaskProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </TaskProvider>
    </ErrorBoundary>
  );
}
