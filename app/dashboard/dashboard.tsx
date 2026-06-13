// Dashboard: the main screen after login. Renders the four task quadrants (Do Now / Plan Ahead
// / Good to Know / For Later), the Tailor My Tasks hub, the recently-completed list and help.
// Tasks come from TaskContext; getDisplayQuadrant below promotes due-soon tasks into "Do Now"
// for display without changing their stored quadrant.
import React, { useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Alert, View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  Pressable, Modal, TextInput, KeyboardAvoidingView, Platform,
  FlatList, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { dashboardStyles as s, colors, fonts, spacing, radius } from '../styles/dashboardStyles';
import { useTaskContext, QuadrantId, Task } from '../../context/TaskContext';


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

type TailorCategoryId = 'children' | 'pets' | 'cars' | 'partner' | 'ageing-parents' | 'sports' | 'where-you-live' | 'changes-people-pets';
const TAILOR_CATEGORIES: { id: TailorCategoryId; label: string; description: string; icon: keyof typeof Ionicons.glyphMap; route: string }[] = [
  { id: 'children',            label: 'Children',             description: 'Add names and ages so we can tailor school, health and birthday tasks.',                         icon: 'people-outline',  route: '/personalise/children' },
  { id: 'pets',                label: 'Pets',                 description: 'Add types and names so we can surface grooming, vet and registration reminders.',               icon: 'paw-outline',     route: '/personalise/pets' },
  { id: 'cars',                label: 'Cars',                 description: 'Add car details so we can surface servicing, insurance and registration reminders.',            icon: 'car-outline',     route: '/personalise/cars' },
  { id: 'partner',             label: 'Partner',              description: 'Add age so we can personalise health and relationship tasks.',                                  icon: 'heart-outline',   route: '/personalise/partner' },
  { id: 'ageing-parents',      label: 'Ageing Parents',       description: 'Add names and living situations so we can support elder care and health tasks.',                icon: 'walk-outline',    route: '/personalise/parents' },
  { id: 'sports',              label: 'Sports & Hobbies',     description: 'Add sports and activities so we can handle registrations, schedules and equipment.',            icon: 'trophy-outline',  route: '/personalise/sports' },
  { id: 'where-you-live',      label: 'Where you live',       description: 'Add your home type so we can surface the right household tasks.',                              icon: 'home-outline',    route: '/personalise/where-you-live' },
  { id: 'changes-people-pets', label: 'Changes to People & Pets', description: 'Remove a person, pet or car to hide their associated tasks.',                             icon: 'refresh-outline', route: '/personalise/changes' },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function formatDue(date: Date | null): string {
  if (!date) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(date);
  due.setHours(0, 0, 0, 0);
  if (due.getTime() === today.getTime()) return 'Today';
  if (due < today) {
    const days = Math.round((today.getTime() - due.getTime()) / 86400000);
    return `${days} day${days === 1 ? '' : 's'} overdue`;
  }
  return date.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(date: Date | null): boolean {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

const ESCALATION_DAYS: Record<string, number> = {
  weekly:                 1,
  monthly:                3,
  quarterly:              7,
  every_6_months:         14,
  annually:               30,
  every_x_years:          30,
  specific_date:          7,
  seasonal_weather_based: 0,
  as_needed_user_decides: 0,
  triggered_by_event:     0,
  manual_reminder:        0,
};

// Computes which quadrant a task is *displayed* in (its stored quadrant may differ). A task
// with a due date escalates into "do-now" once it falls within an escalation window that scales
// with its frequency (ESCALATION_DAYS) — a weekly task escalates 1 day out, an annual one 30
// days out. Frequencies with no natural window fall back to a 3-day minimum; undated tasks stay put.
function getDisplayQuadrant(task: Task): QuadrantId {
  if (!task.dueDate) return task.quadrant;
  const frequencyThreshold = task.frequency ? (ESCALATION_DAYS[task.frequency] ?? 3) : 3;
  const threshold = frequencyThreshold === 0 ? 3 : frequencyThreshold;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  const daysUntilDue = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (daysUntilDue <= threshold) return 'do-now';
  return task.quadrant;
}

// Relative "time ago" label for completed tasks (Just now / 5m ago / 2h ago / 3d ago / date).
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
// ── Add Task Modal ─────────────────────────────────────────────────────────
function AddTaskModal({ visible, onClose }: { visible: boolean; onClose: () => void; }) {
  const { addTask } = useTaskContext();
  const [step,     setStep]     = useState<'pick' | 'details'>('pick');
  const [quadrant, setQuadrant] = useState<QuadrantId | null>(null);
  const [label,    setLabel]    = useState('');
  const [selDate,  setSelDate]  = useState<Date | null>(null);

  const reset = () => {
    setStep('pick'); setQuadrant(null); setLabel(''); setSelDate(null);
  };
  const handleClose = () => { reset(); onClose(); };

  const handleAdd = async () => {
    if (!quadrant || !label.trim()) return;
    try {
      await addTask(label.trim(), quadrant, selDate);
    } catch (err) {
      console.error('handleAdd error:', err);
    }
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
                <CalendarPicker selected={selDate} onSelect={setSelDate} />

                {selDate && (
                  <TouchableOpacity style={s.clearDateBtn} onPress={() => setSelDate(null)}>
                    <Text style={s.clearDateText}>Clear date</Text>
                  </TouchableOpacity>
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
function TaskChip({ task, bgColor, highlighted, onComplete, onPress }: {
  task: Task; bgColor: string; highlighted: boolean;
  onComplete: () => void; onPress: () => void;
}) {
  const [isDismissOpen, setIsDismissOpen] = useState(false);
  const { dismissOccurrence, dismissTask } = useTaskContext();

  return (
    <>
      <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={[s.taskChip, { backgroundColor: bgColor }, highlighted && s.taskChipHighlighted]}>
        <TouchableOpacity onPress={async () => { try { await onComplete(); } catch (err) { console.error('completeTask error:', err); } }} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
          <Ionicons name="checkmark-circle-outline" size={18} color="rgba(0,0,0,0.45)" />
        </TouchableOpacity>
        <View style={s.taskChipMiddle}>
          <Text style={s.taskChipText} numberOfLines={2}>{task.label}</Text>
          {task.dueDate && (() => {
            const overdue = isOverdue(task.dueDate);
            return (
              <Text style={overdue ? s.taskChipDateOverdue : s.taskChipDate}>
                <Ionicons name={overdue ? 'alert-circle-outline' : 'time-outline'} size={10} />
                {' '}{formatDue(task.dueDate)}
              </Text>
            );
          })()}
        </View>
        <TouchableOpacity
          onPress={() => setIsDismissOpen(true)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="trash-outline" size={15} color="rgba(0,0,0,0.35)" />
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal visible={isDismissOpen} transparent animationType="fade" onRequestClose={() => setIsDismissOpen(false)}>
        <Pressable style={[s.modalOverlay, { justifyContent: 'center', alignItems: 'center', padding: 24 }]} onPress={() => setIsDismissOpen(false)}>
          <Pressable style={[s.modalSheet, { borderRadius: 20, width: '100%', paddingBottom: 8 }]} onPress={() => {}}>
            <Text style={s.modalTitle}>Dismiss task</Text>
            {(() => {
              const noOccurrenceDismiss = task.frequency === 'as_needed_user_decides';
              const occurrenceDesc = noOccurrenceDismiss
                ? 'Not available for this task type. Use "Dismiss permanently" to remove it.'
                : 'Skips this instance. Recurring tasks will reappear on schedule.';
              return (
                <TouchableOpacity
                  style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#EDEDED', opacity: noOccurrenceDismiss ? 0.35 : 1 }}
                  activeOpacity={0.75}
                  disabled={noOccurrenceDismiss}
                  onPress={async () => {
                    setIsDismissOpen(false);
                    try { await dismissOccurrence(task.id); } catch (err) { console.error('dismissOccurrence error:', err); }
                  }}
                >
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary, fontFamily: fonts.bodyMedium, marginBottom: 3 }}>Dismiss this occurrence</Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, fontFamily: fonts.body, lineHeight: 18 }}>
                    {occurrenceDesc}
                  </Text>
                </TouchableOpacity>
              );
            })()}
            <TouchableOpacity
              style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#EDEDED' }}
              activeOpacity={0.75}
              onPress={async () => {
                setIsDismissOpen(false);
                try { await dismissTask(task.id); } catch (err) { console.error('dismissTask error:', err); }
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary, fontFamily: fonts.bodyMedium, marginBottom: 3 }}>Dismiss permanently</Text>
              <Text style={{ fontSize: 13, color: colors.textSecondary, fontFamily: fonts.body, lineHeight: 18 }}>Removes this task entirely.</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ paddingVertical: 13, marginTop: 8, alignItems: 'center', borderRadius: 16, backgroundColor: '#F0F0EE' }}
              activeOpacity={0.75}
              onPress={() => setIsDismissOpen(false)}
            >
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textSecondary, fontFamily: fonts.bodyMedium }}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

// ── Quadrant card — fixed height + internal scroll ─────────────────────────
function QuadrantCard({ qid, tasks, searchQuery, onComplete, isExpanded, onExpand, onCollapse }: {
  qid: QuadrantId; tasks: Task[]; searchQuery: string;
  onComplete: (id: string) => void;
  isExpanded: boolean; onExpand: () => void; onCollapse: () => void;
}) {
  const meta = QUADRANTS.find(q => q.id === qid);
  const cardTasks = tasks.filter(t => getDisplayQuadrant(t) === qid);
  const q = searchQuery.trim().toLowerCase();
  const router = useRouter();

  if (!meta) return null;

  // Float matching tasks to top when searching; float overdue to top otherwise
  const displayTasks = q.length > 0
    ? [...cardTasks].sort((a, b) => {
        const aMatch = (a.label ?? '').toLowerCase().includes(q) ? 0 : 1;
        const bMatch = (b.label ?? '').toLowerCase().includes(q) ? 0 : 1;
        return aMatch - bMatch;
      })
    : [...cardTasks].sort((a, b) => {
        const aOver = isOverdue(a.dueDate) ? 0 : 1;
        const bOver = isOverdue(b.dueDate) ? 0 : 1;
        return aOver - bOver;
      });

  const DO_NOW_CAP = 5;
  const isCapped = qid === 'do-now' && !isExpanded && displayTasks.length > DO_NOW_CAP;
  const visibleTasks = isCapped ? displayTasks.slice(0, DO_NOW_CAP) : displayTasks;
  const hiddenCount = isCapped ? displayTasks.length - DO_NOW_CAP : 0;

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
        >
          <View style={s.taskChipList}>
            {visibleTasks.map(task => (
              <TaskChip key={task.id} task={task} bgColor={meta.taskBg}
                highlighted={q.length > 0 && (task.label ?? '').toLowerCase().includes(q)}
                onComplete={() => onComplete(task.id)}
                onPress={() => router.push(`/view-tasks?id=${task.id}`)}/>
            ))}
          </View>
          {hiddenCount > 0 && (
            <TouchableOpacity onPress={onExpand} activeOpacity={0.7} style={s.showMoreBtn}>
              <Text style={s.showMoreText}>+ {hiddenCount} more</Text>
            </TouchableOpacity>
          )}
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
  const { completedTasks, undoTask, clearCompletedTasks } = useTaskContext();
  const [isClearing, setIsClearing] = useState(false);

  const handleClear = () => {
    Alert.alert(
      'Clear all completed',
      'This will permanently delete all completed tasks.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setIsClearing(true);
            try {
              await clearCompletedTasks();
            } catch {
              Alert.alert('Error', 'Could not clear tasks. Please try again.');
            } finally {
              setIsClearing(false);
            }
          },
        },
      ],
    );
  };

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
      style={{ flex: 1 }}
      data={completedTasks}
      keyExtractor={item => item.id ?? `fallback-${Math.random()}`}
      contentContainerStyle={{ padding: spacing.lg, gap: 10 }}
      scrollEnabled
      ListHeaderComponent={
        <View style={cp.listHeader}>
          <Text style={cp.retentionNote}>Clear to permanently remove completed tasks.</Text>
          <TouchableOpacity
            onPress={handleClear}
            disabled={isClearing}
            activeOpacity={0.7}
            style={[cp.clearBtn, isClearing && { opacity: 0.4 }]}
          >
            <Text style={cp.clearBtnText}>{isClearing ? 'Clearing…' : 'Clear'}</Text>
          </TouchableOpacity>
        </View>
      }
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
          {!item.recurringChildId || !completedTasks.some(t => t.id === item.recurringChildId) ? (
            <TouchableOpacity style={cp.undoBtn} onPress={async () => { try { await undoTask(item.id); } catch (err) { console.error('undoTask error:', err); } }} activeOpacity={0.7}>
              <Ionicons name="arrow-undo-outline" size={13} color={colors.textSecondary} />
              <Text style={cp.undoText}>Undo</Text>
            </TouchableOpacity>
          ) : null}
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
  listHeader:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  retentionNote: { fontSize: 12, color: colors.textMuted, fontFamily: fonts.body, fontStyle: 'italic', flexShrink: 1, marginRight: 8 },
  clearBtn:     { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, backgroundColor: '#EDEDED' },
  clearBtnText: { fontSize: 12, fontFamily: fonts.body, color: colors.textSecondary },
});

// ── Tailor panel ──────────────────────────────────────────────────────────
function TailorPanel() {
  const router = useRouter();
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40, gap: 12 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
        Add details so your task list reflects your real life.
      </Text>
      {TAILOR_CATEGORIES.map(cat => (
        <TouchableOpacity
          key={cat.id}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md }}
          onPress={() => router.push(cat.route as any)}
          activeOpacity={0.8}
        >
          <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: colors.goodToKnow, justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name={cat.icon} size={24} color="#fff" />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.textPrimary }}>{cat.label}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.textSecondary }}>{cat.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>
      ))}
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 4 }}>
        You can come back and update these at any time.
      </Text>
    </ScrollView>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────────
export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tasks, completeTask, refreshTasks, isLoading } = useTaskContext();

  const [firstName, setFirstName] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setFirstName(session?.user?.user_metadata?.first_name?.trim() ?? '');
      }).catch(() => {});
      refreshTasks().catch(err => console.error('useFocusEffect refreshTasks error:', err));
    }, [refreshTasks])
  );

  const [activeTab,     setActiveTab]     = useState<ActiveTab>('dashboard');
  const [addVisible,    setAddVisible]    = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchQuery,   setSearchQuery]   = useState('');
  const [sortMode,      setSortMode]      = useState<SortMode>('recent');
  const [expandedQuadrant, setExpandedQuadrant] = useState<QuadrantId | null>(null);

  const expandQuadrant = (qid: QuadrantId) => setExpandedQuadrant(qid);
  const collapseQuadrant = () => setExpandedQuadrant(null);

  // Orders tasks for display per the chosen sort mode: alphabetical (A–Z), by urgency (soonest
  // due first, undated last), or by most recently added (the default). Sorts a copy so the
  // context's task array isn't mutated.
  const sortedTasks = useMemo(() => {
    const copy = [...tasks];
    if (sortMode === 'alpha')  return copy.sort((a, b) => (a.label ?? '').localeCompare(b.label ?? ''));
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

          {isLoading && tasks.length === 0 ? (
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
                  isExpanded={true}
                  onExpand={() => {}}
                  onCollapse={collapseQuadrant}
                />
              ) : (
                <>
                  <View style={s.cardRow}>
                    <QuadrantCard qid="do-now"       tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} isExpanded={false} onExpand={() => expandQuadrant('do-now')}       onCollapse={() => {}} />
                    <QuadrantCard qid="plan-ahead"   tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} isExpanded={false} onExpand={() => expandQuadrant('plan-ahead')}   onCollapse={() => {}} />
                  </View>
                  <View style={s.cardRow}>
                    <QuadrantCard qid="good-to-know" tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} isExpanded={false} onExpand={() => expandQuadrant('good-to-know')} onCollapse={() => {}} />
                    <QuadrantCard qid="for-later"    tasks={sortedTasks} searchQuery={searchQuery} onComplete={completeTask} isExpanded={false} onExpand={() => expandQuadrant('for-later')}    onCollapse={() => {}} />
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