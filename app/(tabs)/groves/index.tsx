import { useEffect } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useGroveStore } from '../../../stores/grove';
import { getUserOrganizationId } from '../../../lib/api';
import type { Grove } from '../../../lib/types';

function GroveCard({ grove }: { grove: Grove }) {
  const router = useRouter();

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/(tabs)/groves/${grove.id}`)}
    >
      <View style={styles.cardIcon}>
        <Ionicons name="leaf" size={32} color={Colors.primary} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{grove.name}</Text>
        <Text style={styles.cardSubtitle}>
          {grove.trees_count ?? 0} stabala
          {grove.area_m2 ? ` · ${(grove.area_m2 / 10000).toFixed(2)} ha` : ''}
        </Text>
        {grove.notes ? (
          <Text style={styles.cardNotes} numberOfLines={1}>{grove.notes}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
    </Pressable>
  );
}

export default function GrovesScreen() {
  const { groves, loading, loadGroves } = useGroveStore();
  const router = useRouter();

  useEffect(() => {
    getUserOrganizationId().then((orgId) => {
      if (orgId) loadGroves(orgId);
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {groves.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="leaf" size={64} color={Colors.primaryLight} />
          <Text style={styles.emptyTitle}>Nema maslinika</Text>
          <Text style={styles.emptySubtitle}>
            Dodajte svoj prvi maslinik da biste počeli pratiti stabla
          </Text>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/groves/new')}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Dodaj maslinik</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={groves}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <GroveCard grove={item} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Pressable
              style={styles.addButtonSmall}
              onPress={() => router.push('/(tabs)/groves/new')}
            >
              <Ionicons name="add" size={18} color={Colors.primary} />
              <Text style={styles.addButtonSmallText}>Novi maslinik</Text>
            </Pressable>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg, gap: Spacing.sm },
  list: { padding: Spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  cardSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  cardNotes: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: 2 },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  emptySubtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  addButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
  addButtonSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  addButtonSmallText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '600' },
});
