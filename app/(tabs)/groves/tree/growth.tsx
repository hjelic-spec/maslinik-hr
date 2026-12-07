import { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { useHealthStore } from '../../../../stores/health';
import { useAuthStore } from '../../../../stores/auth';
import { supabase } from '../../../../lib/supabase';

const INTERVALS = [
  { key: 7, label: 'Tjedno' },
  { key: 14, label: 'Dvotjedno' },
  { key: 30, label: 'Mjesečno' },
  { key: 90, label: 'Sezonski' },
] as const;

export default function GrowthScreen() {
  const { treeId } = useLocalSearchParams<{ treeId: string }>();
  const router = useRouter();
  const { growthSeries, loadGrowthSeries, addGrowthSeries, photos, loadPhotos, addPhoto } = useHealthStore();
  const { user } = useAuthStore();

  const [name, setName] = useState('');
  const [interval, setInterval] = useState(30);
  const [referenceAngle, setReferenceAngle] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [showNewSeries, setShowNewSeries] = useState(false);
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);

  const growthPhotos = photos.filter((p) => p.photo_type === 'growth').sort(
    (a, b) => new Date(a.taken_at).getTime() - new Date(b.taken_at).getTime()
  );

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;
    (async () => {
      await Promise.all([loadGrowthSeries(treeId), loadPhotos(treeId, 'growth')]);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [treeId, loadGrowthSeries, loadPhotos]);

  const photoCount = growthPhotos.length;
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (photoCount > 0 && !cancelled) {
        setSliderIndex(photoCount - 1);
      }
    })();
    return () => { cancelled = true; };
  }, [photoCount]);

  const handlePhotoUpload = useCallback(async () => {
    if (Platform.OS !== 'web') {
      Alert.alert('Info', 'Upload fotografija je trenutno dostupan samo na webu.');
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

      setUploading(true);
      try {
        const orgId = user?.user_metadata?.organization_id;
        const ext = file.name.split('.').pop() || 'jpg';
        const path = `${orgId}/trees/${treeId}/growth/${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('tree-photos')
          .upload(path, file, { contentType: file.type });

        if (uploadError) throw uploadError;

        await addPhoto({
          organization_id: orgId,
          tree_id: treeId,
          storage_path: path,
          photo_type: 'growth',
          taken_at: new Date().toISOString(),
          notes: selectedSeriesId ? `series:${selectedSeriesId}` : undefined,
        });

        await loadPhotos(treeId!, 'growth');
      } catch (err: any) {
        alert(err.message || 'Greška pri uploadu');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  }, [user, treeId, selectedSeriesId, addPhoto, loadPhotos]);

  const handleSave = async () => {
    if (!name.trim()) {
      const msg = 'Unesite naziv serije';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addGrowthSeries({
        organization_id: user?.user_metadata?.organization_id,
        tree_id: treeId,
        name: name.trim(),
        interval_days: interval,
        reference_angle: referenceAngle.trim() || undefined,
        started_at: new Date().toISOString(),
        notes: notes.trim() || undefined,
      });
      setShowNewSeries(false);
      setName('');
      setReferenceAngle('');
      setNotes('');
    } catch (e: any) {
      const msg = e.message || 'Greška pri spremanju';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSaving(false);
    }
  };

  const getPhotoUrl = (storagePath: string) => {
    const { data } = supabase.storage.from('tree-photos').getPublicUrl(storagePath);
    return data.publicUrl;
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
      <Stack.Screen options={{ title: 'Praćenje rasta' }} />

      <View style={styles.header}>
        <Ionicons name="trending-up" size={28} color={Colors.success} />
        <Text style={styles.headerTitle}>Praćenje rasta</Text>
      </View>

      {/* Time-lapse slider */}
      {growthPhotos.length > 0 ? (
        <View style={styles.sliderSection}>
          <Text style={styles.sectionTitle}>Time-lapse pregled</Text>
          <View style={styles.photoFrame}>
            <Image
              source={{ uri: getPhotoUrl(growthPhotos[sliderIndex].storage_path) }}
              style={styles.mainPhoto}
              resizeMode="cover"
            />
            <View style={styles.photoOverlay}>
              <Text style={styles.photoDate}>
                {new Date(growthPhotos[sliderIndex].taken_at).toLocaleDateString('hr-HR', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </Text>
              <Text style={styles.photoCounter}>
                {sliderIndex + 1} / {growthPhotos.length}
              </Text>
            </View>
          </View>

          {growthPhotos.length > 1 && (
            <View style={styles.sliderRow}>
              <Pressable
                onPress={() => setSliderIndex(Math.max(0, sliderIndex - 1))}
                style={[styles.sliderBtn, sliderIndex === 0 && styles.sliderBtnDisabled]}
                disabled={sliderIndex === 0}
              >
                <Ionicons name="chevron-back" size={20} color={sliderIndex === 0 ? Colors.border : Colors.primary} />
              </Pressable>

              <View style={styles.sliderTrack}>
                <View
                  style={[
                    styles.sliderFill,
                    { width: `${(sliderIndex / (growthPhotos.length - 1)) * 100}%` },
                  ]}
                />
                {Platform.OS === 'web' && (
                  <input
                    type="range"
                    min={0}
                    max={growthPhotos.length - 1}
                    value={sliderIndex}
                    onChange={(e: any) => setSliderIndex(Number(e.target.value))}
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer',
                      margin: 0,
                    } as any}
                  />
                )}
              </View>

              <Pressable
                onPress={() => setSliderIndex(Math.min(growthPhotos.length - 1, sliderIndex + 1))}
                style={[styles.sliderBtn, sliderIndex === growthPhotos.length - 1 && styles.sliderBtnDisabled]}
                disabled={sliderIndex === growthPhotos.length - 1}
              >
                <Ionicons name="chevron-forward" size={20} color={sliderIndex === growthPhotos.length - 1 ? Colors.border : Colors.primary} />
              </Pressable>
            </View>
          )}

          {/* Thumbnail strip */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbStrip}>
            {growthPhotos.map((photo, idx) => (
              <Pressable key={photo.id} onPress={() => setSliderIndex(idx)}>
                <Image
                  source={{ uri: getPhotoUrl(photo.storage_path) }}
                  style={[styles.thumb, idx === sliderIndex && styles.thumbActive]}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons name="images-outline" size={48} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema fotografija rasta</Text>
          <Text style={styles.emptyHint}>
            Dodajte fotografije za praćenje promjena kroz vrijeme
          </Text>
        </View>
      )}

      {/* Upload button */}
      <Pressable
        style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
        onPress={handlePhotoUpload}
        disabled={uploading}
      >
        <Ionicons name={uploading ? 'hourglass' : 'camera'} size={20} color="#fff" />
        <Text style={styles.uploadButtonText}>
          {uploading ? 'Učitavam...' : 'Dodaj fotografiju rasta'}
        </Text>
      </Pressable>

      {/* Active series */}
      {growthSeries.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Serije praćenja</Text>
          {growthSeries.map((s) => (
            <Pressable
              key={s.id}
              style={[styles.seriesCard, selectedSeriesId === s.id && styles.seriesCardActive]}
              onPress={() => setSelectedSeriesId(selectedSeriesId === s.id ? null : s.id)}
            >
              <Ionicons name="images" size={20} color={selectedSeriesId === s.id ? Colors.primary : Colors.success} />
              <View style={{ flex: 1 }}>
                <Text style={styles.seriesName}>{s.name}</Text>
                <Text style={styles.seriesMeta}>
                  Od {new Date(s.started_at).toLocaleDateString('hr-HR')}
                  {' · Svaka '}{s.interval_days}{' dana'}
                  {s.ended_at ? ' · Završeno' : ' · Aktivno'}
                </Text>
                {s.reference_angle ? (
                  <Text style={styles.seriesMeta}>Kut: {s.reference_angle}</Text>
                ) : null}
              </View>
              {selectedSeriesId === s.id ? (
                <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
              ) : !s.ended_at ? (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeText}>AKTIV</Text>
                </View>
              ) : null}
            </Pressable>
          ))}
          {selectedSeriesId && (
            <Text style={styles.selectedHint}>
              Nove fotografije bit će vezane uz odabranu seriju
            </Text>
          )}
        </>
      )}

      {/* New series form */}
      {showNewSeries ? (
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Nova serija</Text>

          <Text style={styles.label}>Naziv serije *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Krošnja - jug, Stablo #12 rast..."
          />

          <Text style={styles.label}>Interval slikanja</Text>
          <View style={styles.chipRow}>
            {INTERVALS.map((i) => (
              <Pressable
                key={i.key}
                style={[styles.chip, interval === i.key && styles.chipActive]}
                onPress={() => setInterval(i.key)}
              >
                <Text style={[styles.chipText, interval === i.key && styles.chipTextActive]}>
                  {i.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Referentni kut / pozicija</Text>
          <TextInput
            style={styles.input}
            value={referenceAngle}
            onChangeText={setReferenceAngle}
            placeholder="Južna strana, 2m udaljenost..."
          />

          <Text style={styles.label}>Bilješke</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Cilj praćenja, posebne napomene..."
            multiline
            numberOfLines={3}
          />

          <View style={styles.formButtons}>
            <Pressable style={styles.cancelButton} onPress={() => setShowNewSeries(false)}>
              <Text style={styles.cancelButtonText}>Odustani</Text>
            </Pressable>
            <Pressable
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? 'Spremam...' : 'Kreiraj seriju'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.addSeriesButton}
          onPress={() => setShowNewSeries(true)}
        >
          <Ionicons name="add-circle-outline" size={20} color={Colors.success} />
          <Text style={styles.addSeriesText}>Nova serija praćenja</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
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

  sliderSection: { marginBottom: Spacing.md },
  photoFrame: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#000', position: 'relative' as const },
  mainPhoto: { width: '100%', height: 300 },
  photoOverlay: {
    position: 'absolute' as const, bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  photoDate: { fontSize: FontSize.sm, color: '#fff', fontWeight: '600' },
  photoCounter: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },

  sliderRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginTop: Spacing.sm, paddingHorizontal: Spacing.xs,
  },
  sliderBtn: { padding: Spacing.xs },
  sliderBtnDisabled: { opacity: 0.4 },
  sliderTrack: {
    flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3,
    overflow: 'hidden', position: 'relative' as const,
  },
  sliderFill: { height: '100%', backgroundColor: Colors.success, borderRadius: 3 },

  thumbStrip: { marginTop: Spacing.sm },
  thumb: {
    width: 56, height: 56, borderRadius: 8, marginRight: Spacing.xs,
    borderWidth: 2, borderColor: 'transparent',
  },
  thumbActive: { borderColor: Colors.primary },

  emptyCard: {
    alignItems: 'center', padding: Spacing.xl, backgroundColor: Colors.surface,
    borderRadius: 12, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  emptyText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginTop: Spacing.sm },
  emptyHint: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.xs, textAlign: 'center' },

  uploadButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    backgroundColor: Colors.success, borderRadius: 8, padding: Spacing.md,
  },
  uploadButtonDisabled: { opacity: 0.6 },
  uploadButtonText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },

  seriesCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs,
  },
  seriesCardActive: { borderColor: Colors.primary, backgroundColor: '#E3F2FD' },
  seriesName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  seriesMeta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  activeBadge: { backgroundColor: Colors.success, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  activeText: { fontSize: 9, fontWeight: '700', color: '#FFFFFF' },
  selectedHint: {
    fontSize: FontSize.xs, color: Colors.primary, fontStyle: 'italic',
    marginTop: Spacing.xs, marginBottom: Spacing.sm,
  },

  formSection: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, marginTop: Spacing.md,
  },
  formButtons: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  cancelButton: {
    flex: 1, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  cancelButtonText: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: '600' },
  saveButton: {
    flex: 1, backgroundColor: Colors.success, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },

  addSeriesButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    padding: Spacing.md, marginTop: Spacing.lg,
    borderWidth: 1, borderColor: Colors.success, borderRadius: 8, borderStyle: 'dashed',
  },
  addSeriesText: { fontSize: FontSize.md, color: Colors.success, fontWeight: '600' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.success, backgroundColor: '#E8F5E9' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.success, fontWeight: '600' },
});
