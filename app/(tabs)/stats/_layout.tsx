import { Stack } from 'expo-router';
import { Colors } from '../../../lib/constants';
import { AuthGuard } from '../../../components/AuthGuard';

export default function StatsLayout() {
  return (
    <AuthGuard>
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
    </AuthGuard>
  );
}
