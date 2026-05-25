import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View, StyleSheet } from "react-native";
import { supabase } from "../lib/supabase";

type UserTask = {
  id: string;
  title: string;
  category_name: string | null;
  quadrant: string | null;
  frequency: string | null;
};

export default function PlaceholderDash() {
  const [firstName, setFirstName] = useState<string | null>(null);
  const [tasks, setTasks] = useState<UserTask[]>([]);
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

      const { data, error: tasksError } = await supabase
        .from("user_tasks")
        .select("id, title, category_name, quadrant, frequency")
        .eq("user_id", user.id)
        .eq("is_dismissed", false)
        .order("created_at", { ascending: true });

      if (tasksError) {
        setError("Failed to load tasks.");
      } else {
        setTasks(data ?? []);
      }

      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#5AB9A8" />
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

      <Text style={styles.sectionTitle}>Your Tasks</Text>

      {tasks.length === 0 ? (
        <Text style={styles.empty}>No tasks yet.</Text>
      ) : (
        tasks.map(task => (
          <View key={task.id} style={styles.taskCard}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <View style={styles.taskMeta}>
              {task.category_name && (
                <Text style={styles.taskChip}>{task.category_name}</Text>
              )}
              {task.quadrant && (
                <Text style={styles.taskChip}>{task.quadrant}</Text>
              )}
              {task.frequency && (
                <Text style={styles.taskChip}>{task.frequency}</Text>
              )}
            </View>
          </View>
        ))
      )}
    </ScrollView>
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
    fontWeight: "600",
    marginBottom: 24,
    color: "#1A2A42",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: "#1A2A42",
  },
  empty: {
    fontSize: 15,
    color: "#4A4A4A",
  },
  taskCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EDEDED",
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1A2A42",
    marginBottom: 8,
  },
  taskMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  taskChip: {
    fontSize: 12,
    color: "#FAFAFA",
    backgroundColor: "#5AB9A8",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  error: {
    color: "red",
    fontSize: 16,
  },
});
