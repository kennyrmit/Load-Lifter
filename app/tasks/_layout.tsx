import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../styles/dashboardStyles';
import { TaskProvider } from '../../context/TaskContext';

export default function RootLayout() {
  return (
    <TaskProvider>
      <StatusBar style="dark" backgroundColor={colors.background} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      />
    </TaskProvider>
  );
}