// Edit Name screen: update the user's display name on their profile.
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, fonts, spacing, radius, shadows } from '../styles/dashboardStyles';
import { supabase } from '../../lib/supabase';

export default function EditNameScreen() {
  const router = useRouter();
  const { firstName: paramFirst = '', lastName: paramLast = '' } =
    useLocalSearchParams<{ firstName: string; lastName: string }>();

  const [firstName, setFirstName] = useState(decodeURIComponent(paramFirst));
  const [lastName,  setLastName]  = useState(decodeURIComponent(paramLast));
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    if (firstName || lastName) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      setFirstName(session.user.user_metadata?.first_name ?? '');
      setLastName(session.user.user_metadata?.last_name  ?? '');
    }).catch(err => console.error('getSession error:', err));
  }, []);

  const handleSave = async () => {
    const first = firstName.trim();
    const last  = lastName.trim();

    if (!first) {
      Alert.alert('First name required', 'Please enter a first name.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { first_name: first, last_name: last },
      });
      if (error) {
        Alert.alert('Could not save', error.message);
      } else {
        router.back();
      }
    } catch (err: any) {
      Alert.alert('Could not save', err?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={st.safeArea}>
      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity style={st.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Edit Name</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled">
        <View style={st.section}>
          <Text style={st.sectionTitle}>Name</Text>
          <View style={st.card}>
            {/* First Name */}
            <View style={st.fieldRow}>
              <Text style={st.fieldLabel}>First Name</Text>
              <TextInput
                style={st.fieldInput}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First name"
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            <View style={st.divider} />
            {/* Last Name */}
            <View style={st.fieldRow}>
              <Text style={st.fieldLabel}>Last Name</Text>
              <TextInput
                style={st.fieldInput}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last name"
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSave}
              />
            </View>
          </View>
        </View>

        <View style={st.section}>
          <TouchableOpacity
            style={[st.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            activeOpacity={0.8}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={st.saveBtnText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E2',
  },
  backBtn: {
    width: 36, height: 36,
    borderRadius: radius.full,
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18, fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
  },

  scroll: { paddingTop: spacing.lg },

  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13, fontWeight: '600',
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    ...shadows.card,
    overflow: 'hidden',
  },
  fieldRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  fieldLabel: {
    fontSize: 12, color: colors.textMuted,
    fontFamily: fonts.body,
    marginBottom: 4,
  },
  fieldInput: {
    fontSize: 16, color: colors.textPrimary,
    fontFamily: fonts.body,
    fontWeight: '500',
    paddingVertical: 0,
  },
  divider: {
    height: 1,
    backgroundColor: colors.background,
    marginHorizontal: spacing.md,
  },

  saveBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.button,
  },
  saveBtnText: {
    fontSize: 16, fontWeight: '700',
    color: '#fff',
    fontFamily: fonts.bodyMedium,
    letterSpacing: 0.3,
  },
});
