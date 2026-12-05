import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { OLIVE_VARIETIES } from '../../../../lib/types';
import { useGroveStore } from '../../../../stores/grove';
import type { Point } from '../../../../lib/types';

export default function NewTreeScreen() {
  const { groveId, lat, lng } = useLocalSearchParams<{ groveId: string; lat?: string; lng?: string }>();
  const router = useRouter();
  const { addTree } = useGroveStore();

  const [variety, setVariety] = useState('');
  const [plantedYear, setPlantedYear] = useState('');
  const [rowNumber, setRowNumber] = useState('');
  const [treeNumber, setTreeNumber] = useState('');
  const [latitude, setLatitude] = useState(lat ?? '');
  const [longitude, setLongitude] = useState(lng ?? '');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!variety) {
      const msg = 'Odaberite sortu';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }
    if (!latitude || !longitude) {
      const msg = 'Unesite koordinate stabla';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const location: Point = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };

      await addTree({
        grove_id: groveId,
        variety,
        location,
        planted_year: plantedYear ? parseInt(plantedYear, 10) : undefined,
        row_number: rowNumber ? parseInt(rowNumber, 10) : undefined,
        tree_number: treeNumber ? parseInt(treeNumber, 10) : undefined,
        health_status: 'healthy',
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
      <Stack.Screen options={{ title: 'Novo stablo' }} />

      <Text style={styles.label}>Sorta *</Text>
      <View style={styles.chipRow}>
        {OLIVE_VARIETIES.map((v) => (
          <Pressable
            key={v}
            style={[styles.chip, variety === v && styles.chipActive]}
            onPress={() => setVariety(v)}
          >
            <Text style={[styles.chipText, variety === v && styles.chipTextActive]}>{v}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Širina (lat)</Text>
          <TextInput
            style={styles.input}
            value={latitude}
            onChangeText={setLatitude}
            placeholder="43.5150"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Dužina (lng)</Text>
          <TextInput
            style={styles.input}
            value={longitude}
            onChangeText={setLongitude}
            placeholder="15.8700"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Godina sadnje</Text>
      <TextInput
        style={styles.input}
        value={plantedYear}
        onChangeText={setPlantedYear}
        placeholder="npr. 2010"
        keyboardType="numeric"
      />

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Red</Text>
          <TextInput
            style={styles.input}
            value={rowNumber}
            onChangeText={setRowNumber}
            placeholder="1"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Stablo br.</Text>
          <TextInput
            style={styles.input}
            value={treeNumber}
            onChangeText={setTreeNumber}
            placeholder="1"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Dodatne informacije"
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi stablo'}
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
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
