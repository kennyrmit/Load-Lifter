import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View, StyleSheet } from "react-native";
import { supabase } from "../../lib/supabase";

type Profile = {
  carries_load_for: string[];
  has_cars: string | null;
  home_type: string | null;
  owns_or_rents: string | null;
  is_australia: boolean | null;
  gender: string | null;
  age_bracket: string | null;
  free_text: string | null;
  onboarding_complete: boolean;
};

export default function PlaceholderDash() {
  const [firstName, setFirstName] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setError("Not logged in.");
        setLoading(false);
        return;
      }

      setFirstName(user.user_metadata?.first_name ?? null);

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) {
        setError("Failed to load profile.");
      } else {
        setProfile(data);
      }

      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Hello, {firstName ?? "there"}!</Text>

      <Text style={styles.sectionTitle}>Your Profile</Text>

      <Row label="Carries load for" value={profile?.carries_load_for?.join(", ")} />
      <Row label="Has car" value={profile?.has_cars} />
      <Row label="Home type" value={profile?.home_type} />
      <Row label="Owns or rents" value={profile?.owns_or_rents} />
      <Row label="Lives in Australia" value={profile?.is_australia ? "Yes" : "No"} />
      <Row label="Gender" value={profile?.gender} />
      <Row label="Age bracket" value={profile?.age_bracket} />
      <Row label="Additional notes" value={profile?.free_text} />
      <Row label="Onboarding complete" value={profile?.onboarding_complete ? "Yes" : "No"} />
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value ?? "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    padding: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#1A2A42",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#1A2A42",
  },
  row: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#4A4A4A",
    marginBottom: 2,
  },
  value: {
    fontSize: 15,
    color: "#1A2A42",
  },
  error: {
    color: "red",
    fontSize: 16,
  },
});