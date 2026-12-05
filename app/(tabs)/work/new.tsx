import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWorkStore } from '../../../stores/work';
import { useGroveStore } from '../../../stores/grove';
import { useAuthStore } from '../../../stores/auth';
import { getCategoryLabel, getCategoryColor } from '../../../lib/api-work';

export default function NewWorkScreen() {
  const { groveId, treeId } = useLocalSearchParams<{ groveId?: string; treeId?: string }>();
  const router = useRouter();
  const { workTypes, loadWorkTypes, addWorkLog } = useWorkStore();
  const { groves, loadGroves } = useGroveStore();
  const { user } = useAuthStore();

  const [selectedType, setSelectedType] = useState('');
  const [selectedGrove, setSelectedGrove] = useState(groveId ?? '');
  const [duration, setDuration] = useState('');
  const [productName, setProductName] = useState('');
  const [productDose, setProductDose] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([loadWorkTypes(), loadGroves(user?.user_metadata?.organization_id ?? '')]);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [loadWorkTypes, loadGroves, user]);

  const categories = [...new Set(workTypes.map((t) => t.category))];

  const handleSave = async () => {
    if (!selectedType) {
      const msg = 'Odaberite tip rada';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addWorkLog({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: selectedGrove || undefined,
        tree_id: treeId,
        work_type_id: selectedType,
        performed_at: new Date().toISOString(),
        duration_minutes: duration ? parseInt(duration, 10) : undefined,
        product_name: productName.trim() || undefined,
        product_dose: productDose.trim() || undefined,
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
      <Stack.Screen options={{ title: 'Novi rad' }} />

      <View style={styles.header}>
        <Ionicons name="construct" size={28} color={Colors.primary} />
        <Text style={styles.headerTitle}>Evidencija rada</Text>
      </View>

      {!groveId && (
        <>
          <Text style={styles.label}>Maslinik</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {groves.map((g) => (
              <Pressable
                key={g.id}
                style={[styles.groveChip, selectedGrove === g.id && styles.groveChipActive]}
                onPress={() => setSelectedGrove(g.id)}
              >
                <Text style={[styles.groveChipText, selectedGrove === g.id && styles.groveChipTextActive]}>
                  {g.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      <Text style={styles.label}>Tip rada *</Text>
      {categories.map((cat) => (
        <View key={cat} style={styles.categorySection}>
          <View style={styles.categoryHeader}>
            <View style={[styles.catDot, { backgroundColor: getCategoryColor(cat) }]} />
            <Text style={styles.categoryName}>{getCategoryLabel(cat)}</Text>
          </View>
          <View style={styles.chipRow}>
            {workTypes.filter((t) => t.category === cat).map((t) => (
              <Pressable
                key={t.id}
                style={[styles.chip, selectedType === t.id && styles.chipActive]}
                onPress={() => setSelectedType(t.id)}
              >
                <Text style={[styles.chipText, selectedType === t.id && styles.chipTextActive]}>{t.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      <Text style={styles.label}>Trajanje (minuta)</Text>
      <TextInput
        style={styles.input}
        value={duration}
        onChangeText={setDuration}
        placeholder="npr. 120"
        keyboardType="numeric"
      />

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Sredstvo</Text>
          <TextInput
            style={styles.input}
            value={productName}
            onChangeText={setProductName}
            placeholder="Naziv sredstva"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Doza</Text>
          <TextInput
            style={styles.input}
            value={productDose}
            onChangeText={setProductDose}
            placeholder="npr. 2 L/ha"
          />
        </View>
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Detalji o obavljenom radu..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi rad'}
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
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  categorySection: { marginBottom: Spacing.sm },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.xs },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  categoryName: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textSecondary, textTransform: 'uppercase' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.primary, backgroundColor: '#E8F5E9' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary, fontWeight: '600' },
  groveChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.surface, marginRight: Spacing.xs,
  },
  groveChipActive: { borderColor: Colors.primary, backgroundColor: '#E8F5E9' },
  groveChipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  groveChipTextActive: { color: Colors.primary, fontWeight: '600' },
  saveButton: {
    backgroundColor: Colors.primary, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
