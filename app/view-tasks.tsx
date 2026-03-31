import { styles } from "@/styles/viewTasksStyles";
import { Text, TouchableOpacity, View } from 'react-native';

export default function ViewTasks() { // for now im just going to list some buttons of tasks, and when clicked on it shows the details.
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your detailed task view</Text>
      <Text style={styles.subText}>Task name goes here</Text>

      <View style ={styles.infoBox}> 
        <View style={styles.infoRow}>
          <Text style={styles.boldText}>Due: </Text>
          <Text></Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.boldText}>Task applies to: </Text>
          <Text></Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.boldText}>Frequency: </Text>
          <Text></Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.boldText}>Reminder Type: </Text>
          <Text></Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.boldText}>Notes: </Text>
          <Text></Text>
        </View>
      </View>

      <Text style={styles.header}>Actions</Text>
      <View style={styles.container}> 
        <TouchableOpacity style={[styles.button, styles.buttonBlue]} >
          <Text style={styles.buttonText}>Mark as done</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGreen]} >
          <Text style={styles.buttonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonGrey]} >
          <Text style={styles.buttonText}>Remind Me</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container2}>
          <TouchableOpacity style={[styles.button, styles.buttonGrey]} >
            <Text style={styles.buttonText}>Edit Task</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.buttonGrey]} >
            <Text style={styles.buttonText}>Dismiss</Text>
          </TouchableOpacity>
      </View>
    </View>
  );
}