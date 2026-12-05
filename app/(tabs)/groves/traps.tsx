import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useIPMStore } from '../../../stores/ipm';
import { useAuthStore } from '../../../stores/auth';

const TRAP_TYPES = [
  { key: 'mcphail', label: 'McPhail', icon: 'flask' },
  { key: 'yellow_sticky', label: 'Žuta ljepljiva', icon: 'square' },
  { key: 'olipe', label: 'Olipe', icon: 'ellipse' },
  { key: 'delta', label: 'Delta', icon: 'triangle' },
  { key: 'other', label: 'Ostalo', icon: 'help-circle' },
] as const;

export default function TrapsScreen() {
  const { groveId } = useLocalSearchParams<{ groveId: string }>();
  const router = useRouter();
  const { addTrap } = useIPMStore();
  const { user } = useAuthStore();

  const [trapType, setTrapType] = useState('');
  const [label, setLabel] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!trapType) {
      const msg = 'Odaberite tip lovke';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addTrap({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        trap_type: trapType as any,
        label: label.trim() || undefined,
        location: lat && lng ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] } : undefined,
        installed_at: new Date().toISOString(),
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
      <Stack.Screen options={{ title: 'Nova lovka' }} />

      <View style={styles.header}>
        <Ionicons name="bug" size={28} color={Colors.warning} />
        <Text style={styles.headerTitle}>Postavi lovku</Text>
      </View>

      <Text style={styles.label}>Tip lovke *</Text>
      <View style={styles.chipRow}>
        {TRAP_TYPES.map((t) => (
          <Pressable
            key={t.key}
            style={[styles.chip, trapType === t.key && styles.chipActive]}
            onPress={() => setTrapType(t.key)}
          >
            <Ionicons name={t.icon as any} size={16} color={trapType === t.key ? Colors.warning : Colors.textSecondary} />
            <Text style={[styles.chipText, trapType === t.key && styles.chipTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Oznaka lovke</Text>
      <TextInput
        style={styles.input}
        value={label}
        onChangeText={setLabel}
        placeholder="npr. L1, McPhail-sjever"
      />

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Širina (lat)</Text>
          <TextInput
            style={styles.input}
            value={lat}
            onChangeText={setLat}
            placeholder="43.5150"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Dužina (lng)</Text>
          <TextInput
            style={styles.input}
            value={lng}
            onChangeText={setLng}
            placeholder="15.8700"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Lokacija u masliniku, smjer..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi lovku'}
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
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.warning, backgroundColor: '#FFF3E0' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.warning, fontWeight: '600' },
  saveButton: {
    backgroundColor: Colors.warning, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
