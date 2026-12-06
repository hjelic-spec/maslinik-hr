import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { HEALTH_STATUS_LABELS, HEALTH_STATUS_COLORS } from '../../../../lib/types';
import type { Tree, TreePhoto } from '../../../../lib/types';
import { fetchTree, fetchTreePhotos, uploadTreePhoto } from '../../../../lib/api';

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function TreeDetailScreen() {
  const { treeId } = useLocalSearchParams<{ treeId: string }>();
  const router = useRouter();
  const [tree, setTree] = useState<Tree | null>(null);
  const [photos, setPhotos] = useState<TreePhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const [t, p] = await Promise.all([
          fetchTree(treeId),
          fetchTreePhotos(treeId),
        ]);
        if (!cancelled) {
          setTree(t);
          setPhotos(p);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [treeId]);

  async function handleAddPhoto() {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets[0] && tree) {
      try {
        const photo = await uploadTreePhoto(
          tree.organization_id,
          tree.id,
          result.assets[0].uri,
        );
        setPhotos([photo, ...photos]);
      } catch (e) {
        console.error('Upload failed:', e);
      }
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!tree) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Stablo nije pronađeno</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${tree.variety} #${tree.tree_number ?? ''}` }} />

      <View style={styles.headerCard}>
        <View style={[styles.healthBadge, { backgroundColor: HEALTH_STATUS_COLORS[tree.health_status] }]}>
          <Text style={styles.healthText}>{HEALTH_STATUS_LABELS[tree.health_status]}</Text>
        </View>
        <Text style={styles.varietyName}>{tree.variety}</Text>
        {tree.planted_year && (
          <Text style={styles.plantedYear}>
            Zasađeno {tree.planted_year} · {new Date().getFullYear() - tree.planted_year} god.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Podaci</Text>
        <View style={styles.infoCard}>
          <InfoRow label="Red / Stablo" value={tree.row_number && tree.tree_number ? `R${tree.row_number} / S${tree.tree_number}` : undefined} />
          <InfoRow label="Opseg debla" value={tree.trunk_circumference_cm ? `${tree.trunk_circumference_cm} cm` : undefined} />
          <InfoRow label="Promjer krošnje" value={tree.canopy_diameter_m ? `${tree.canopy_diameter_m} m` : undefined} />
          <InfoRow label="Koordinate" value={`${tree.location.coordinates[1].toFixed(5)}, ${tree.location.coordinates[0].toFixed(5)}`} />
          {tree.notes && <InfoRow label="Bilješke" value={tree.notes} />}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fotografije ({photos.length})</Text>
          <Pressable style={styles.cameraBtn} onPress={handleAddPhoto}>
            <Ionicons name="camera" size={18} color={Colors.primary} />
            <Text style={styles.cameraBtnText}>Slikaj</Text>
          </Pressable>
        </View>

        {photos.length === 0 ? (
          <View style={styles.emptyPhotos}>
            <Ionicons name="image-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyPhotoText}>Nema fotografija</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoScroll}>
            {photos.map((photo) => (
              <View key={photo.id} style={styles.photoThumb}>
                <Ionicons name="image" size={40} color={Colors.textLight} />
                <Text style={styles.photoDate}>
                  {new Date(photo.taken_at).toLocaleDateString('hr-HR')}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(tabs)/groves/tree/phenology', params: { treeId, groveId: tree?.grove_id } })}
        >
          <Ionicons name="leaf" size={22} color={Colors.primary} />
          <Text style={styles.actionText}>Fenologija</Text>
        </Pressable>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(tabs)/groves/tree/observation', params: { treeId } })}
        >
          <Ionicons name="eye" size={22} color={Colors.info} />
          <Text style={styles.actionText}>Zapažanje</Text>
        </Pressable>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(tabs)/groves/tree/disease', params: { treeId } })}
        >
          <Ionicons name="bug" size={22} color={Colors.error} />
          <Text style={styles.actionText}>Bolesti</Text>
        </Pressable>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(tabs)/groves/tree/growth', params: { treeId } })}
        >
          <Ionicons name="trending-up" size={22} color={Colors.success} />
          <Text style={styles.actionText}>Rast</Text>
        </Pressable>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push({ pathname: '/(tabs)/work/new', params: { groveId: tree?.grove_id, treeId } })}
        >
          <Ionicons name="construct" size={22} color={Colors.secondary} />
          <Text style={styles.actionText}>Dodaj rad</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: FontSize.md, color: Colors.error },
  headerCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  healthBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
  },
  healthText: { color: '#FFFFFF', fontSize: FontSize.sm, fontWeight: '600' },
  varietyName: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  plantedYear: { fontSize: FontSize.sm, color: Colors.textSecondary },
  section: { marginBottom: Spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
  infoCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  infoValue: { fontSize: FontSize.sm, fontWeight: '500', color: Colors.text },
  cameraBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  cameraBtnText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '600' },
  emptyPhotos: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyPhotoText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  photoScroll: { marginBottom: Spacing.sm },
  photoThumb: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    marginRight: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoDate: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.xs },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  actionBtn: { alignItems: 'center', gap: Spacing.xs },
  actionText: { fontSize: FontSize.xs, color: Colors.textSecondary },
});
