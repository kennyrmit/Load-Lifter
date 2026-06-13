// App entry point: routes to login, onboarding, or the dashboard based on the user's
// session and whether they have completed onboarding.
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import { styles } from "../styles/index.styles";

export default function Index() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { setChecking(false); return; }

      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_complete')
        .eq('id', session.user.id)
        .single();

      if (profile?.onboarding_complete) {
        router.replace('/dashboard/dashboard');
      } else {
        router.replace('/onboarding/welcome');
      }
    }).catch(() => setChecking(false));
  }, []);

  if (checking) return null;

  return (
    <View style={styles.container}>
      <View style={styles.maxlogo}>
      <View style={styles.image}>
        <Image
          source={require("../assets/images/Load Lifter colour_full.png")}
          style={styles.logo}
        />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Load Lifter</Text>
        <Text style={styles.subtitle}>The mental load, handled.</Text>
      </View>
      </View>

      <View style={styles.spacerSmall} />

      <View style={styles.buttonContainer}>
        <TouchableOpacity activeOpacity={0.9} style={styles.button} onPress={() => router.push("/login")}>
          <Text style={styles.primaryButtonText}>Log In</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.9} style={styles.button} onPress={() => router.push("/signup")}>
          <Text style={styles.primaryButtonText}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text>Need a hand? We're here to help.</Text>
        <Text>Contact Us and we'll sort it out together.</Text>
      </View>

      <View style={styles.spacerLarge} />

      <Text style={styles.footerText}>T&Cs associated with signing up.</Text>

    </View>
  );
}
