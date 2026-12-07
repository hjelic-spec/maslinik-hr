import { Stack } from 'expo-router';
import { Colors } from '../../../lib/constants';
import { AuthGuard } from '../../../components/AuthGuard';

export default function GrovesLayout() {
  return (
    <AuthGuard>
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Maslinici' }} />
      <Stack.Screen name="new" options={{ title: 'Novi maslinik' }} />
      <Stack.Screen name="[id]" options={{ title: 'Maslinik' }} />
      <Stack.Screen name="tree/new" options={{ title: 'Novo stablo' }} />
      <Stack.Screen name="tree/[treeId]" options={{ title: 'Stablo' }} />
      <Stack.Screen name="tree/phenology" options={{ title: 'Fenologija' }} />
      <Stack.Screen name="soil-analysis" options={{ title: 'Analiza tla' }} />
      <Stack.Screen name="leaf-analysis" options={{ title: 'Analiza lista' }} />
      <Stack.Screen name="fertilization" options={{ title: 'Gnojidba' }} />
      <Stack.Screen name="traps" options={{ title: 'Nova lovka' }} />
      <Stack.Screen name="trap-count" options={{ title: 'Evidencija ulova' }} />
      <Stack.Screen name="spray-log" options={{ title: 'Tretiranje' }} />
      <Stack.Screen name="irrigation" options={{ title: 'Navodnjavanje' }} />
      <Stack.Screen name="harvest" options={{ title: 'Evidencija berbe' }} />
      <Stack.Screen name="oil-pressing" options={{ title: 'Prerada u uljari' }} />
      <Stack.Screen name="oil-quality" options={{ title: 'Kvaliteta ulja' }} />
      <Stack.Screen name="tree/observation" options={{ title: 'Zapažanje' }} />
      <Stack.Screen name="tree/disease" options={{ title: 'Detekcija bolesti' }} />
      <Stack.Screen name="tree/growth" options={{ title: 'Praćenje rasta' }} />
    </Stack>
    </AuthGuard>
  );
}
