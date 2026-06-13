// Help screen: expandable FAQ / how-to content for using the app.
import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Linking, Animated, Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, spacing, radius, shadows } from '../styles/dashboardStyles';

const SUPPORT_EMAIL = 'support@getloadlifter.com';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Why are there tasks already on my dashboard?',
    a: 'Your dashboard starts with a set of common tasks based on what you shared during the onboarding questionnaire. They are there to help you close some of the mental tabs that are often running in the background. You can keep, edit, or delete anything.',
  },
  {
    q: 'Do I have to do everything on the list?',
    a: 'No. Load Lifter is here to help you see things clearly, not pressure you. Use what helps and ignore what does not.',
  },
  {
    q: 'Can I add my own tasks?',
    a: 'Yes. Tap Add Task and write whatever you need. You can keep it simple or add details like dates, notes, or who it relates to.',
  },
  {
    q: 'How do I remove a pet, partner, or person from my profile?',
    a: 'You can update your household at any time. Go to Tailor My Tasks, choose Changes to People and Pets, and follow the prompts. Any tasks linked to them will quietly disappear from your dashboard.',
  },
  {
    q: 'How are dates and due times calculated?',
    a: 'Think of these as "Smart Suggestions." Dates are initially set based on the info you shared during setup such as birthdays, renewal cycles, or common health check timeframes. They are designed to get the task out of your head and onto your screen as a starting point.\n\nYou have total control. You can change any date to fit your actual schedule or update it whenever a specific notice or bill arrives. Load Lifter suggests, but you decide.',
  },
  {
    q: 'How do reminders work?',
    a: 'Reminders appear based on the due date you have set for a task. Some tasks will remind you a few days before they are due, and others will remind you on the day. The timing depends on the type of task and the information you provided during setup. You may receive reminders in app, by push notification, or through your calendar depending on the settings you choose.',
  },
  {
    q: 'What happens when I snooze a reminder?',
    a: 'Snoozing gives you more time. The reminder will disappear for now and return later based on the snooze option you choose. The task itself stays where it is on your dashboard and you can still update the date at any time.',
  },
  {
    q: 'What does Dismiss mean?',
    a: 'Dismiss is your way of saying this reminder is not needed right now. You will see two options:\n\n• Dismiss this instance — Use this when you want to skip the reminder for today. The task will appear again the next time it is due.\n\n• Dismiss forever — Use this if a task does not apply to your life. It removes the task so it no longer appears on your dashboard. You can always add it back later if things change.',
  },
  {
    q: 'Can I move tasks between quadrants?',
    a: 'Yes. If something feels more urgent, less important, or simply belongs somewhere else, you can move it by updating the due date. The system will take care of the rest. The quadrants are there to help you see things clearly, not lock you in.',
  },
  {
    q: 'What happens if I click Share?',
    a: 'Sharing lets you send a task to someone else in your household by email. They will receive the task with the details you have added. Shared accounts and in-app delegation are planned for the future.',
  },
  {
    q: 'Can I personalise the categories?',
    a: 'Categories are based on what you selected during setup. Anything you did not choose is automatically hidden so your dashboard only shows what is relevant to your life. You can personalise the details within each category, such as adding your child\'s school, your pet\'s vet, or the car you drive. You can also add your own tasks at any time.',
  },
  {
    q: 'Can I change my region or country?',
    a: 'We\'re currently optimised for Australia, with more regional libraries and local terminology coming soon.',
  },
  {
    q: 'What if something looks wrong or does not feel right?',
    a: 'You can reach us directly at support@getloadlifter.com. We read every message, and your experience helps shape what comes next for Load Lifter.',
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const rotation = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const toValue = open ? 0 : 1;
    Animated.timing(rotation, {
      toValue,
      duration: 250,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
    setOpen(v => !v);
  };

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <View style={[st.faqItem, open && st.faqItemOpen]}>
      <TouchableOpacity style={st.faqQuestion} onPress={toggle} activeOpacity={0.7}>
        <Text style={[st.faqQuestionText, open && st.faqQuestionTextOpen]}>{q}</Text>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="chevron-down" size={16} color={open ? '#5AB9A8' : colors.textMuted} />
        </Animated.View>
      </TouchableOpacity>
      {open && <Text style={st.faqAnswer}>{a}</Text>}
    </View>
  );
}

export default function HelpScreen() {
  const router = useRouter();

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}`);
  };

  return (
    <SafeAreaView style={st.safeArea}>
      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity style={st.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Help & Support</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>

        {/* Intro */}
        <View style={st.introSection}>
          <Text style={st.introHeading}>How can we help?</Text>
          <Text style={st.introBody}>
            Find answers to common questions below, or reach out to us directly — we're here to help.
          </Text>
        </View>

        {/* FAQs */}
        <View style={st.section}>
          <Text style={st.sectionTitle}>Frequently Asked Questions</Text>
          <View style={st.card}>
            {FAQS.map((item, i) => (
              <View key={i}>
                <FaqItem q={item.q} a={item.a} />
                {i < FAQS.length - 1 && <View style={st.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Contact */}
        <View style={[st.section, { marginBottom: 40 }]}>
          <Text style={st.sectionTitle}>Still need help?</Text>
          <View style={st.contactCard}>
            <View style={st.contactIconWrap}>
              <Ionicons name="mail-outline" size={24} color={colors.forLater} />
            </View>
            <View style={st.contactTextWrap}>
              <Text style={st.contactLabel}>Email support</Text>
              <Text style={st.contactBody}>
                We read every message and will get back to you as soon as we can.
              </Text>
              <TouchableOpacity onPress={handleEmailPress} activeOpacity={0.7}>
                <Text style={st.contactEmail}>{SUPPORT_EMAIL}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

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

  // ── Intro ──
  introSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  introHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    marginBottom: spacing.sm,
  },
  introBody: {
    fontSize: 15,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    lineHeight: 22,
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

  // ── FAQ item ──
  faqItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  faqItemOpen: {
    backgroundColor: '#F0FAF8',
    borderLeftWidth: 3,
    borderLeftColor: '#5AB9A8',
    paddingLeft: spacing.md - 3,
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.bodyMedium,
    lineHeight: 21,
  },
  faqQuestionTextOpen: {
    color: '#5AB9A8',
  },
  faqAnswer: {
    marginTop: spacing.sm,
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: colors.background,
    marginHorizontal: spacing.md,
  },

  // ── Contact card ──
  contactCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadows.card,
    padding: spacing.lg,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  contactIconWrap: {
    width: 44, height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    justifyContent: 'center', alignItems: 'center',
  },
  contactTextWrap: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.bodyMedium,
    marginBottom: 4,
  },
  contactBody: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: fonts.body,
    lineHeight: 19,
    marginBottom: spacing.sm,
  },
  contactEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.forLater,
    fontFamily: fonts.bodyMedium,
    textDecorationLine: 'underline',
  },
});
