import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useAuthStore } from '../../../stores/auth';
import { useSync } from '../../../hooks/useSync';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

function QuickCard({ icon, title, value, color }: { icon: string; title: string; value: string; color: string }) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Ionicons name={icon as any} size={24} color={color} />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { user, signOut } = useAuthStore();
  const { syncing, pendingCount, pendingPhotos, doSync } = useSync();
  const { isConnected } = useNetworkStatus();

  const hasPending = pendingCount > 0 || pendingPhotos > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {(!isConnected || hasPending) && (
        <Pressable
          style={[styles.syncBar, !isConnected ? styles.syncBarOffline : styles.syncBarPending]}
          onPress={isConnected ? doSync : undefined}
        >
          {syncing ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons
              name={!isConnected ? 'cloud-offline' : 'cloud-upload'}
              size={16}
              color="#FFF"
            />
          )}
          <Text style={styles.syncText}>
            {!isConnected
              ? 'Offline način — podaci se spremaju lokalno'
              : syncing
                ? 'Sinkronizacija...'
                : `${pendingCount + pendingPhotos} promjena čeka upload`}
          </Text>
        </Pressable>
      )}

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Dobro došli,</Text>
          <Text style={styles.userName}>{user?.user_metadata?.full_name ?? 'Maslinaru'}</Text>
        </View>
        <Pressable onPress={signOut} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        <QuickCard icon="leaf" title="Stabala" value="—" color={Colors.primary} />
        <QuickCard icon="construct" title="Radovi danas" value="—" color={Colors.secondary} />
        <QuickCard icon="thermometer" title="Temperatura" value="—°C" color={Colors.info} />
        <QuickCard icon="rainy" title="Kiša (7d)" value="— mm" color={Colors.rain} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upozorenja</Text>
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
          <Text style={styles.emptyText}>Nema aktivnih upozorenja</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Današnji radovi</Text>
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={48} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema planiranih radova za danas</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: { fontSize: FontSize.md, color: Colors.textSecondary },
  userName: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  logoutBtn: { padding: Spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    borderLeftWidth: 4,
    width: '48%',
    flexGrow: 1,
    gap: Spacing.xs,
  },
  cardValue: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  cardTitle: { fontSize: FontSize.sm, color: Colors.textSecondary },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
  emptyState: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
  syncBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    padding: Spacing.sm, borderRadius: 8, marginBottom: Spacing.sm,
  },
  syncBarOffline: { backgroundColor: Colors.textSecondary },
  syncBarPending: { backgroundColor: Colors.info },
  syncText: { fontSize: FontSize.xs, color: '#FFF', flex: 1 },
});
