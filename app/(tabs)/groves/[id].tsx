import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useGroveStore } from '../../../stores/grove';
import { GroveMap } from '../../../components/map/GroveMap';
import { HEALTH_STATUS_LABELS, HEALTH_STATUS_COLORS } from '../../../lib/types';
import type { Tree } from '../../../lib/types';

function TreeRow({ tree, onPress }: { tree: Tree; onPress: () => void }) {
  return (
    <Pressable style={styles.treeRow} onPress={onPress}>
      <View style={[styles.healthDot, { backgroundColor: HEALTH_STATUS_COLORS[tree.health_status] }]} />
      <View style={styles.treeInfo}>
        <Text style={styles.treeName}>
          {tree.variety}
          {tree.row_number ? ` · R${tree.row_number}` : ''}
          {tree.tree_number ? `/S${tree.tree_number}` : ''}
        </Text>
        <Text style={styles.treeSubtitle}>
          {HEALTH_STATUS_LABELS[tree.health_status]}
          {tree.planted_year ? ` · Zasađeno ${tree.planted_year}` : ''}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
    </Pressable>
  );
}

export default function GroveDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentGrove, trees, loading, loadGrove, loadTrees } = useGroveStore();
  const router = useRouter();
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    if (id) {
      loadGrove(id);
      loadTrees(id);
    }
  }, [id]);

  if (loading && !currentGrove) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: currentGrove?.name ?? 'Maslinik' }} />

      {showMap && (
        <View style={styles.mapContainer}>
          <GroveMap
            grove={currentGrove ?? undefined}
            trees={trees}
            onTreePress={(tree) => router.push(`/(tabs)/groves/tree/${tree.id}`)}
            onMapLongPress={(coords) => {
              router.push({
                pathname: '/(tabs)/groves/tree/new',
                params: {
                  groveId: id,
                  lat: coords.latitude.toString(),
                  lng: coords.longitude.toString(),
                },
              });
            }}
            showWmsOverlay
          />
          <Pressable
            style={styles.mapToggle}
            onPress={() => setShowMap(false)}
          >
            <Ionicons name="list" size={20} color={Colors.text} />
          </Pressable>
        </View>
      )}

      {!showMap && (
        <Pressable style={styles.showMapBtn} onPress={() => setShowMap(true)}>
          <Ionicons name="map" size={18} color={Colors.primary} />
          <Text style={styles.showMapText}>Prikaži kartu</Text>
        </Pressable>
      )}

      <View style={styles.header}>
        <Text style={styles.treeCount}>{trees.length} stabala</Text>
        <Pressable
          style={styles.addTreeBtn}
          onPress={() => router.push({ pathname: '/(tabs)/groves/tree/new', params: { groveId: id } })}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addTreeText}>Dodaj stablo</Text>
        </Pressable>
      </View>

      <FlatList
        data={trees}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TreeRow
            tree={item}
            onPress={() => router.push(`/(tabs)/groves/tree/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nema stabala u ovom masliniku</Text>
            <Text style={styles.emptyHint}>Dugi pritisak na kartu za brzo dodavanje</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mapContainer: { height: 280, position: 'relative' },
  mapToggle: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: Spacing.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  showMapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  showMapText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '600' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  treeCount: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  addTreeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  addTreeText: { color: '#FFFFFF', fontSize: FontSize.sm, fontWeight: '600' },
  list: { padding: Spacing.md },
  treeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  healthDot: { width: 12, height: 12, borderRadius: 6 },
  treeInfo: { flex: 1 },
  treeName: { fontSize: FontSize.md, fontWeight: '500', color: Colors.text },
  treeSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  empty: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
  emptyHint: { fontSize: FontSize.sm, color: Colors.textLight, marginTop: Spacing.xs },
});
