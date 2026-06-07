import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import * as Linking from "expo-linking";
import { supabase } from "../lib/supabase";
import { TaskProvider } from "../context/TaskContext";
import { pendingAuthUrl } from "../lib/pendingAuthUrl";

export default function RootLayout() {
  const router = useRouter();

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
    Linking.getInitialURL().then(url => { if (url) capture(url); });
    const sub = Linking.addEventListener("url", ({ url }) => capture(url));
    return () => sub.remove();
  }, []);

  return (
    <TaskProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </TaskProvider>
  );
}
