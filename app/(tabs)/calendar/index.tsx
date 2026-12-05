import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWorkStore } from '../../../stores/work';
import { getCalendarEntriesForMonth, getMonthName, getCategoryColor, getPriorityLabel } from '../../../lib/api-work';
import { getBBCHPhase } from '../../../lib/bbch';

export default function CalendarScreen() {
  const { calendarEntries, loading, loadCalendar } = useWorkStore();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadCalendar();
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [loadCalendar]);

  const monthEntries = getCalendarEntriesForMonth(calendarEntries, selectedMonth);

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthBar}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
          const isActive = m === selectedMonth;
          return (
            <Pressable
              key={m}
              style={[styles.monthChip, isActive && styles.monthChipActive]}
              onPress={() => setSelectedMonth(m)}
            >
              <Text style={[styles.monthText, isActive && styles.monthTextActive]}>
                {getMonthName(m).slice(0, 3)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.monthTitle}>{getMonthName(selectedMonth)}</Text>

      {monthEntries.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={48} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema planiranih radova za ovaj mjesec</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {monthEntries.map((entry) => {
            const bbchStart = entry.bbch_phase_start ? getBBCHPhase(entry.bbch_phase_start) : null;
            const category = entry.work_type?.category ?? 'ostalo';
            return (
              <View key={entry.id} style={styles.card}>
                <View style={[styles.priorityBar, entry.priority === 'critical' && styles.priorityCritical, entry.priority === 'high' && styles.priorityHigh]} />
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.catDot, { backgroundColor: getCategoryColor(category) }]} />
                    <Text style={styles.cardTitle}>{entry.title}</Text>
                    {entry.priority !== 'normal' && (
                      <View style={[styles.priorityBadge, entry.priority === 'critical' && styles.priorityBadgeCritical]}>
                        <Text style={styles.priorityText}>{getPriorityLabel(entry.priority)}</Text>
                      </View>
                    )}
                  </View>

                  {entry.description && (
                    <Text style={styles.cardDesc} numberOfLines={2}>{entry.description}</Text>
                  )}

                  <View style={styles.cardMeta}>
                    {entry.day_start && entry.month_start && (
                      <Text style={styles.metaText}>
                        {entry.day_start}.{entry.month_start}. — {entry.day_end ?? entry.day_start}.{entry.month_end ?? entry.month_start}.
                      </Text>
                    )}
                    {bbchStart && (
                      <View style={[styles.bbchBadge, { backgroundColor: bbchStart.color + '30' }]}>
                        <Text style={[styles.bbchText, { color: bbchStart.color }]}>
                          BBCH {bbchStart.code} {bbchStart.name}
                        </Text>
                      </View>
                    )}
                  </View>

                  {entry.weather_condition && (
                    <View style={styles.weatherRow}>
                      <Ionicons name="cloud" size={14} color={Colors.textLight} />
                      <Text style={styles.weatherText}>{entry.weather_condition}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  monthBar: { flexGrow: 0, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  monthChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, backgroundColor: Colors.surface, marginRight: Spacing.xs,
    borderWidth: 1, borderColor: Colors.border,
  },
  monthChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  monthText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  monthTextActive: { color: '#FFFFFF', fontWeight: '700' },
  monthTitle: {
    fontSize: FontSize.xl, fontWeight: '700', color: Colors.text,
    paddingHorizontal: Spacing.md, marginTop: Spacing.sm, marginBottom: Spacing.sm,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  card: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderRadius: 12, marginBottom: Spacing.sm, overflow: 'hidden',
  },
  priorityBar: { width: 4, backgroundColor: Colors.border },
  priorityCritical: { backgroundColor: Colors.error },
  priorityHigh: { backgroundColor: Colors.warning },
  cardContent: { flex: 1, padding: Spacing.md, gap: Spacing.xs },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, flex: 1 },
  cardDesc: { fontSize: FontSize.sm, color: Colors.textSecondary },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.xs },
  metaText: { fontSize: FontSize.xs, color: Colors.textLight },
  bbchBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  bbchText: { fontSize: FontSize.xs, fontWeight: '600' },
  priorityBadge: { backgroundColor: '#FFF3E0', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  priorityBadgeCritical: { backgroundColor: '#FFEBEE' },
  priorityText: { fontSize: 10, fontWeight: '700', color: Colors.warning },
  weatherRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  weatherText: { fontSize: FontSize.xs, color: Colors.textLight },
});
