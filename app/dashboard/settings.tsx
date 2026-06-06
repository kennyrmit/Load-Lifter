import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, fonts, spacing, radius, shadows } from '../styles/dashboardStyles';
import { supabase } from '../../lib/supabase';

// ── Row component ──────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, showChevron }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; showChevron?: boolean }) {
  return (
    <View style={st.infoRow}>
      <View style={st.infoIconWrap}>
        <Ionicons name={icon} size={18} color={colors.planAhead} />
      </View>
      <View style={st.infoText}>
        <Text style={st.infoLabel}>{label}</Text>
        <Text style={st.infoValue}>{value}</Text>
      </View>
      {showChevron && <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />}
    </View>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) return;
        const first = session.user.user_metadata?.first_name ?? '';
        const last  = session.user.user_metadata?.last_name  ?? '';
        setFullName([first, last].filter(Boolean).join(' '));
        setEmail(session.user.email ?? '');
      });
    }, [])
  );

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/');
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={st.safeArea}>
      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity style={st.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Settings</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Profile picture ── */}
        <View style={st.avatarSection}>
            <View style={st.avatarWrap}>
              <View style={st.avatarPlaceholder}>
                <Text style={st.avatarInitials}>
                  {fullName.split(' ').filter(Boolean).map((n: string) => n[0]).join('') || '?'}
                </Text>
              </View>
            </View>
          <Text style={st.avatarName}>{fullName || '—'}</Text>
        </View>

        {/* ── Profile details ── */}
        <View style={st.section}>
          <Text style={st.sectionTitle}>Profile</Text>
          <View style={st.card}>
            <TouchableOpacity onPress={() => {
              const [first = '', last = ''] = fullName.split(' ');
              router.push(`/dashboard/edit-name?firstName=${encodeURIComponent(first)}&lastName=${encodeURIComponent(last)}`);
            }} activeOpacity={0.7}>
              <InfoRow icon="person-outline" label="Full Name" value={fullName || '—'} showChevron />
            </TouchableOpacity>
            <View style={st.divider} />
            <InfoRow icon="mail-outline"   label="Email"     value={email || '—'} />
          </View>
        </View>

        {/* ── App settings (placeholder rows) ── */}
        <View style={st.section}>
          <Text style={st.sectionTitle}>Preferences</Text>
          <View style={st.card}>
            <View style={[st.infoRow, { opacity: 0.45 }]}>
              <View style={st.infoIconWrap}>
                <Ionicons name="notifications-outline" size={18} color={colors.doNow} />
              </View>
              <View style={st.infoText}>
                <Text style={[st.infoLabel, { textDecorationLine: 'line-through' }]}>Notifications</Text>
                <Text style={[st.infoValue, { textDecorationLine: 'line-through' }]}>Manage reminders</Text>
              </View>
              <Text style={{ fontSize: 11, color: colors.textMuted, fontFamily: fonts.body, fontStyle: 'italic' }}>Coming soon</Text>
            </View>
            <View style={st.divider} />
            <TouchableOpacity style={st.infoRow} activeOpacity={0.7} onPress={() => router.push('/dashboard/help')}>
              <View style={st.infoIconWrap}>
                <Ionicons name="help-circle-outline" size={18} color={colors.forLater} />
              </View>
              <View style={st.infoText}>
                <Text style={st.infoLabel}>Help & Support</Text>
                <Text style={st.infoValue}>FAQs and contact us</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Sign out ── */}
        <View style={[st.section, { marginBottom: 40 }]}>
          <TouchableOpacity style={st.signOutBtn} onPress={handleSignOut} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color="#E05252" />
            <Text style={st.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
  },
  scroll: {
    paddingTop: spacing.lg,
  },

  // ── Avatar ──
  avatarSection: {
    alignItems: 'center',
    paddingBottom: spacing.xl,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatarImg: {
    width: 96, height: 96,
    borderRadius: radius.full,
  },
  avatarPlaceholder: {
    width: 96, height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.goodToKnow,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2, right: 2,
    width: 26, height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.textPrimary,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  avatarName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    marginBottom: 4,
  },
  avatarEditHint: {
    fontSize: 13,
    color: colors.planAhead,
    fontFamily: fonts.body,
    textDecorationLine: 'underline',
  },

  // ── Sections ──
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadows.card,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  infoIconWrap: {
    width: 34, height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    justifyContent: 'center', alignItems: 'center',
    marginRight: spacing.md,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: fonts.body,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.background,
    marginLeft: spacing.md + 34 + spacing.md,
  },

  // ── Sign out ──
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 2,
    borderWidth: 1.5,
    borderColor: '#E0B0B0',
    ...shadows.card,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E05252',
    fontFamily: fonts.bodyMedium,
  },
});