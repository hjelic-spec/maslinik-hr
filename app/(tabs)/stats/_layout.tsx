import { Stack } from 'expo-router';
import { Colors } from '../../../lib/constants';

export default function StatsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Statistika' }} />
      <Stack.Screen name="expenses" options={{ title: 'Troškovi' }} />
    </Stack>
  );
}
