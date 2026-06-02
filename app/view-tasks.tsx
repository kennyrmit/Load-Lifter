import { styles } from "@/styles/viewTasksStyles";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTaskContext } from '@/context/TaskContext';

export default function ViewTasks() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, completeTask } = useTaskContext();
  const task = tasks.find(t => t.id === id);

  const [isOpen, setIsOpen] = useState(false);
  const [editedLabel, setEditedLabel] = useState('');

  if (!task) return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.header}>Task not found.</Text>
    </SafeAreaView>
  );

  const shareTask = () => {
    // TODO: implement share
  };

  const remindMe = () => {
    // TODO: implement reminder/notification
  };

  const markDone = async () => {
    await completeTask(task.id);
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.navHeader}>
        <Pressable onPress={() => router.back()}>
          <Ionicons color="#5AB9A8" name="chevron-back" size={28} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>{task.label}</Text>

      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <Text><Text style={styles.boldText}>Due:</Text> {task.dueDate ? task.dueDate.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text><Text style={styles.boldText}>Applies to:</Text> {task.appliesTo ?? '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text><Text style={styles.boldText}>Frequency:</Text> {task.frequency ?? '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text><Text style={styles.boldText}>Notes:</Text> {task.notes ?? '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text><Text style={styles.boldText}>Quadrant:</Text> {task.quadrant}</Text>
        </View>
      </View>

      <Text style={styles.header}>Actions</Text>
      <View style={styles.container}>
        <TouchableOpacity style={[styles.button, styles.buttonBlue]} onPress={markDone}>
          <Text style={styles.buttonText}>Mark as Done</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGreen]} onPress={shareTask}>
          <Text style={styles.buttonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={remindMe}>
          <Text style={styles.buttonText}>Remind Me</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container2}>
        <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={() => setIsOpen(true)}>
          <Text style={styles.buttonText}>Edit Task</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={isOpen} transparent animationType="slide" onRequestClose={() => setIsOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.header}>Edit Task</Text>

            <Text style={styles.subText}>Name:</Text>
            <TextInput
              style={styles.singleLineInput}
              value={editedLabel}
              onChangeText={setEditedLabel}
              placeholder="Edit name..."
            />

            <Text style={styles.subText}>Due:</Text>
            <TextInput
              style={styles.singleLineInput}
              placeholder="Edit due date..."
            />

            <Text style={styles.subText}>Applies to:</Text>
            <TextInput
              style={styles.singleLineInput}
              placeholder="Edit applies to..."
            />

            <Text style={styles.subText}>Frequency:</Text>
            <TextInput
              style={styles.singleLineInput}
              placeholder="Edit frequency..."
            />

            <Text style={styles.subText}>Notes:</Text>
            <TextInput
              style={styles.input}
              placeholder="Edit notes..."
              multiline
              numberOfLines={4}
            />

            <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={() => setIsOpen(false)}>
              <Text style={styles.buttonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
    </SafeAreaView>
  );
}