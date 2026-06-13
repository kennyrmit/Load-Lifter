// Settings screen: profile info, app preferences, and account deletion (delete_user RPC).
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform, Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { colors, fonts, radius, shadows, spacing } from '../styles/dashboardStyles';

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
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText]   = useState('');
  const [isDeleting, setIsDeleting]                 = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) return;
        const first = session.user.user_metadata?.first_name ?? '';
        const last  = session.user.user_metadata?.last_name  ?? '';
        setFullName([first, last].filter(Boolean).join(' '));
        setEmail(session.user.email ?? '');
      }).catch(err => console.error('getSession error:', err));
    }, [])
  );

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data — tasks, preferences, and personal details. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', style: 'destructive', onPress: () => setDeleteModalVisible(true) },
      ]
    );
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      // delete_user is a Supabase database function (RPC) that removes the auth user and all
      // their rows server-side, the client can't delete an auth user directly. After it
      // succeeds we sign out locally and return to the entry screen.
      const { error } = await supabase.rpc('delete_user');
      if (error) {
        Alert.alert('Error', 'Could not delete your account. Please try again.');
        return;
      }
      await supabase.auth.signOut();
      router.replace('/');
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not delete your account. Please try again.');
    } finally {
      setIsDeleting(false);
      setDeleteModalVisible(false);
      setDeleteConfirmText('');
    }
  };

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
            try {
              await supabase.auth.signOut();
              router.replace('/');
            } catch (err: any) {
              Alert.alert('Error', err?.message ?? 'Could not sign out. Please try again.');
            }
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

        {/* ── Account actions ── */}
        <View style={[st.section, { marginBottom: 40 }]}>
          <Text style={st.sectionTitle}>Account</Text>
          <View style={st.card}>
            <TouchableOpacity style={st.infoRow} onPress={handleSignOut} activeOpacity={0.7}>
              <View style={st.infoIconWrap}>
                <Ionicons name="log-out-outline" size={18} color="#E05252" />
              </View>
              <View style={st.infoText}>
                <Text style={[st.infoValue, { color: '#E05252' }]}>Sign Out</Text>
              </View>
            </TouchableOpacity>
            <View style={st.divider} />
            <TouchableOpacity style={st.infoRow} onPress={handleDeleteAccount} activeOpacity={0.7}>
              <View style={st.infoIconWrap}>
                <Ionicons name="person-remove-outline" size={18} color={colors.textMuted} />
              </View>
              <View style={st.infoText}>
                <Text style={[st.infoValue, { color: colors.textMuted }]}>Delete Account</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>

      {/* ── Type-to-confirm modal ── */}
      <Modal visible={deleteModalVisible} transparent animationType="slide" onRequestClose={() => setDeleteModalVisible(false)}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={st.modalOverlay} onPress={() => !isDeleting && setDeleteModalVisible(false)}>
            <Pressable style={st.modalSheet} onPress={() => {}}>
              <View style={st.modalHandle} />
              <Ionicons name="warning-outline" size={36} color="#C0392B" style={{ alignSelf: 'center', marginBottom: spacing.md }} />
              <Text style={st.modalTitle}>Delete your account?</Text>
              <Text style={st.modalBody}>
                This will permanently delete your account and all your data. This cannot be undone.{'\n\n'}Type <Text style={{ fontWeight: '700' }}>DELETE</Text> below to confirm.
              </Text>
              <TextInput
                style={st.modalInput}
                value={deleteConfirmText}
                onChangeText={setDeleteConfirmText}
                autoCapitalize="characters"
                placeholder="Type DELETE to confirm"
                placeholderTextColor={colors.textMuted}
                editable={!isDeleting}
              />
              <TouchableOpacity
                style={[st.modalDeleteBtn, deleteConfirmText !== 'DELETE' && st.modalDeleteBtnDisabled]}
                onPress={confirmDelete}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                activeOpacity={0.8}
              >
                {isDeleting
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={st.modalDeleteBtnText}>Delete My Account</Text>
                }
              </TouchableOpacity>
              <TouchableOpacity style={st.modalCancelBtn} onPress={() => { setDeleteModalVisible(false); setDeleteConfirmText(''); }} disabled={isDeleting} activeOpacity={0.7}>
                <Text style={st.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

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

  // ── Delete modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl + 8,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#C0392B',
    fontFamily: fonts.heading,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  modalBody: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: '#C0392B',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    textAlign: 'center',
    letterSpacing: 2,
  },
  modalDeleteBtn: {
    backgroundColor: '#C0392B',
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    marginBottom: spacing.sm,
    minHeight: 50,
    justifyContent: 'center',
  },
  modalDeleteBtnDisabled: {
    opacity: 0.35,
  },
  modalDeleteBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    fontFamily: fonts.bodyMedium,
  },
  modalCancelBtn: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    color: colors.textMuted,
    fontFamily: fonts.body,
  },
});