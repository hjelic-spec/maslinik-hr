import { Stack } from 'expo-router';
import { Colors } from '../../../lib/constants';

export default function WorkLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Radovi' }} />
      <Stack.Screen name="new" options={{ title: 'Novi rad' }} />
    </Stack>
  );
}
