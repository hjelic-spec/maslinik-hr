import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { usePhenologyStore } from '../../../stores/phenology';
import { useAuthStore } from '../../../stores/auth';

function NumberField({ label, unit, value, onChangeText, placeholder }: {
  label: string; unit?: string; value: string; onChangeText: (t: string) => void; placeholder?: string;
}) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}{unit ? ` (${unit})` : ''}</Text>
      <TextInput
        style={styles.fieldInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? '—'}
        keyboardType="numeric"
      />
    </View>
  );
}

export default function LeafAnalysisScreen() {
  const { groveId, treeId } = useLocalSearchParams<{ groveId: string; treeId?: string }>();
  const router = useRouter();
  const { addLeafAnalysis } = usePhenologyStore();
  const { user } = useAuthStore();

  const [labName, setLabName] = useState('');
  const [n, setN] = useState('');
  const [p, setP] = useState('');
  const [k, setK] = useState('');
  const [ca, setCa] = useState('');
  const [mg, setMg] = useState('');
  const [fe, setFe] = useState('');
  const [b, setB] = useState('');
  const [zn, setZn] = useState('');
  const [mn, setMn] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const parseNum = (v: string) => v ? parseFloat(v) : undefined;
      await addLeafAnalysis({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        tree_id: treeId,
        sampled_at: new Date().toISOString(),
        lab_name: labName.trim() || undefined,
        n_pct: parseNum(n),
        p_pct: parseNum(p),
        k_pct: parseNum(k),
        ca_pct: parseNum(ca),
        mg_pct: parseNum(mg),
        fe_ppm: parseNum(fe),
        b_ppm: parseNum(b),
        zn_ppm: parseNum(zn),
        mn_ppm: parseNum(mn),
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
      <Stack.Screen options={{ title: 'Analiza lista' }} />

      <View style={styles.header}>
        <Ionicons name="leaf" size={28} color={Colors.primary} />
        <Text style={styles.headerTitle}>Analiza lista</Text>
      </View>

      <Text style={styles.label}>Laboratorij</Text>
      <TextInput
        style={styles.input}
        value={labName}
        onChangeText={setLabName}
        placeholder="Naziv laboratorija"
      />

      <Text style={styles.sectionTitle}>Makroelementi</Text>
      <View style={styles.card}>
        <NumberField label="Dušik (N)" unit="%" value={n} onChangeText={setN} />
        <NumberField label="Fosfor (P)" unit="%" value={p} onChangeText={setP} />
        <NumberField label="Kalij (K)" unit="%" value={k} onChangeText={setK} />
        <NumberField label="Kalcij (Ca)" unit="%" value={ca} onChangeText={setCa} />
        <NumberField label="Magnezij (Mg)" unit="%" value={mg} onChangeText={setMg} />
      </View>

      <Text style={styles.sectionTitle}>Mikroelementi</Text>
      <View style={styles.card}>
        <NumberField label="Željezo (Fe)" unit="ppm" value={fe} onChangeText={setFe} />
        <NumberField label="Bor (B)" unit="ppm" value={b} onChangeText={setB} />
        <NumberField label="Cink (Zn)" unit="ppm" value={zn} onChangeText={setZn} />
        <NumberField label="Mangan (Mn)" unit="ppm" value={mn} onChangeText={setMn} />
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Napomene o uzorkovanju lista..."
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  fieldLabel: { fontSize: FontSize.sm, color: Colors.text, flex: 1 },
  fieldInput: {
    width: 100,
    textAlign: 'right',
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
    backgroundColor: Colors.background,
    borderRadius: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
