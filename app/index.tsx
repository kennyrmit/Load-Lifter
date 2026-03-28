import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  dashboardStyles as s,
  colors,
} from '../styles/dashboardStyles';

// ── Types ──────────────────────────────────────────────────────────────────
type CardData = {
  id: string;
  title: string;
  description: string;
  style: object;
};

type TabItem = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

// ── Data ───────────────────────────────────────────────────────────────────
const CARDS: CardData[] = [
  {
    id: 'do-now',
    title: 'Do Now',
    description:
      'The things worth focusing on today. We only show the top few so you stay ahead without overwhelm.',
    style: s.cardDoNow,
  },
  {
    id: 'plan-ahead',
    title: 'Plan Ahead',
    description:
      'Upcoming tasks that help you prepare without pressure.',
    style: s.cardPlanAhead,
  },
  {
    id: 'good-to-know',
    title: 'Good to Know',
    description:
      'Helpful reminders that keep your world running smoothly.',
    style: s.cardGoodToKnow,
  },
  {
    id: 'for-later',
    title: 'For Later',
    description:
      'Long range tasks you don\'t need to think about yet.',
    style: s.cardForLater,
  },
];

const TABS: TabItem[] = [
  { id: 'completed', label: 'Recently\nCompleted', icon: 'checkmark-circle-outline' },
  { id: 'tailor', label: 'Tailor My\nTasks', icon: 'options-outline' },
  { id: 'help', label: 'Help', icon: 'help-circle-outline' },
];

// ── Sub-components ─────────────────────────────────────────────────────────
function HeaderBadge({ label, bg }: { label: string; bg: string }) {
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={s.badgeText}>{label}</Text>
    </View>
  );
}

function TaskCard({ card }: { card: CardData }) {
  return (
    <Pressable
      style={({ pressed }) => [
        s.card,
        card.style,
        pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
      ]}
    >
      <Text style={s.cardTitle}>{card.title}</Text>
      <Text style={s.cardDescription}>{card.description}</Text>
    </Pressable>
  );
}

function BottomTab({
  tab,
  isActive,
  onPress,
}: {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={s.tabItem} onPress={onPress} activeOpacity={0.7}>
      <Ionicons
        name={tab.icon}
        size={22}
        color={isActive ? colors.tabActive : colors.tabInactive}
      />
      <Text
        style={[
          s.tabLabel,
          isActive ? s.tabLabelActive : s.tabLabelInactive,
        ]}
      >
        {tab.label}
      </Text>
    </TouchableOpacity>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────────
export default function DashboardScreen() {
  const [activeTab, setActiveTab] = React.useState('tailor');

  return (
    <SafeAreaView style={s.safeArea}>
      {/* ── Scrollable Body ── */}
      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <View /> {/* spacer */}
          <View style={s.headerRight}>
            <TouchableOpacity style={s.iconButton} activeOpacity={0.7}>
              <Ionicons name="filter-outline" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={s.iconButton} activeOpacity={0.7}>
              <Ionicons name="search-outline" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={s.iconButton} activeOpacity={0.7}>
              <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero */}
        <View style={s.heroSection}>
          <Text style={s.greeting}>Hi Sarah</Text>
          <Text style={s.subtitle}>Let's see what needs tackling.</Text>
          <Text style={s.overviewText}>
            This is your overview. A quick snapshot of what is coming up.
          </Text>
        </View>

        {/* Card Grid */}
        <View style={s.cardGrid}>
          <View style={s.cardRow}>
            <TaskCard card={CARDS[0]} />
            <TaskCard card={CARDS[1]} />
          </View>
          <View style={s.cardRow}>
            <TaskCard card={CARDS[2]} />
            <TaskCard card={CARDS[3]} />
          </View>
        </View>

        {/* Add Task */}
        <View style={s.addButtonWrapper}>
          <TouchableOpacity style={s.addButton} activeOpacity={0.85}>
            <Text style={s.addButtonText}>Add Task</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Bottom Tab Bar ── */}
      <View style={s.tabBar}>
        {TABS.map((tab) => (
          <BottomTab
            key={tab.id}
            tab={tab}
            isActive={activeTab === tab.id}
            onPress={() => setActiveTab(tab.id)}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}