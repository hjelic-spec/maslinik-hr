import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWorkStore } from '../../../stores/work';
import { useAuthStore } from '../../../stores/auth';
import { getCategoryLabel, getCategoryColor } from '../../../lib/api-work';
import type { WorkLog } from '../../../lib/types';

function WorkLogCard({ log }: { log: WorkLog }) {
  const category = log.work_type?.category ?? 'ostalo';
  return (
    <View style={styles.card}>
      <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(category) }]} />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{log.work_type?.name ?? 'Rad'}</Text>
        <Text style={styles.cardCategory}>{getCategoryLabel(category)}</Text>
        {log.product_name && (
          <Text style={styles.cardDetail}>Sredstvo: {log.product_name} {log.product_dose ? `(${log.product_dose})` : ''}</Text>
        )}
        {log.duration_minutes && (
          <Text style={styles.cardDetail}>Trajanje: {log.duration_minutes} min</Text>
        )}
        {log.notes && <Text style={styles.cardNotes} numberOfLines={2}>{log.notes}</Text>}
      </View>
      <Text style={styles.cardDate}>
        {new Date(log.performed_at).toLocaleDateString('hr-HR')}
      </Text>
    </View>
  );
}

export default function WorkScreen() {
  const router = useRouter();
  const { workLogs, loading, loadWorkLogs } = useWorkStore();
  const { user } = useAuthStore();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      await loadWorkLogs({ organizationId: user.user_metadata?.organization_id });
      if (!cancelled) setLoaded(true);
    })();

    return () => { cancelled = true; };
  }, [user, loadWorkLogs]);

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {workLogs.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="construct-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Nema evidentiranih radova</Text>
          <Text style={styles.emptyText}>Dodajte rad putem maslinika ili stabla</Text>
        </View>
      ) : (
        <FlatList
          data={workLogs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <WorkLogCard log={item} />}
          contentContainerStyle={styles.list}
        />
      )}

      <Pressable
        style={styles.fab}
        onPress={() => router.push('/(tabs)/work/new')}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.xl },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  list: { padding: Spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md,
    marginBottom: Spacing.sm, gap: Spacing.sm,
  },
  categoryDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  cardCategory: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  cardDetail: { fontSize: FontSize.sm, color: Colors.text, marginTop: Spacing.xs },
  cardNotes: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.xs },
  cardDate: { fontSize: FontSize.xs, color: Colors.textSecondary },
  fab: {
    position: 'absolute', bottom: Spacing.lg, right: Spacing.lg,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27, shadowRadius: 4.65,
  },
});
