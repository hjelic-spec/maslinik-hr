import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { useHealthStore } from '../../../../stores/health';
import { useAuthStore } from '../../../../stores/auth';

const INTERVALS = [
  { key: 7, label: 'Tjedno' },
  { key: 14, label: 'Dvotjedno' },
  { key: 30, label: 'Mjesečno' },
  { key: 90, label: 'Sezonski' },
] as const;

export default function GrowthScreen() {
  const { treeId } = useLocalSearchParams<{ treeId: string }>();
  const router = useRouter();
  const { growthSeries, loadGrowthSeries, addGrowthSeries } = useHealthStore();
  const { user } = useAuthStore();

  const [name, setName] = useState('');
  const [interval, setInterval] = useState(30);
  const [referenceAngle, setReferenceAngle] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;
    (async () => {
      await loadGrowthSeries(treeId);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [treeId, loadGrowthSeries]);

  const handleSave = async () => {
    if (!name.trim()) {
      const msg = 'Unesite naziv serije';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addGrowthSeries({
        organization_id: user?.user_metadata?.organization_id,
        tree_id: treeId,
        name: name.trim(),
        interval_days: interval,
        reference_angle: referenceAngle.trim() || undefined,
        started_at: new Date().toISOString(),
        notes: notes.trim() || undefined,
      });
      router.back();
    } catch (e: any) {
      const msg = e.message || 'Greška pri spremanju';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Praćenje rasta' }} />

      <View style={styles.header}>
        <Ionicons name="trending-up" size={28} color={Colors.success} />
        <Text style={styles.headerTitle}>Nova serija praćenja</Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="camera" size={20} color={Colors.info} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Time-lapse praćenje</Text>
          <Text style={styles.infoHint}>
            Kreirajte seriju za praćenje rasta stabla kroz vrijeme.
            Fotografirajte stablo iz istog kuta u redovnim intervalima.
          </Text>
        </View>
      </View>

      <Text style={styles.label}>Naziv serije *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Krošnja - jug, Stablo #12 rast..."
      />

      <Text style={styles.label}>Interval slikanja</Text>
      <View style={styles.chipRow}>
        {INTERVALS.map((i) => (
          <Pressable
            key={i.key}
            style={[styles.chip, interval === i.key && styles.chipActive]}
            onPress={() => setInterval(i.key)}
          >
            <Text style={[styles.chipText, interval === i.key && styles.chipTextActive]}>
              {i.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Referentni kut / pozicija</Text>
      <TextInput
        style={styles.input}
        value={referenceAngle}
        onChangeText={setReferenceAngle}
        placeholder="Južna strana, 2m udaljenost..."
      />

      {growthSeries.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Aktivne serije</Text>
          {growthSeries.map((s) => (
            <View key={s.id} style={styles.seriesCard}>
              <Ionicons name="images" size={20} color={Colors.success} />
              <View style={{ flex: 1 }}>
                <Text style={styles.seriesName}>{s.name}</Text>
                <Text style={styles.seriesMeta}>
                  Od {new Date(s.started_at).toLocaleDateString('hr-HR')}
                  {' · Svaka '}{s.interval_days}{' dana'}
                  {s.ended_at ? ' · Završeno' : ' · Aktivno'}
                </Text>
              </View>
              {!s.ended_at && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeText}>AKTIV</Text>
                </View>
              )}
            </View>
          ))}
        </>
      )}

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Cilj praćenja, posebne napomene..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Kreiraj seriju'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  infoCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#E3F2FD', borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md,
  },
  infoTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.info },
  infoHint: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.success, backgroundColor: '#E8F5E9' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.success, fontWeight: '600' },
  seriesCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs,
  },
  seriesName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  seriesMeta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  activeBadge: { backgroundColor: Colors.success, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  activeText: { fontSize: 9, fontWeight: '700', color: '#FFFFFF' },
  saveButton: {
    backgroundColor: Colors.success, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
