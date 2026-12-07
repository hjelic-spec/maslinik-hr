import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useGroveStore } from '../../../stores/grove';
import { getUserOrganizationId } from '../../../lib/api';

const SOIL_TYPES = [
  { label: 'Pjeskovito', value: 'sandy' },
  { label: 'Ilovasto', value: 'loamy' },
  { label: 'Glinasto', value: 'clay' },
  { label: 'Prašinasto', value: 'silty' },
  { label: 'Mješovito', value: 'mixed' },
];

export default function NewGroveScreen() {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [altitude, setAltitude] = useState('');
  const [area, setArea] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [soilType, setSoilType] = useState('');
  const [saving, setSaving] = useState(false);
  const { addGrove } = useGroveStore();
  const router = useRouter();

  const handleSave = async () => {
    if (!name.trim()) {
      const msg = 'Unesite naziv maslinika';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const orgId = await getUserOrganizationId();
      if (!orgId) {
        const msg = 'Nema organizacije — prijavite se ponovo';
        if (Platform.OS === 'web') alert(msg);
        else Alert.alert('Greška', msg);
        setSaving(false);
        return;
      }
      const lat = latitude ? parseFloat(latitude) : undefined;
      const lng = longitude ? parseFloat(longitude) : undefined;
      await addGrove({
        organization_id: orgId,
        name: name.trim(),
        notes: notes.trim() || undefined,
        altitude_m: altitude ? parseFloat(altitude) : undefined,
        area_m2: area ? parseFloat(area) * 10000 : undefined,
        soil_type: soilType || undefined,
        centroid: lat && lng ? { type: 'Point', coordinates: [lng, lat] } : undefined,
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
      <Text style={styles.label}>Naziv maslinika *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="npr. Maslinik Vrsar"
      />

      <Text style={styles.label}>Nadmorska visina (m)</Text>
      <TextInput
        style={styles.input}
        value={altitude}
        onChangeText={setAltitude}
        placeholder="npr. 120"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Površina (ha)</Text>
      <TextInput
        style={styles.input}
        value={area}
        onChangeText={setArea}
        placeholder="npr. 1.5"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Lokacija (GPS koordinate)</Text>
      <View style={styles.chipRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={latitude}
          onChangeText={setLatitude}
          placeholder="Širina (npr. 45.123)"
          keyboardType="numeric"
        />
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={longitude}
          onChangeText={setLongitude}
          placeholder="Dužina (npr. 13.845)"
          keyboardType="numeric"
        />
      </View>

      <Text style={styles.label}>Tip tla</Text>
      <View style={styles.chipRow}>
        {SOIL_TYPES.map((s) => (
          <Pressable
            key={s.value}
            style={[styles.chip, soilType === s.value && styles.chipActive]}
            onPress={() => setSoilType(soilType === s.value ? '' : s.value)}
          >
            <Text style={[styles.chipText, soilType === s.value && styles.chipTextActive]}>
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Dodatne informacije o masliniku"
        multiline
        numberOfLines={4}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi maslinik'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.primary, backgroundColor: '#E8F5E9' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary, fontWeight: '600' },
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
