import { styles } from "@/styles/viewTasksStyles";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';

type task = {
  id: number
  name: string
  due: string
  appliesTo: string
  frequency: string
  reminderType: string
  notes: string
  completed: boolean
}

export default function ViewTasks() { // for now im just going to list some buttons of tasks, and when clicked on it shows the details.
  const initialTask = {
    id: 1,
    name: "Take Medication",
    due: new Date().toLocaleDateString(),
    appliesTo: "Me",
    frequency: "Daily",
    reminderType: "Push Notification",
    notes: "Take with 200ml water",
    completed: false
  };

  const [task, setTask] = useState(initialTask);

  const [isOpen, setIsOpen] = useState(false);
  const [editedTask, setEditedTask] = useState<task>(initialTask);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(task));
  }, [task]);

  const shareTask = () => {
    // open share menu
  }

  const remindMe = () => {
    // set notification
  }

  const editTask = () => {
    setEditedTask(task);
    setIsOpen(true);
  }

  const closeEditTask = () => {
    setTask(editedTask);
    setIsOpen(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your detailed task view</Text>
      <Text style={styles.subText}>{task.name}</Text>

      <View style ={styles.infoBox}> 
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Due:</Text> {task.due}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Task applies to:</Text> {task.appliesTo}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Frequency:</Text> {task.frequency}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Reminder Type:</Text> {task.reminderType}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Notes:</Text> {task.notes}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text>
            <Text style={styles.boldText}>Completed:</Text> {task.completed ? 'Yes' : 'No'}
          </Text>
        </View>
      </View>

      <Text style={styles.header}>Actions</Text>
      <View style={styles.container}> 
        <TouchableOpacity style={[styles.button, styles.buttonBlue]} onPress={() => setTask(prev => ({ ...prev, completed: true }))}>
          <Text style={styles.buttonText} >Mark as done</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGreen]} onPress={shareTask}>
          <Text style={styles.buttonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={remindMe}>
          <Text style={styles.buttonText}>Remind Me</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container2}>
          <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={editTask}>
            <Text style={styles.buttonText}>Edit Task</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={() => router.push("/")}>
            <Text style={styles.buttonText}>Dismiss</Text>
          </TouchableOpacity>
      </View>

      {isOpen && (
        <Modal visible={isOpen} transparent animationType="slide" onRequestClose={closeEditTask}>
          <View style={styles.modalOverlay}> 
            <View style={styles.modalContent}>
              <Text style={styles.header}>
                Edit Task
              </Text>

              <Text style={styles.subText}>Name:</Text>
              <TextInput
                style={styles.singleLineInput}
                value={editedTask.name}
                onChangeText={text => setEditedTask(prev => ({ ...prev, name: text }))}
                placeholder="Edit name..."
              />

              <Text style={styles.subText}>Due:</Text>
              <TextInput
                style={styles.singleLineInput}
                value={editedTask.due}
                onChangeText={text => setEditedTask(prev => ({ ...prev, due: text }))}
                placeholder="Edit due date..."
              />

              <Text style={styles.subText}>Applies to:</Text>
              <TextInput
                style={styles.singleLineInput}
                value={editedTask.appliesTo}
                onChangeText={text => setEditedTask(prev => ({ ...prev, appliesTo: text }))}
                placeholder="Edit applies to..."
              />

              <Text style={styles.subText}>Frequency:</Text>
              <TextInput
                style={styles.singleLineInput}
                value={editedTask.frequency}
                onChangeText={text => setEditedTask(prev => ({ ...prev, frequency: text }))}
                placeholder="Edit frequency..."
              />

              <Text style={styles.subText}>Reminder Type:</Text>
              <TextInput
                style={styles.singleLineInput}
                value={editedTask.reminderType}
                onChangeText={text => setEditedTask(prev => ({ ...prev, reminderType: text }))}
                placeholder="Edit reminder type..."
              />

              <Text style={styles.subText}>Notes:</Text>
              <TextInput
                style={styles.input}
                value={editedTask.notes}
                onChangeText={text => setEditedTask(prev => ({ ...prev, notes: text }))}
                placeholder="Edit notes..."
                multiline
                numberOfLines={4}
              />
              
              <TouchableOpacity style={[styles.button, styles.buttonGrey]} onPress={closeEditTask}>
                <Text style={styles.buttonText}> Close </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

    </View>
  );
}