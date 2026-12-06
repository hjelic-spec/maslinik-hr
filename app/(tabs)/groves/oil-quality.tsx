import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useHarvestStore } from '../../../stores/harvest';
import { useAuthStore } from '../../../stores/auth';
import { getCategoryColor } from '../../../lib/api-harvest';

const CATEGORIES = [
  { key: 'extra_virgin', label: 'Ekstra djevičansko' },
  { key: 'virgin', label: 'Djevičansko' },
  { key: 'lampante', label: 'Lampante' },
] as const;

function NumberField({ label, value, onChangeText, placeholder, unit }: {
  label: string; value: string; onChangeText: (t: string) => void; placeholder: string; unit?: string;
}) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldInputWrap}>
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          keyboardType="numeric"
        />
        {unit && <Text style={styles.fieldUnit}>{unit}</Text>}
      </View>
    </View>
  );
}

export default function OilQualityScreen() {
  const router = useRouter();
  const { addQuality } = useHarvestStore();
  const { user } = useAuthStore();

  const [labName, setLabName] = useState('');
  const [acidity, setAcidity] = useState('');
  const [peroxide, setPeroxide] = useState('');
  const [k232, setK232] = useState('');
  const [k270, setK270] = useState('');
  const [deltaK, setDeltaK] = useState('');
  const [polyphenols, setPolyphenols] = useState('');
  const [tocopherols, setTocopherols] = useState('');
  const [sensoryScore, setSensoryScore] = useState('');
  const [defectsMedian, setDefectsMedian] = useState('');
  const [fruityMedian, setFruityMedian] = useState('');
  const [category, setCategory] = useState('extra_virgin');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const orgId = user?.user_metadata?.organization_id ?? '';

  const handleSave = async () => {
    setSaving(true);
    try {
      await addQuality({
        organization_id: orgId,
        lot_id: '', // TODO: lot picker
        analyzed_at: new Date().toISOString(),
        lab_name: labName.trim() || undefined,
        acidity_pct: acidity ? parseFloat(acidity) : undefined,
        peroxide_value: peroxide ? parseFloat(peroxide) : undefined,
        k232: k232 ? parseFloat(k232) : undefined,
        k270: k270 ? parseFloat(k270) : undefined,
        delta_k: deltaK ? parseFloat(deltaK) : undefined,
        polyphenols_mg_kg: polyphenols ? parseFloat(polyphenols) : undefined,
        tocopherols_mg_kg: tocopherols ? parseFloat(tocopherols) : undefined,
        sensory_score: sensoryScore ? parseFloat(sensoryScore) : undefined,
        defects_median: defectsMedian ? parseFloat(defectsMedian) : undefined,
        fruity_median: fruityMedian ? parseFloat(fruityMedian) : undefined,
        category: category as any,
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Kvaliteta ulja' }} />

      <View style={styles.header}>
        <Ionicons name="ribbon" size={28} color={Colors.accent} />
        <Text style={styles.headerTitle}>Analiza kvalitete ulja</Text>
      </View>

      <Text style={styles.label}>Kategorija (EU 2022/2104)</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.key}
            style={[styles.chip, category === c.key && { borderColor: getCategoryColor(c.key), backgroundColor: getCategoryColor(c.key) + '18' }]}
            onPress={() => setCategory(c.key)}
          >
            <View style={[styles.catDot, { backgroundColor: getCategoryColor(c.key) }]} />
            <Text style={[styles.chipText, category === c.key && { color: getCategoryColor(c.key), fontWeight: '600' }]}>
              {c.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Laboratorij</Text>
      <TextInput
        style={styles.input}
        value={labName}
        onChangeText={setLabName}
        placeholder="Naziv laboratorija"
      />

      <Text style={styles.sectionTitle}>Kemijski parametri</Text>
      <NumberField label="Kiselost" value={acidity} onChangeText={setAcidity} placeholder="0.3" unit="%" />
      <NumberField label="Peroksidni broj" value={peroxide} onChangeText={setPeroxide} placeholder="8.0" unit="meq O₂/kg" />
      <NumberField label="K232" value={k232} onChangeText={setK232} placeholder="1.80" />
      <NumberField label="K270" value={k270} onChangeText={setK270} placeholder="0.12" />
      <NumberField label="ΔK" value={deltaK} onChangeText={setDeltaK} placeholder="0.005" />
      <NumberField label="Polifenoli" value={polyphenols} onChangeText={setPolyphenols} placeholder="350" unit="mg/kg" />
      <NumberField label="Tokoferoli" value={tocopherols} onChangeText={setTocopherols} placeholder="200" unit="mg/kg" />

      <Text style={styles.sectionTitle}>Senzorna ocjena</Text>
      <NumberField label="Ukupna ocjena" value={sensoryScore} onChangeText={setSensoryScore} placeholder="7.5" unit="/10" />
      <NumberField label="Medijan voćnosti" value={fruityMedian} onChangeText={setFruityMedian} placeholder="4.0" />
      <NumberField label="Medijan nedostataka" value={defectsMedian} onChangeText={setDefectsMedian} placeholder="0" />

      {acidity && (
        <View style={[styles.limitCard, parseFloat(acidity) <= 0.8 ? styles.limitOk : styles.limitWarn]}>
          <Ionicons
            name={parseFloat(acidity) <= 0.8 ? 'checkmark-circle' : 'alert-circle'}
            size={18}
            color={parseFloat(acidity) <= 0.8 ? Colors.success : Colors.warning}
          />
          <Text style={styles.limitText}>
            {parseFloat(acidity) <= 0.8
              ? 'Kiselost ispod 0.8% — zadovoljava ekstra djevičansko'
              : parseFloat(acidity) <= 2.0
                ? 'Kiselost 0.8-2.0% — kategorija djevičansko'
                : 'Kiselost iznad 2.0% — kategorija lampante'}
          </Text>
        </View>
      )}

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Sortnost, aroma, okus..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi analizu'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  fieldRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  fieldLabel: { fontSize: FontSize.sm, color: Colors.text, flex: 1 },
  fieldInputWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  fieldInput: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.sm, fontSize: FontSize.sm, color: Colors.text,
    width: 80, textAlign: 'right',
  },
  fieldUnit: { fontSize: FontSize.xs, color: Colors.textLight, width: 60 },
  limitCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    borderRadius: 12, padding: Spacing.md, marginTop: Spacing.md,
  },
  limitOk: { backgroundColor: '#E8F5E9' },
  limitWarn: { backgroundColor: '#FFF3E0' },
  limitText: { fontSize: FontSize.sm, color: Colors.text, flex: 1 },
  saveButton: {
    backgroundColor: Colors.accent, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
