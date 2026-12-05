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

export default function SoilAnalysisScreen() {
  const { groveId } = useLocalSearchParams<{ groveId: string }>();
  const router = useRouter();
  const { addSoilAnalysis } = usePhenologyStore();
  const { user } = useAuthStore();

  const [labName, setLabName] = useState('');
  const [ph, setPh] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [p2o5, setP2o5] = useState('');
  const [k2o, setK2o] = useState('');
  const [cao, setCao] = useState('');
  const [mgo, setMgo] = useState('');
  const [organicMatter, setOrganicMatter] = useState('');
  const [ec, setEc] = useState('');
  const [texture, setTexture] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!ph) {
      const msg = 'Unesite barem pH vrijednost';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const parseNum = (v: string) => v ? parseFloat(v) : undefined;
      await addSoilAnalysis({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        sampled_at: new Date().toISOString(),
        lab_name: labName.trim() || undefined,
        ph: parseNum(ph),
        nitrogen_pct: parseNum(nitrogen),
        p2o5_ppm: parseNum(p2o5),
        k2o_ppm: parseNum(k2o),
        cao_pct: parseNum(cao),
        mgo_pct: parseNum(mgo),
        organic_matter_pct: parseNum(organicMatter),
        ec_ms_cm: parseNum(ec),
        texture: texture.trim() || undefined,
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
      <Stack.Screen options={{ title: 'Analiza tla' }} />

      <View style={styles.header}>
        <Ionicons name="layers" size={28} color="#8D6E63" />
        <Text style={styles.headerTitle}>Analiza tla</Text>
      </View>

      <Text style={styles.label}>Laboratorij</Text>
      <TextInput
        style={styles.input}
        value={labName}
        onChangeText={setLabName}
        placeholder="Naziv laboratorija"
      />

      <Text style={styles.sectionTitle}>Rezultati analize</Text>
      <View style={styles.card}>
        <NumberField label="pH" value={ph} onChangeText={setPh} placeholder="6.5" />
        <NumberField label="Dušik (N)" unit="%" value={nitrogen} onChangeText={setNitrogen} />
        <NumberField label="Fosfor (P₂O₅)" unit="ppm" value={p2o5} onChangeText={setP2o5} />
        <NumberField label="Kalij (K₂O)" unit="ppm" value={k2o} onChangeText={setK2o} />
        <NumberField label="Kalcij (CaO)" unit="%" value={cao} onChangeText={setCao} />
        <NumberField label="Magnezij (MgO)" unit="%" value={mgo} onChangeText={setMgo} />
        <NumberField label="Organska tvar" unit="%" value={organicMatter} onChangeText={setOrganicMatter} />
        <NumberField label="EC" unit="mS/cm" value={ec} onChangeText={setEc} />
      </View>

      <Text style={styles.label}>Tekstura tla</Text>
      <TextInput
        style={styles.input}
        value={texture}
        onChangeText={setTexture}
        placeholder="npr. ilovača, pjeskovito, glinasto"
      />

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Dodatne napomene o uzorkovanju..."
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
    backgroundColor: '#8D6E63',
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
