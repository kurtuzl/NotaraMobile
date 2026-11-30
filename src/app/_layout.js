import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initDatabase } from '../db/database';
import Toast from '../components/Toast';
import { C } from '../lib/theme';

// Root of the app: opens the SQLite database once, then shows the screens.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="notara.db" onInit={initDatabase}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="note/[id]" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="categories" />
        </Stack>
        <Toast />
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
