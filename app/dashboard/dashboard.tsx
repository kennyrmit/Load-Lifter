import React, { useState, useMemo, useRef, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  Pressable, Modal, TextInput, KeyboardAvoidingView, Platform,
  NativeSyntheticEvent, NativeScrollEvent, FlatList, StyleSheet,
  LayoutAnimation, UIManager, Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { dashboardStyles as s, colors, fonts, spacing, radius } from '../styles/dashboardStyles';
import { st as ts } from '../../styles/tailortaskStyles';
import { useTaskContext, QuadrantId, Task } from '../../context/TaskContext';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

// ── Quadrant metadata ──────────────────────────────────────────────────────
const QUADRANTS = [
  { id: 'do-now'       as QuadrantId, title: 'Do Now',       description: 'The things worth focusing on today. We only show the top few so you stay ahead without overwhelm.', cardStyle: s.cardDoNow,       taskBg: 'rgba(0,0,0,0.11)' },
  { id: 'plan-ahead'   as QuadrantId, title: 'Plan Ahead',   description: 'Upcoming tasks that help you prepare without pressure.',                                             cardStyle: s.cardPlanAhead,   taskBg: 'rgba(0,0,0,0.11)' },
  { id: 'good-to-know' as QuadrantId, title: 'Good to Know', description: 'Helpful reminders that keep your world running smoothly.',                                           cardStyle: s.cardGoodToKnow,  taskBg: 'rgba(0,0,0,0.11)' },
  { id: 'for-later'    as QuadrantId, title: 'For Later',    description: "Long range tasks you don't need to think about yet.",                                                 cardStyle: s.cardForLater,    taskBg: 'rgba(0,0,0,0.09)'  },
];
const QUADRANT_COLORS: Record<QuadrantId, string> = {
  'do-now': colors.doNow, 'plan-ahead': colors.planAhead,
  'good-to-know': colors.goodToKnow, 'for-later': colors.forLater,
};
const QUADRANT_LABELS: Record<QuadrantId, string> = {
  'do-now': 'Do Now', 'plan-ahead': 'Plan Ahead',
  'good-to-know': 'Good to Know', 'for-later': 'For Later',
};
type SortMode = 'recent' | 'urgent' | 'alpha';
type ActiveTab = 'dashboard' | 'completed' | 'tailor' | 'help';

type TailorCategoryId = 'children' | 'pets' | 'cars' | 'partner' | 'ageing-parents' | 'where-you-live' | 'changes-people-pets';
const TAILOR_CATEGORIES: { id: TailorCategoryId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'children',            label: 'Children',                  icon: 'people-outline' },
  { id: 'pets',                label: 'Pets',                      icon: 'paw-outline' },
  { id: 'cars',                label: 'Cars',                      icon: 'car-outline' },
  { id: 'partner',             label: 'Partner',                   icon: 'heart-outline' },
  { id: 'ageing-parents',      label: 'Ageing Parents',            icon: 'walk-outline' },
  { id: 'where-you-live',      label: 'Where you live',            icon: 'home-outline' },
  { id: 'changes-people-pets', label: 'Changes to\nPeople & Pets', icon: 'refresh-outline' },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function formatDue(date: Date | null): string {
  if (!date) return '';
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `Today ${time}`;
  return `${date.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })} ${time}`;
}

function formatCompleted(date: Date): string {
  const diff  = Date.now() - date.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'Just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return date.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getDaysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDow(year: number, month: number)    { return new Date(year, month, 1).getDay(); }

// ──────────────────────────────────────────────────────────────────────────
// CROSS-PLATFORM CALENDAR
// On web → clean grid with HTML-friendly clicks
// On native → same custom grid (works great with touch)
// ──────────────────────────────────────────────────────────────────────────
function CalendarPicker({ selected, onSelect }: { selected: Date | null; onSelect: (d: Date) => void }) {
  const today = new Date();
  const [viewYear,  setViewYear]  = useState(selected?.getFullYear()  ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected?.getMonth()     ?? today.getMonth());

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDow    = getFirstDow(viewYear, viewMonth);
  const totalCells  = Math.ceil((firstDow + daysInMonth) / 7) * 7;

  const prevMonth = () => viewMonth === 0  ? (setViewYear(y => y-1), setViewMonth(11)) : setViewMonth(m => m-1);
  const nextMonth = () => viewMonth === 11 ? (setViewYear(y => y+1), setViewMonth(0))  : setViewMonth(m => m+1);

  const cells: (number | null)[] = Array.from({ length: totalCells }, (_, i) => {
    const d = i - firstDow + 1;
    return d >= 1 && d <= daysInMonth ? d : null;
  });

  return (
    <View style={s.calWrap}>
      <View style={s.calHeader}>
        <TouchableOpacity onPress={prevMonth} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.calMonthLabel}>{MONTHS_FULL[viewMonth]} {viewYear}</Text>
        <TouchableOpacity onPress={nextMonth} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
      <View style={s.calDowRow}>
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <Text key={d} style={s.calDowText}>{d}</Text>)}
      </View>
      <View style={s.calGrid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`e${i}`} style={s.calCell} />;
          const cellDate   = new Date(viewYear, viewMonth, day);
          const isToday    = cellDate.toDateString() === today.toDateString();
          const isSelected = selected && cellDate.toDateString() === selected.toDateString();
          const isPast     = cellDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
          return (
            <TouchableOpacity key={day}
              style={[s.calCell, isSelected && s.calCellSelected, isToday && !isSelected && s.calCellToday]}
              onPress={() => !isPast && onSelect(cellDate)}
              activeOpacity={isPast ? 1 : 0.7}
            >
              <Text style={[s.calDayText, isSelected && s.calDayTextSelected, isPast && s.calDayTextPast, isToday && !isSelected && s.calDayTextToday]}>
                {day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// CROSS-PLATFORM TIME PICKER
// Web   → two <select> dropdowns (rendered via a web-native View trick)
// Native → scroll drum
// ──────────────────────────────────────────────────────────────────────────
const ITEM_H = 44;
const DRUM_VISIBLE = 5;

function DrumColumn({ items, selectedIndex, onSelect }: {
  items: string[]; selectedIndex: number; onSelect: (i: number) => void;
}) {
  const ref = useRef<ScrollView>(null);
  useEffect(() => {
    // slight delay so layout is complete before scrolling
    setTimeout(() => ref.current?.scrollTo({ y: selectedIndex * ITEM_H, animated: false }), 50);
  }, []);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_H);
    const clamped = Math.max(0, Math.min(idx, items.length - 1));
    onSelect(clamped);
    ref.current?.scrollTo({ y: clamped * ITEM_H, animated: true });
  };

  return (
    <View style={s.drumColumn}>
      <View style={s.drumHighlight} pointerEvents="none" />
      <ScrollView ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumEnd}
        contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
        style={{ height: ITEM_H * DRUM_VISIBLE }}
      >
        {items.map((item, i) => (
          <TouchableOpacity key={item} style={s.drumItem} onPress={() => {
            onSelect(i); ref.current?.scrollTo({ y: i * ITEM_H, animated: true });
          }}>
            <Text style={[s.drumItemText, i === selectedIndex && s.drumItemTextSelected]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function TimePicker({ hour, minute, onHourChange, onMinuteChange }: {
  hour: number; minute: number; onHourChange: (h: number) => void; onMinuteChange: (m: number) => void;
}) {
  const hours   = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  // Web: simple clean number inputs
  if (Platform.OS === 'web') {
    return (
      <View style={s.webTimeRow}>
        <Text style={s.webTimeLabel}>Hour</Text>
        <TextInput
          style={s.webTimeInput}
          value={String(hour).padStart(2, '0')}
          onChangeText={v => { const n = parseInt(v, 10); if (!isNaN(n) && n >= 0 && n <= 23) onHourChange(n); }}
          keyboardType="number-pad"
          maxLength={2}
          selectTextOnFocus
        />
        <Text style={s.drumColon}>:</Text>
        <TextInput
          style={s.webTimeInput}
          value={String(minute).padStart(2, '0')}
          onChangeText={v => { const n = parseInt(v, 10); if (!isNaN(n) && n >= 0 && n <= 59) onMinuteChange(n); }}
          keyboardType="number-pad"
          maxLength={2}
          selectTextOnFocus
        />
        <Text style={s.webTimeLabel}>Min</Text>
      </View>
    );
  }

  // Native: original scroll drum
  return (
    <View style={s.drumWrap}>
      <DrumColumn items={hours}   selectedIndex={hour}   onSelect={onHourChange} />
      <Text style={s.drumColon}>:</Text>
      <DrumColumn items={minutes} selectedIndex={minute} onSelect={onMinuteChange} />
    </View>
  );
}

// ── Add Task Modal ─────────────────────────────────────────────────────────
function AddTaskModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { addTask } = useTaskContext();
  const [step,     setStep]     = useState<'pick' | 'details'>('pick');
  const [quadrant, setQuadrant] = useState<QuadrantId | null>(null);
  const [label,    setLabel]    = useState('');
  const [selDate,  setSelDate]  = useState<Date | null>(null);
  const [hour,     setHour]     = useState(9);
  const [minute,   setMinute]   = useState(0);
  const [showTime, setShowTime] = useState(false);

  const reset = () => {
    setStep('pick'); setQuadrant(null); setLabel('');
    setSelDate(null); setHour(9); setMinute(0); setShowTime(false);
  };
  const handleClose = () => { reset(); onClose(); };

  const handleAdd = () => {
    if (!quadrant || !label.trim()) return;
    let dueDate: Date | null = null;
    if (selDate) { dueDate = new Date(selDate); dueDate.setHours(hour, minute, 0, 0); }
    addTask(label.trim(), quadrant, dueDate);
    reset(); onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={s.modalOverlay} onPress={handleClose}>
          <Pressable style={s.modalSheet} onPress={() => {}}>
            <View style={s.modalHandle} />

            {/* STEP 1 — pick quadrant */}
            {step === 'pick' && (
              <>
                <Text style={s.modalTitle}>Where does this task go?</Text>
                <Text style={s.modalSubtitle}>Choose a quadrant for your new task.</Text>
                <View style={s.modalQuadrantGrid}>
                  {QUADRANTS.map(q => (
                    <TouchableOpacity key={q.id} activeOpacity={0.8}
                      style={[s.modalQuadrantBtn, { backgroundColor: QUADRANT_COLORS[q.id] }]}
                      onPress={() => { setQuadrant(q.id); setStep('details'); }}>
                      <Text style={s.modalQuadrantBtnText}>{q.title}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* STEP 2 — all details in one block */}
            {step === 'details' && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 12 }}
              >
                <TouchableOpacity onPress={() => setStep('pick')} style={s.modalBackBtn}>
                  <Ionicons name="arrow-back" size={18} color={colors.textSecondary} />
                  <Text style={s.modalBackText}>Back</Text>
                </TouchableOpacity>

                <View style={[s.modalSelectedBadge, { backgroundColor: QUADRANT_COLORS[quadrant!] }]}>
                  <Text style={s.modalSelectedBadgeText}>{QUADRANTS.find(q => q.id === quadrant)?.title}</Text>
                </View>

                <Text style={s.modalTitle}>Add New Task</Text>

                <Text style={s.modalFieldLabel}>What do you need to remember?</Text>
                <TextInput
                  style={s.modalInput}
                  placeholder="e.g. Book dentist appointment"
                  placeholderTextColor={colors.textMuted}
                  value={label} onChangeText={setLabel}
                  returnKeyType="done"
                />

                <Text style={[s.modalFieldLabel, { marginTop: 4 }]}>
                  Due Date <Text style={s.modalOptional}>(optional)</Text>
                </Text>
                <CalendarPicker selected={selDate} onSelect={(d) => { setSelDate(d); setShowTime(true); }} />

                {selDate && (
                  <>
                    <TouchableOpacity style={s.timeToggle} onPress={() => setShowTime(v => !v)}>
                      <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                      <Text style={s.timeToggleText}>
                        {showTime ? 'Hide time' : `Time: ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`}
                      </Text>
                      <Ionicons name={showTime ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textMuted} />
                    </TouchableOpacity>
                    {showTime && (
                      <TimePicker hour={hour} minute={minute} onHourChange={setHour} onMinuteChange={setMinute} />
                    )}
                    <TouchableOpacity style={s.clearDateBtn} onPress={() => { setSelDate(null); setShowTime(false); }}>
                      <Text style={s.clearDateText}>Clear date</Text>
                    </TouchableOpacity>
                  </>
                )}

                <TouchableOpacity
                  style={[s.modalAddBtn, { marginTop: 20 }, !label.trim() && s.modalAddBtnDisabled]}
                  onPress={handleAdd} activeOpacity={0.85} disabled={!label.trim()}>
                  <Text style={s.modalAddBtnText}>Add Task</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Filter Modal ───────────────────────────────────────────────────────────
function FilterModal({ visible, current, onSelect, onClose }: {
  visible: boolean; current: SortMode; onSelect: (m: SortMode) => void; onClose: () => void;
}) {
  const opts: { id: SortMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { id: 'recent', label: 'Recently Added',        icon: 'time-outline' },
    { id: 'urgent', label: 'By Urgency (Due Date)',  icon: 'alert-circle-outline' },
    { id: 'alpha',  label: 'Alphabetically',         icon: 'text-outline' },
  ];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.modalOverlay} onPress={onClose}>
        <Pressable style={[s.modalSheet, { paddingBottom: 28 }]} onPress={() => {}}>
          <View style={s.modalHandle} />
          <Text style={s.modalTitle}>Sort Tasks</Text>
          <Text style={s.modalSubtitle}>Choose how to order tasks in each quadrant.</Text>
          {opts.map(opt => (
            <TouchableOpacity key={opt.id}
              style={[s.filterOption, current === opt.id && s.filterOptionActive]}
              onPress={() => { onSelect(opt.id); onClose(); }} activeOpacity={0.75}>
              <Ionicons name={opt.icon} size={20} color={current === opt.id ? colors.white : colors.textPrimary} />
              <Text style={[s.filterOptionText, current === opt.id && s.filterOptionTextActive]}>{opt.label}</Text>
              {current === opt.id && <Ionicons name="checkmark" size={18} color={colors.white} />}
            </TouchableOpacity>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ── Task chip ──────────────────────────────────────────────────────────────
function TaskChip({ task, bgColor, highlighted, onComplete, onDelete, onPress }: {
  task: Task; bgColor: string; highlighted: boolean;
  onComplete: () => void; onDelete: () => void; onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={[s.taskChip, { backgroundColor: bgColor }, highlighted && s.taskChipHighlighted]}>
      <TouchableOpacity onPress={onComplete} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Ionicons name="checkmark-circle-outline" size={18} color="rgba(0,0,0,0.45)" />
      </TouchableOpacity>
      <View style={s.taskChipMiddle}>
        <Text style={s.taskChipText} numberOfLines={2}>{task.label}</Text>
        {task.dueDate && <Text style={s.taskChipDate}><Ionicons name="time-outline" size={10} /> {formatDue(task.dueDate)}</Text>}
      </View>
      <TouchableOpacity
        onPress={() =>
          Alert.alert(
            'Delete task?',
            `"${task.label}" will be permanently removed.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: onDelete },
            ]
          )
        }
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <Ionicons name="trash-outline" size={15} color="rgba(0,0,0,0.35)" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// ── Quadrant card — fixed height + internal scroll ─────────────────────────
function QuadrantCard({ qid, tasks, searchQuery, onComplete, onDelete, isExpanded, onExpand, onCollapse }: {
  qid: QuadrantId; tasks: Task[]; searchQuery: string;
  onComplete: (id: string) => void; onDelete: (id: string) => void;
  isExpanded: boolean; onExpand: () => void; onCollapse: () => void;
}) {
  const meta = QUADRANTS.find(q => q.id === qid)!;
  const cardTasks = tasks.filter(t => t.quadrant === qid);
  const q = searchQuery.trim().toLowerCase();
  const router = useRouter();

  // Float matching tasks to top when searching
  const displayTasks = q.length > 0
    ? [...cardTasks].sort((a, b) => {
        const aMatch = a.label.toLowerCase().includes(q) ? 0 : 1;
        const bMatch = b.label.toLowerCase().includes(q) ? 0 : 1;
        return aMatch - bMatch;
      })
    : cardTasks;

  return (
    <View style={[s.card, meta.cardStyle]}>
      <TouchableOpacity
        style={s.cardHeader}
        onPress={isExpanded ? onCollapse : onExpand}
        activeOpacity={0.7}
      >
        <Text style={s.cardTitle}>{meta.title}</Text>
        <View>
          <Ionicons
            name={isExpanded ? 'contract-outline' : 'expand-outline'}
            size={16}
            color="rgba(0,0,0,0.35)"
          />
        </View>
      </TouchableOpacity>
      {displayTasks.length === 0 ? (
        <TouchableOpacity
          onPress={isExpanded ? onCollapse : onExpand}
          activeOpacity={0.7}
          style={{ flex: 1 }}
        >
          <Text style={s.cardDescription}>{meta.description}</Text>
        </TouchableOpacity>
      ) : (
        <ScrollView
          style={s.cardInnerScroll}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          <View style={s.taskChipList}>
            {displayTasks.map(task => (
              <TaskChip key={task.id} task={task} bgColor={meta.taskBg}
                highlighted={q.length > 0 && task.label.toLowerCase().includes(q)}
                onComplete={() => onComplete(task.id)} onDelete={() => onDelete(task.id)}
                 onPress={() => router.push(`/view-tasks?id=${task.id}`)}/>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

// ── Bottom tab ─────────────────────────────────────────────────────────────
function BottomTab({ icon, label, isActive, onPress }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; isActive: boolean; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={s.tabItem} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name={icon} size={22} color={isActive ? colors.tabActive : colors.tabInactive} />
      <Text style={[s.tabLabel, isActive ? s.tabLabelActive : s.tabLabelInactive]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Search bar ─────────────────────────────────────────────────────────────
function SearchBar({ query, onChange, onClose }: { query: string; onChange: (v: string) => void; onClose: () => void }) {
  return (
    <View style={s.inlineSearchBar}>
      <Ionicons name="search-outline" size={18} color={colors.textMuted} />
      <TextInput
        style={s.inlineSearchInput}
        placeholder="Search tasks…"
        placeholderTextColor={colors.textMuted}
        value={query} onChangeText={onChange}
        autoFocus returnKeyType="search"
      />
      <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="close-circle" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

// ── Recently Completed inline panel ───────────────────────────────────────
function CompletedPanel() {
  const { completedTasks, undoTask } = useTaskContext();

  if (completedTasks.length === 0) {
    return (
      <View style={cp.emptyState}>
        <Ionicons name="checkmark-done-circle-outline" size={56} color={colors.goodToKnow} />
        <Text style={cp.emptyTitle}>Nothing yet!</Text>
        <Text style={cp.emptyBody}>Tick off a task on your dashboard and it'll show up here.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={completedTasks}
      keyExtractor={item => item.id}
      contentContainerStyle={{ padding: spacing.lg, gap: 10 }}
      scrollEnabled
      ListHeaderComponent={<Text style={cp.retentionNote}>Completed tasks are kept for 7 days.</Text>}
      renderItem={({ item }) => (
        <View style={cp.row}>
          <View style={[cp.circle, { backgroundColor: QUADRANT_COLORS[item.quadrant] }]}>
            <Ionicons name="checkmark" size={15} color="#fff" />
          </View>
          <View style={cp.mid}>
            <Text style={cp.label}>{item.label}</Text>
            <View style={cp.meta}>
              <View style={[cp.badge, { backgroundColor: QUADRANT_COLORS[item.quadrant] }]}>
                <Text style={cp.badgeText}>{QUADRANT_LABELS[item.quadrant]}</Text>
              </View>
              <Text style={cp.time}>{formatCompleted(item.completedAt)}</Text>
            </View>
          </View>
          <TouchableOpacity style={cp.undoBtn} onPress={() => undoTask(item.id)} activeOpacity={0.7}>
            <Ionicons name="arrow-undo-outline" size={13} color={colors.textSecondary} />
            <Text style={cp.undoText}>Undo</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

// Completed panel styles
const cp = StyleSheet.create({
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: spacing.md, paddingTop: 60 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, fontFamily: fonts.heading },
  emptyBody:  { fontSize: 14, color: colors.textMuted, fontFamily: fonts.body, textAlign: 'center', lineHeight: 20 },
  row:        { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 2 },
  circle:     { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md, flexShrink: 0 },
  mid:        { flex: 1 },
  label:      { fontSize: 14, fontWeight: '600', color: colors.textPrimary, fontFamily: fonts.body, marginBottom: 4 },
  meta:       { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge:      { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full },
  badgeText:  { fontSize: 10, fontWeight: '600', color: colors.textPrimary, fontFamily: fonts.body },
  time:       { fontSize: 11, color: colors.textMuted, fontFamily: fonts.body },
  undoBtn:    { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 9, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1, borderColor: '#DDDDE8', backgroundColor: colors.background, marginLeft: spacing.sm, flexShrink: 0 },
  undoText:      { fontSize: 11, fontWeight: '600', color: colors.textSecondary, fontFamily: fonts.body },
  retentionNote: { fontSize: 12, color: colors.textMuted, fontFamily: fonts.body, fontStyle: 'italic', textAlign: 'center', marginTop: 8 },
});

// ── Tailor panel ──────────────────────────────────────────────────────────
function TailorPanel() {
  const [selected, setSelected] = useState<Set<TailorCategoryId>>(
    new Set(TAILOR_CATEGORIES.map(c => c.id))
  );
  const toggle = (id: TailorCategoryId) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  return (
    <ScrollView contentContainerStyle={ts.scroll} showsVerticalScrollIndicator={false}>
      <Text style={ts.subtitle}>
        Add a few details so we can personalise your{'\n'}reminders to your world
      </Text>
      <View style={ts.list}>
        {TAILOR_CATEGORIES.map(cat => {
          const isSelected = selected.has(cat.id);
          return (
            <TouchableOpacity key={cat.id} style={ts.row} onPress={() => toggle(cat.id)} activeOpacity={0.8}>
              <View style={[ts.pill, isSelected && ts.pillSelected]}>
                <Text style={[ts.pillText, isSelected && ts.pillTextSelected]}>{cat.label}</Text>
              </View>
              <Ionicons name={cat.icon} size={32} color={colors.textPrimary} style={ts.icon} />
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={ts.note}>You can come back and update these at any time.</Text>
    </ScrollView>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────────
export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tasks, completeTask, deleteTask, refreshTasks, isLoading } = useTaskContext();

  const [firstName, setFirstName] = useState('');

  useEffect(() => {
    refreshTasks();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setFirstName(session?.user?.user_metadata?.first_name?.trim() ?? '');
      });
    }, [])
  );

  const [activeTab,     setActiveTab]     = useState<ActiveTab>('dashboard');
  const [addVisible,    setAddVisible]    = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchQuery,   setSearchQuery]   = useState('');
  const [sortMode,      setSortMode]      = useState<SortMode>('recent');
  const [expandedQuadrant, setExpandedQuadrant] = useState<QuadrantId | null>(null);

  const quadrantAnim = {
    duration: 280,
    create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    update: { type: LayoutAnimation.Types.easeInEaseOut },
    delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  };
  const expandQuadrant = (qid: QuadrantId) => {
    LayoutAnimation.configureNext(quadrantAnim);
    setExpandedQuadrant(qid);
  };
  const collapseQuadrant = () => {
    LayoutAnimation.configureNext(quadrantAnim);
    setExpandedQuadrant(null);
  };

  const sortedTasks = useMemo(() => {
    const copy = [...tasks];
    if (sortMode === 'alpha')  return copy.sort((a, b) => a.label.localeCompare(b.label));
    if (sortMode === 'urgent') return copy.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1; if (!b.dueDate) return -1;
      return a.dueDate.getTime() - b.dueDate.getTime();
    });
    return copy.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [tasks, sortMode]);

  const sortLabel: Record<SortMode, string> = { recent: 'Recent', urgent: 'Urgent', alpha: 'A–Z' };
  const handleCloseSearch = () => { setSearchOpen(false); setSearchQuery(''); };

  return (
    <SafeAreaView style={s.safeArea} edges={['top', 'left', 'right']}>

      {/* ── Header (always visible) ── */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <Text style={s.greeting}>Hi {firstName || 'there'}</Text>
          <Text style={s.subtitle}>
            {activeTab === 'completed' ? "Tasks you've finished." : activeTab === 'tailor' ? "Personalise your task list." : "Let's see what needs tackling."}
          </Text>
        </View>
        <View style={s.headerRight}>
          {activeTab === 'dashboard' && (
            <>
              <TouchableOpacity style={[s.iconButton, filterVisible && s.iconButtonActive]}
                onPress={() => setFilterVisible(true)} activeOpacity={0.7}>
                <Ionicons name="filter-outline" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity style={[s.iconButton, searchOpen && s.iconButtonActive]}
                onPress={() => setSearchOpen(v => !v)} activeOpacity={0.7}>
                <Ionicons name="search-outline" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity style={s.iconButton} onPress={() => router.push('/dashboard/settings')} activeOpacity={0.7}>
            <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Tab content ── */}
      {activeTab === 'dashboard' && (
        <View style={{ flex: 1 }}>
          {searchOpen && <SearchBar query={searchQuery} onChange={setSearchQuery} onClose={handleCloseSearch} />}

          <View style={s.heroSection}>
            <Text style={s.overviewText}>This is your overview. A quick snapshot of what is coming up.</Text>
            {tasks.length > 0 && (
              <TouchableOpacity style={s.sortBadge} onPress={() => setFilterVisible(true)}>
                <Ionicons name="swap-vertical-outline" size={12} color={colors.white} />
                <Text style={s.sortBadgeText}>Sorted: {sortLabel[sortMode]}</Text>
              </TouchableOpacity>
            )}
            {searchOpen && searchQuery.trim() && (
              <Text style={s.searchHint}>Highlighting "<Text style={{ fontWeight: '700' }}>{searchQuery}</Text>"</Text>
            )}
          </View>

          {isLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={colors.textPrimary} />
            </View>
          ) : (
            <View style={s.cardGrid}>
              {expandedQuadrant ? (
                <QuadrantCard
                  qid={expandedQuadrant}
                  tasks={sortedTasks}
                  searchQuery={searchQuery}
                  onComplete={completeTask}
                  onDelete={deleteTask}
                  isExpanded={true}
                  onExpand={() => {}}
                  onCollapse={collapseQuadrant}
                />
              ) : (
                <>
                  <View style={s.cardRow}>
                    <QuadrantCard qid="do-now"       tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} onDelete={deleteTask} isExpanded={false} onExpand={() => expandQuadrant('do-now')}       onCollapse={() => {}} />
                    <QuadrantCard qid="plan-ahead"   tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} onDelete={deleteTask} isExpanded={false} onExpand={() => expandQuadrant('plan-ahead')}   onCollapse={() => {}} />
                  </View>
                  <View style={s.cardRow}>
                    <QuadrantCard qid="good-to-know" tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} onDelete={deleteTask} isExpanded={false} onExpand={() => expandQuadrant('good-to-know')} onCollapse={() => {}} />
                    <QuadrantCard qid="for-later"    tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} onDelete={deleteTask} isExpanded={false} onExpand={() => expandQuadrant('for-later')}    onCollapse={() => {}} />
                  </View>
                </>
              )}
            </View>
          )}

          <View style={s.addButtonWrapper}>
            <TouchableOpacity style={s.addButton} onPress={() => router.push('/tasks/create')} activeOpacity={0.85}>
              <Ionicons name="add" size={20} color={colors.addButtonText} style={{ marginRight: 6 }} />
              <Text style={s.addButtonText}>Add Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {activeTab === 'completed' && (
        <View style={{ flex: 1 }}>
          <CompletedPanel />
        </View>
      )}

      {activeTab === 'tailor' && (
        <View style={{ flex: 1 }}>
          <TailorPanel />
        </View>
      )}

      {/* ── Bottom Tab Bar ── */}
      <View style={[s.tabBar, { paddingBottom: insets.bottom || spacing.sm }]}>
        <BottomTab icon="home-outline"            label="Home"               isActive={activeTab === 'dashboard'} onPress={() => setActiveTab('dashboard')} />
        <BottomTab icon="checkmark-circle-outline" label={'Recently\nCompleted'} isActive={activeTab === 'completed'} onPress={() => setActiveTab('completed')} />
        <BottomTab icon="options-outline"          label={'Tailor My\nTasks'}    isActive={activeTab === 'tailor'}    onPress={() => setActiveTab('tailor')} />
        <BottomTab icon="help-circle-outline"      label="Help"               isActive={activeTab === 'help'}      onPress={() => router.push('/dashboard/help')} />
      </View>

      <AddTaskModal visible={addVisible} onClose={() => setAddVisible(false)} />
      <FilterModal  visible={filterVisible} current={sortMode} onSelect={setSortMode} onClose={() => setFilterVisible(false)} />
    </SafeAreaView>
  );
}