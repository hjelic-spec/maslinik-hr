import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { useHealthStore } from '../../../../stores/health';
import { useAuthStore } from '../../../../stores/auth';
import { OLIVE_DISEASES } from '../../../../lib/api-health';

export default function DiseaseScreen() {
  const { treeId } = useLocalSearchParams<{ treeId: string }>();
  const router = useRouter();
  const { detections, loadDetections, addDetection } = useHealthStore();
  const { user } = useAuthStore();

  const [selectedDisease, setSelectedDisease] = useState('');
  const [confidence, setConfidence] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;
    (async () => {
      await loadDetections(treeId);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [treeId, loadDetections]);

  const handleSave = async () => {
    if (!selectedDisease) {
      const msg = 'Odaberite bolest ili štetnika';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const disease = OLIVE_DISEASES.find((d) => d.key === selectedDisease);
      await addDetection({
        organization_id: user?.user_metadata?.organization_id,
        tree_id: treeId,
        disease_name: disease?.name || selectedDisease,
        confidence: confidence ? parseFloat(confidence) : 100,
        recommendation: recommendation.trim() || undefined,
        detected_at: new Date().toISOString(),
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
      <Stack.Screen options={{ title: 'Detekcija bolesti' }} />

      <View style={styles.header}>
        <Ionicons name="bug" size={28} color={Colors.error} />
        <Text style={styles.headerTitle}>Dijagnoza bolesti</Text>
      </View>

      <View style={styles.aiCard}>
        <Ionicons name="sparkles" size={20} color={Colors.info} />
        <View style={{ flex: 1 }}>
          <Text style={styles.aiTitle}>AI detekcija</Text>
          <Text style={styles.aiHint}>
            Automatska analiza fotografija dolazi u sljedećoj verziji.
            Za sada unesite dijagnozu ručno.
          </Text>
        </View>
      </View>

      <Text style={styles.label}>Bolest / štetnik *</Text>
      <View style={styles.diseaseList}>
        {OLIVE_DISEASES.map((d) => (
          <Pressable
            key={d.key}
            style={[styles.diseaseItem, selectedDisease === d.key && styles.diseaseItemActive]}
            onPress={() => setSelectedDisease(d.key)}
          >
            <View style={styles.diseaseInfo}>
              <Text style={[styles.diseaseName, selectedDisease === d.key && styles.diseaseNameActive]}>
                {d.name}
              </Text>
              {d.latin ? (
                <Text style={styles.diseaseLatin}>{d.latin}</Text>
              ) : null}
            </View>
            {selectedDisease === d.key && (
              <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            )}
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Pouzdanost dijagnoze (%)</Text>
      <TextInput
        style={styles.input}
        value={confidence}
        onChangeText={setConfidence}
        placeholder="80"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Preporuka tretiranja</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={recommendation}
        onChangeText={setRecommendation}
        placeholder="Bakreni preparat, uklanjanje zaraženih grana..."
        multiline
        numberOfLines={3}
      />

      {detections.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Prethodne detekcije</Text>
          {detections.slice(0, 5).map((det) => (
            <View key={det.id} style={styles.logRow}>
              <Ionicons name="bug" size={14} color={Colors.error} />
              <Text style={styles.logText}>
                {new Date(det.detected_at).toLocaleDateString('hr-HR')}
                {' · '}{det.disease_name}
                {' · '}{det.confidence}%
              </Text>
            </View>
          ))}
        </>
      )}

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi dijagnozu'}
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
  aiCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#E3F2FD', borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md,
  },
  aiTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.info },
  aiHint: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  diseaseList: { gap: Spacing.xs },
  diseaseItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  diseaseItemActive: { borderColor: Colors.primary, backgroundColor: '#E8F5E9' },
  diseaseInfo: { flex: 1 },
  diseaseName: { fontSize: FontSize.md, color: Colors.text },
  diseaseNameActive: { fontWeight: '600', color: Colors.primary },
  diseaseLatin: { fontSize: FontSize.xs, color: Colors.textLight, fontStyle: 'italic', marginTop: 2 },
  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  logText: { fontSize: FontSize.sm, color: Colors.text },
  saveButton: {
    backgroundColor: Colors.error, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
