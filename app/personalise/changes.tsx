// Tailor My Tasks - Changes to People & Pets: remove a person/pet/car to hide their tasks.
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Entity = { id: string; name: string };

type EntitySection = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  table: string;
  nameField: string;
  entities: Entity[];
};

const safeRows = <T extends { id?: string | null }>(
  result: PromiseSettledResult<{ data: T[] | null; error: unknown }>,
): T[] =>
  result.status === "fulfilled" ? (result.value.data ?? []).filter(e => e.id != null) : [];

async function fetchEntities(userId: string): Promise<EntitySection[]> {
  const [childrenRes, petsRes, carsRes, parentsRes, partnerRes] = await Promise.allSettled([
    supabase.from("children").select("id, name").eq("user_id", userId),
    supabase.from("pets").select("id, name").eq("user_id", userId),
    supabase.from("cars").select("id, make").eq("user_id", userId),
    supabase.from("ageing_parents").select("id, name").eq("user_id", userId),
    supabase.from("partner").select("id, name").eq("user_id", userId),
  ]);

  return [
    {
      label: "Children",
      icon: "people-outline" as const,
      table: "children",
      nameField: "name",
      entities: safeRows(childrenRes).map(e => ({ id: String(e.id), name: e.name ?? "" })),
    },
    {
      label: "Pets",
      icon: "paw-outline" as const,
      table: "pets",
      nameField: "name",
      entities: safeRows(petsRes).map(e => ({ id: String(e.id), name: e.name ?? "" })),
    },
    {
      label: "Cars",
      icon: "car-outline" as const,
      table: "cars",
      nameField: "make",
      entities: safeRows(carsRes).map(e => ({ id: String(e.id), name: (e as { id?: string | null; make?: string | null }).make ?? "" })),
    },
    {
      label: "Ageing Parents",
      icon: "walk-outline" as const,
      table: "ageing_parents",
      nameField: "name",
      entities: safeRows(parentsRes).map(e => ({ id: String(e.id), name: e.name ?? "" })),
    },
    {
      label: "Partner",
      icon: "heart-outline" as const,
      table: "partner",
      nameField: "name",
      entities: safeRows(partnerRes).map(e => ({ id: String(e.id), name: e.name ?? "" })),
    },
  ];
}

export default function Changes() {
  const [sections, setSections] = useState<EntitySection[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const load = useCallback(async (uid: string) => {
    const data = await fetchEntities(uid);
    setSections(data);
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      setUserId(user.id);
      load(user.id);
    }).catch(err => console.error('getUser error:', err));
    return () => { mounted = false; };
  }, [load]);

  const handleRemove = (section: EntitySection, entity: Entity) => {
    Alert.alert(
      `Remove ${entity.name}?`,
      `Tasks linked to ${entity.name} will be removed from your list. You can re-add them later through the personalise screens.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            if (!userId) return;
            try {
              const { error } = await supabase
                .from(section.table)
                .delete()
                .eq("id", entity.id);
              if (error) {
                Alert.alert("Error", `Could not remove ${entity.name}.`);
                return;
              }
              await generateEntityTasks(userId);
              load(userId);
            } catch {
              Alert.alert("Error", `Could not update tasks for ${entity.name}.`);
            }
          },
        },
      ]
    );
  };

  return (
    <PersonaliseScreenLayout
      title="Changes to People & Pets"
      intro="Remove a person, pet, or car to hide their associated tasks from your list."
      footerText="You can re-add them at any time through the personalise screens."
      nextButtonText="Done"
      onNext={() => router.back()}
    >
      {sections.map(section => (
        <View key={section.table} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name={section.icon} size={16} color={palette.muted} />
            <Text style={styles.sectionLabel}>{section.label}</Text>
          </View>
          {section.entities.length === 0 ? (
            <Text style={styles.emptyText}>None added</Text>
          ) : (
            section.entities.map(entity => (
              <View key={entity.id} style={styles.row}>
                <Text style={styles.entityName}>{entity.name}</Text>
                <TouchableOpacity
                  onPress={() => handleRemove(section, entity)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="eye-off-outline" size={20} color={palette.muted} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      ))}
    </PersonaliseScreenLayout>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  sectionLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: palette.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: palette.muted,
    paddingVertical: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: palette.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 8,
  },
  entityName: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: palette.primary,
  },
});
