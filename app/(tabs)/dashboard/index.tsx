import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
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

function PublicDashboard() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Ionicons name="leaf" size={56} color={Colors.primary} />
        <Text style={styles.heroTitle}>Maslinik.hr</Text>
        <Text style={styles.heroSubtitle}>
          Digitalna platforma za upravljanje maslinikom
        </Text>
      </View>

      <View style={styles.grid}>
        <QuickCard icon="book" title="Baza znanja" value="Članci" color={Colors.primary} />
        <QuickCard icon="cloud" title="Vrijeme" value="Prognoza" color={Colors.info} />
        <QuickCard icon="calendar" title="Kalendar" value="Radovi" color={Colors.secondary} />
        <QuickCard icon="leaf" title="Maslinici" value="Prijava" color={Colors.textLight} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Slobodan pristup</Text>
        <Text style={styles.featureText}>
          Pregledajte bazu znanja o maslinarstvu, vremensku prognozu i kalendar radova bez registracije.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>S korisničkim računom</Text>
        <Text style={styles.featureText}>
          Evidentirajte maslinike, stabla, radove, berbu, kvalitetu ulja i troškove. Pratite zdravlje stabala i dobijte personalizirane preporuke.
        </Text>
        <View style={styles.authButtons}>
          <Pressable style={styles.loginBtnPrimary} onPress={() => router.push('/(auth)/login')}>
            <Ionicons name="log-in-outline" size={18} color="#FFF" />
            <Text style={styles.loginBtnText}>Prijavi se</Text>
          </Pressable>
          <Pressable style={styles.registerBtnOutline} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerBtnText}>Registriraj se</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

export default function DashboardScreen() {
  const { user, session, signOut } = useAuthStore();
  const { syncing, pendingCount, pendingPhotos, doSync } = useSync();
  const { isConnected } = useNetworkStatus();

  if (!session) {
    return <PublicDashboard />;
  }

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
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
  },
  heroSubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  featureText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  authButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  loginBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  loginBtnText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: '#FFF',
  },
  registerBtnOutline: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  registerBtnText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.primary,
  },
});
