import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useStatsStore } from '../../../stores/stats';
import { useAuthStore } from '../../../stores/auth';
import { getExpenseTypeLabel, getExpenseTypeColor, getExpenseTypeIcon, getReportTypeLabel } from '../../../lib/api-stats';

function KPICard({ icon, label, value, unit, color }: {
  icon: string; label: string; value: string | number; unit?: string; color: string;
}) {
  return (
    <View style={styles.kpiCard}>
      <Ionicons name={icon as any} size={24} color={color} />
      <Text style={styles.kpiValue}>{value}<Text style={styles.kpiUnit}> {unit}</Text></Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const router = useRouter();
  const { stats, expenses, reports, loading, loadStats, loadExpenses, loadReports } = useStatsStore();
  const { user } = useAuthStore();
  const [loaded, setLoaded] = useState(false);

  const orgId = user?.user_metadata?.organization_id ?? '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([loadStats(orgId), loadExpenses(orgId), loadReports(orgId)]);
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [orgId, loadStats, loadExpenses, loadReports]);

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const expensesByType = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.expense_type] = (acc[e.expense_type] || 0) + e.amount_eur;
    return acc;
  }, {});

  const sortedExpenseTypes = Object.entries(expensesByType)
    .sort(([, a], [, b]) => b - a);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Pregled</Text>
      <View style={styles.kpiGrid}>
        <KPICard icon="leaf" label="Maslinici" value={stats?.totalGroves ?? 0} color={Colors.primary} />
        <KPICard icon="git-network" label="Stabla" value={stats?.totalTrees ?? 0} color={Colors.primaryLight} />
        <KPICard icon="nutrition" label="Berba" value={stats?.totalHarvestKg?.toFixed(0) ?? 0} unit="kg" color={Colors.secondary} />
        <KPICard icon="flask" label="Ulje" value={stats?.totalOilLiters?.toFixed(0) ?? 0} unit="L" color={Colors.accent} />
        <KPICard icon="construct" label="Radovi" value={stats?.totalWorkLogs ?? 0} color={Colors.info} />
        <KPICard icon="cash" label="Troškovi" value={stats?.totalExpensesEur?.toFixed(0) ?? 0} unit="€" color={Colors.error} />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Troškovi po kategoriji</Text>
        <Pressable onPress={() => router.push('/(tabs)/stats/expenses')}>
          <Text style={styles.linkText}>Dodaj →</Text>
        </Pressable>
      </View>

      {sortedExpenseTypes.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="wallet-outline" size={32} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema troškova</Text>
        </View>
      ) : (
        <View style={styles.expenseList}>
          {sortedExpenseTypes.map(([type, amount]) => {
            const maxAmount = sortedExpenseTypes[0]?.[1] || 1;
            const pct = (amount / maxAmount) * 100;
            return (
              <View key={type} style={styles.expenseRow}>
                <View style={styles.expenseInfo}>
                  <Ionicons name={getExpenseTypeIcon(type) as any} size={16} color={getExpenseTypeColor(type)} />
                  <Text style={styles.expenseType}>{getExpenseTypeLabel(type)}</Text>
                </View>
                <View style={styles.barWrap}>
                  <View style={[styles.bar, { width: `${pct}%`, backgroundColor: getExpenseTypeColor(type) }]} />
                </View>
                <Text style={styles.expenseAmount}>{amount.toFixed(0)} €</Text>
              </View>
            );
          })}
        </View>
      )}

      <Text style={styles.sectionTitle}>Zadnji troškovi</Text>
      {expenses.slice(0, 5).map((exp) => (
        <View key={exp.id} style={styles.expenseCard}>
          <Ionicons name={getExpenseTypeIcon(exp.expense_type) as any} size={18} color={getExpenseTypeColor(exp.expense_type)} />
          <View style={{ flex: 1 }}>
            <Text style={styles.expenseDesc}>{exp.description}</Text>
            <Text style={styles.expenseMeta}>
              {new Date(exp.expense_date).toLocaleDateString('hr-HR')}
              {' · '}{getExpenseTypeLabel(exp.expense_type)}
            </Text>
          </View>
          <Text style={styles.expenseAmountBig}>{exp.amount_eur.toFixed(2)} €</Text>
        </View>
      ))}

      {reports.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Izvještaji</Text>
          {reports.slice(0, 5).map((rep) => (
            <View key={rep.id} style={styles.reportCard}>
              <Ionicons name="document" size={18} color={Colors.info} />
              <View style={{ flex: 1 }}>
                <Text style={styles.reportTitle}>{rep.title}</Text>
                <Text style={styles.reportMeta}>
                  {getReportTypeLabel(rep.report_type)} · {rep.format.toUpperCase()}
                  {' · '}{new Date(rep.created_at).toLocaleDateString('hr-HR')}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.sm },
  linkText: { fontSize: FontSize.sm, color: Colors.info, fontWeight: '600' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  kpiCard: {
    width: '48%' as any, backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md,
    alignItems: 'center', gap: Spacing.xs, flexGrow: 1, flexBasis: '45%',
  },
  kpiValue: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
  kpiUnit: { fontSize: FontSize.sm, fontWeight: '400', color: Colors.textSecondary },
  kpiLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  emptyCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm,
  },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  expenseList: { backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md, gap: Spacing.sm },
  expenseRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  expenseInfo: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 100 },
  expenseType: { fontSize: FontSize.xs, color: Colors.text },
  barWrap: { flex: 1, height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
  expenseAmount: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text, width: 60, textAlign: 'right' },
  expenseCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.xs,
  },
  expenseDesc: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  expenseMeta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  expenseAmountBig: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  reportCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.xs,
  },
  reportTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  reportMeta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
});
