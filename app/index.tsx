import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, spacing, radius } from '../styles/dashboardStyles';

type CategoryId =
  | 'children'
  | 'pets'
  | 'cars'
  | 'partner'
  | 'ageing-parents'
  | 'where-you-live'
  | 'changes-people-pets';

type Category = {
  id: CategoryId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const CATEGORIES: Category[] = [
  { id: 'children',            label: 'Children',                  icon: 'people-outline' },
  { id: 'pets',                label: 'Pets',                      icon: 'paw-outline' },
  { id: 'cars',                label: 'Cars',                      icon: 'car-outline' },
  { id: 'partner',             label: 'Partner',                   icon: 'heart-outline' },
  { id: 'ageing-parents',      label: 'Ageing Parents',            icon: 'walk-outline' },
  { id: 'where-you-live',      label: 'Where you live',            icon: 'home-outline' },
  { id: 'changes-people-pets', label: 'Changes to\nPeople & Pets', icon: 'refresh-outline' },
];

export default function TailorTaskScreen() {
  const [selected, setSelected] = useState<Set<CategoryId>>(
    new Set(CATEGORIES.map(c => c.id))
  );

  const toggle = (id: CategoryId) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <SafeAreaView style={st.safe}>
      <ScrollView
        contentContainerStyle={st.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={st.title}>Tailor My Tasks</Text>

        {/* Subtitle */}
        <Text style={st.subtitle}>
          Add a few details so we can personalise your{'\n'}reminders to your world
        </Text>

        {/* Category rows */}
        <View style={st.list}>
          {CATEGORIES.map(cat => {
            const isSelected = selected.has(cat.id);
            return (
              <TouchableOpacity
                key={cat.id}
                style={st.row}
                onPress={() => toggle(cat.id)}
                activeOpacity={0.8}
              >
                <View style={[st.pill, isSelected && st.pillSelected]}>
                  <Text style={[st.pillText, isSelected && st.pillTextSelected]}>
                    {cat.label}
                  </Text>
                </View>
                <Ionicons
                  name={cat.icon}
                  size={32}
                  color={colors.textPrimary}
                  style={st.icon}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Footer note */}
        <Text style={st.note}>You can come back and update these at anytime.</Text>

        {/* Buttons */}
        <View style={st.buttonRow}>
          <TouchableOpacity style={st.btnContinue} activeOpacity={0.85}>
            <Text style={st.btnContinueText}>Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={st.btnSkip} activeOpacity={0.85}>
            <Text style={st.btnSkipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },

  // Header
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.body,
    textAlign: 'left',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },

  // Category list
  list: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pill: {
    flex: 1,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.planAhead,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: colors.planAhead,
  },
  pillText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.planAhead,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  pillTextSelected: {
    color: colors.white,
  },
  icon: {
    width: 40,
    textAlign: 'center',
  },

  // Footer
  note: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btnContinue: {
    flex: 1,
    backgroundColor: colors.textPrimary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnContinueText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fonts.body,
  },
  btnSkip: {
    flex: 1,
    backgroundColor: '#C8C8C8',
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnSkipText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
});
