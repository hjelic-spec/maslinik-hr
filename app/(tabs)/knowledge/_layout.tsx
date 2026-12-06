import { Stack } from 'expo-router';
import { Colors } from '../../../lib/constants';

export default function KnowledgeLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Baza znanja' }} />
      <Stack.Screen name="[articleId]" options={{ title: 'Članak' }} />
      <Stack.Screen name="regulation" options={{ title: 'Regulativa' }} />
    </Stack>
  );
}
