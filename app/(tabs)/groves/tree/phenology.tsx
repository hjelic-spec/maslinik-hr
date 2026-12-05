import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import BBCHPicker from '../../../../components/phenology/BBCHPicker';
import { usePhenologyStore } from '../../../../stores/phenology';
import { useAuthStore } from '../../../../stores/auth';
import type { BBCHPhase } from '../../../../lib/bbch';

export default function PhenologyScreen() {
  const { treeId, groveId } = useLocalSearchParams<{ treeId?: string; groveId?: string }>();
  const router = useRouter();
  const { addObservation } = usePhenologyStore();
  const { user } = useAuthStore();

  const [selectedPhase, setSelectedPhase] = useState<BBCHPhase | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!selectedPhase) {
      const msg = 'Odaberite fenološku fazu';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addObservation({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        tree_id: treeId,
        bbch_code: selectedPhase.code,
        bbch_name: selectedPhase.name,
        observed_at: new Date().toISOString(),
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
      <Stack.Screen options={{ title: 'Fenologija — BBCH' }} />

      <View style={styles.header}>
        <Ionicons name="leaf" size={28} color={Colors.primary} />
        <Text style={styles.headerTitle}>Zapažanje fenološke faze</Text>
      </View>

      <Text style={styles.label}>Odaberite BBCH fazu *</Text>
      <BBCHPicker
        selected={selectedPhase?.code}
        onSelect={setSelectedPhase}
      />

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Opis zapažanja, stanje stabla..."
        multiline
        numberOfLines={4}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi zapažanje'}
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
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xxl,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
