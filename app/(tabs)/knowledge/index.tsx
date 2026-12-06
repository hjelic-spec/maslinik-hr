import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useKnowledgeStore } from '../../../stores/knowledge';
import { getAlertTypeColor, getAlertTypeIcon, getAlertTypeLabel } from '../../../lib/api-knowledge';
import type { KnowledgeArticle } from '../../../lib/api-knowledge';

function CategoryChip({ name, active, onPress }: { name: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.catChip, active && styles.catChipActive]} onPress={onPress}>
      <Text style={[styles.catChipText, active && styles.catChipTextActive]}>{name}</Text>
    </Pressable>
  );
}

function ArticleCard({ article, onPress }: { article: KnowledgeArticle; onPress: () => void }) {
  return (
    <Pressable style={styles.articleCard} onPress={onPress}>
      <View style={styles.articleHeader}>
        {article.category && (
          <View style={styles.articleCatBadge}>
            <Text style={styles.articleCatText}>{article.category.name}</Text>
          </View>
        )}
        {article.published_at && (
          <Text style={styles.articleDate}>
            {new Date(article.published_at).toLocaleDateString('hr-HR')}
          </Text>
        )}
      </View>
      <Text style={styles.articleTitle}>{article.title}</Text>
      {article.summary && (
        <Text style={styles.articleSummary} numberOfLines={2}>{article.summary}</Text>
      )}
      <View style={styles.articleFooter}>
        {article.source && (
          <Text style={styles.articleSource}>{article.source.name}</Text>
        )}
        {article.tags && article.tags.length > 0 && (
          <View style={styles.tagRow}>
            {article.tags.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function KnowledgeScreen() {
  const router = useRouter();
  const { categories, articles, alerts, loading, loadCategories, loadArticles, loadAlerts } = useKnowledgeStore();

  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([loadCategories(), loadArticles(), loadAlerts()]);
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [loadCategories, loadArticles, loadAlerts]);

  const handleCategoryPress = (categoryId: string) => {
    const newCat = selectedCategory === categoryId ? '' : categoryId;
    setSelectedCategory(newCat);
    loadArticles({ categoryId: newCat || undefined, search: search || undefined });
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    loadArticles({ categoryId: selectedCategory || undefined, search: text || undefined });
  };

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={handleSearch}
          placeholder="Pretraži članke..."
          placeholderTextColor={Colors.textLight}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
        <View style={styles.catRow}>
          <CategoryChip name="Sve" active={!selectedCategory} onPress={() => handleCategoryPress('')} />
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              name={cat.name}
              active={selectedCategory === cat.id}
              onPress={() => handleCategoryPress(cat.id)}
            />
          ))}
        </View>
      </ScrollView>

      {alerts.length > 0 && (
        <View style={styles.alertSection}>
          <Text style={styles.alertTitle}>Upozorenja izvora</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {alerts.slice(0, 5).map((alert) => (
              <View key={alert.id} style={[styles.alertCard, { borderLeftColor: getAlertTypeColor(alert.alert_type) }]}>
                <Ionicons name={getAlertTypeIcon(alert.alert_type) as any} size={16} color={getAlertTypeColor(alert.alert_type)} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertCardTitle} numberOfLines={1}>{alert.title}</Text>
                  <Text style={styles.alertMeta}>
                    {getAlertTypeLabel(alert.alert_type)}
                    {alert.region ? ` · ${alert.region}` : ''}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push('/(tabs)/knowledge/regulation')}
        >
          <Ionicons name="shield-checkmark" size={20} color={Colors.info} />
          <Text style={styles.actionBtnText}>Regulativa i certifikati</Text>
        </Pressable>
      </View>

      <FlatList
        data={articles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            onPress={() => router.push({ pathname: '/(tabs)/knowledge/[articleId]', params: { articleId: item.id } })}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>
              {search ? 'Nema rezultata pretrage' : 'Nema članaka u bazi'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, margin: Spacing.md, marginBottom: 0,
    borderRadius: 10, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchInput: { flex: 1, fontSize: FontSize.md, color: Colors.text },
  catScroll: { maxHeight: 44, marginTop: Spacing.sm, marginBottom: Spacing.xs },
  catRow: { flexDirection: 'row', gap: Spacing.xs, paddingHorizontal: Spacing.md },
  catChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  catChipActive: { borderColor: Colors.info, backgroundColor: '#E3F2FD' },
  catChipText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  catChipTextActive: { color: Colors.info, fontWeight: '600' },
  alertSection: { paddingHorizontal: Spacing.md, marginTop: Spacing.sm },
  alertTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  alertCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 8, padding: Spacing.sm,
    marginRight: Spacing.sm, width: 240, borderLeftWidth: 3,
  },
  alertCardTitle: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text },
  alertMeta: { fontSize: 10, color: Colors.textLight, marginTop: 1 },
  actionRow: { paddingHorizontal: Spacing.md, marginTop: Spacing.sm },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  actionBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.info },
  listContent: { padding: Spacing.md, paddingTop: Spacing.sm },
  articleCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  articleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  articleCatBadge: { backgroundColor: '#E3F2FD', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  articleCatText: { fontSize: 10, fontWeight: '600', color: Colors.info },
  articleDate: { fontSize: FontSize.xs, color: Colors.textLight },
  articleTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  articleSummary: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  articleFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  articleSource: { fontSize: FontSize.xs, color: Colors.textLight },
  tagRow: { flexDirection: 'row', gap: 4 },
  tag: { backgroundColor: Colors.background, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  tagText: { fontSize: 10, color: Colors.textSecondary },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxl, gap: Spacing.sm },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
});
