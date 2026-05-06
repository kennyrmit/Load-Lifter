import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, st } from '../styles/tailortaskStyles';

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
