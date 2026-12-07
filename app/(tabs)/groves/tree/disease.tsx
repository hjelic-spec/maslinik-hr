import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { useHealthStore } from '../../../../stores/health';
import { useAuthStore } from '../../../../stores/auth';
import { OLIVE_DISEASES } from '../../../../lib/api-health';
import { analyzeDisease, imageFileToBase64, type DiseaseAnalysisResult } from '../../../../lib/disease-ai';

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
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<DiseaseAnalysisResult | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;
    (async () => {
      await loadDetections(treeId);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [treeId, loadDetections]);

  const handlePhotoUpload = async () => {
    if (Platform.OS !== 'web') {
      Alert.alert('Info', 'AI analiza je trenutno dostupna samo na webu.');
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 10 * 1024 * 1024) {
        alert('Fotografija mora biti manja od 10 MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);

      setAnalyzing(true);
      setAiResult(null);
      try {
        const { base64, mediaType } = await imageFileToBase64(file);
        const result = await analyzeDisease(base64, mediaType);
        setAiResult(result);

        if (result.disease_key && result.disease_key !== 'healthy' && result.disease_key !== 'unknown') {
          const match = OLIVE_DISEASES.find((d) => d.key === result.disease_key);
          if (match) setSelectedDisease(match.key);
        }
        if (result.confidence) setConfidence(String(result.confidence));
        if (result.recommendation) setRecommendation(result.recommendation);
      } catch (err: any) {
        const msg = err.message || 'AI analiza nije uspjela';
        alert(msg);
      } finally {
        setAnalyzing(false);
      }
    };
    input.click();
  };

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
        model_output: aiResult ? (aiResult as unknown as Record<string, unknown>) : undefined,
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

      <Pressable
        style={[styles.aiUploadCard, analyzing && styles.aiUploadCardBusy]}
        onPress={handlePhotoUpload}
        disabled={analyzing}
      >
        <Ionicons name="sparkles" size={24} color="#fff" />
        <View style={{ flex: 1 }}>
          <Text style={styles.aiUploadTitle}>
            {analyzing ? 'AI analizira fotografiju...' : 'AI detekcija bolesti'}
          </Text>
          <Text style={styles.aiUploadHint}>
            {analyzing
              ? 'Pričekajte, Claude Vision analizira sliku'
              : 'Prenesite fotografiju lista ili grane za automatsku dijagnozu'}
          </Text>
        </View>
        {analyzing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Ionicons name="camera" size={24} color="#fff" />
        )}
      </Pressable>

      {imagePreview && (
        <Image
          source={{ uri: imagePreview }}
          style={styles.previewImage}
          resizeMode="cover"
        />
      )}

      {aiResult && (
        <View style={[
          styles.aiResultCard,
          aiResult.disease_detected ? styles.aiResultDiseased : styles.aiResultHealthy,
        ]}>
          <View style={styles.aiResultHeader}>
            <Ionicons
              name={aiResult.disease_detected ? 'alert-circle' : 'checkmark-circle'}
              size={22}
              color={aiResult.disease_detected ? Colors.error : Colors.success}
            />
            <Text style={styles.aiResultTitle}>
              {aiResult.disease_detected
                ? `${aiResult.disease_name} (${aiResult.confidence}%)`
                : 'Stablo izgleda zdravo'}
            </Text>
          </View>
          {aiResult.symptoms ? (
            <Text style={styles.aiResultText}>
              <Text style={{ fontWeight: '600' }}>Simptomi: </Text>
              {aiResult.symptoms}
            </Text>
          ) : null}
          {aiResult.recommendation ? (
            <Text style={styles.aiResultText}>
              <Text style={{ fontWeight: '600' }}>Preporuka: </Text>
              {aiResult.recommendation}
            </Text>
          ) : null}
          {aiResult.severity && aiResult.disease_detected ? (
            <View style={[
              styles.severityBadge,
              aiResult.severity === 'high' && styles.severityHigh,
              aiResult.severity === 'medium' && styles.severityMedium,
              aiResult.severity === 'low' && styles.severityLow,
            ]}>
              <Text style={styles.severityText}>
                {aiResult.severity === 'high' ? 'Visoki rizik' : aiResult.severity === 'medium' ? 'Srednji rizik' : 'Niski rizik'}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Text style={styles.dividerText}>ili odaberite ručno</Text>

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
  aiUploadCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#1565C0', borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md,
  },
  aiUploadCardBusy: { backgroundColor: '#7B1FA2' },
  aiUploadTitle: { fontSize: FontSize.md, fontWeight: '700', color: '#fff' },
  aiUploadHint: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  previewImage: {
    width: '100%', height: 200, borderRadius: 8, marginBottom: Spacing.md, backgroundColor: '#E0E0E0',
  },
  aiResultCard: {
    borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md, gap: Spacing.xs,
  },
  aiResultDiseased: { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#EF9A9A' },
  aiResultHealthy: { backgroundColor: '#E8F5E9', borderWidth: 1, borderColor: '#A5D6A7' },
  aiResultHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  aiResultTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, flex: 1 },
  aiResultText: { fontSize: FontSize.sm, color: Colors.text, lineHeight: 20 },
  severityBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 4,
  },
  severityHigh: { backgroundColor: '#D32F2F' },
  severityMedium: { backgroundColor: '#F57C00' },
  severityLow: { backgroundColor: '#388E3C' },
  severityText: { fontSize: FontSize.xs, color: '#fff', fontWeight: '600' },
  dividerText: {
    fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center',
    marginVertical: Spacing.md, fontStyle: 'italic',
  },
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
