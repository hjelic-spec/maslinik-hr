import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { fetchArticle } from '../../../lib/api-knowledge';
import type { KnowledgeArticle } from '../../../lib/api-knowledge';

export default function ArticleDetailScreen() {
  const { articleId } = useLocalSearchParams<{ articleId: string }>();
  const [article, setArticle] = useState<KnowledgeArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchArticle(articleId);
        if (!cancelled) setArticle(data);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [articleId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!article) {
    return (
      <View style={styles.center}>
        <Ionicons name="document-text-outline" size={48} color={Colors.textLight} />
        <Text style={styles.errorText}>Članak nije pronađen</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: article.category?.name || 'Članak' }} />

      {article.category && (
        <View style={styles.catBadge}>
          <Text style={styles.catText}>{article.category.name}</Text>
        </View>
      )}

      <Text style={styles.title}>{article.title}</Text>

      <View style={styles.metaRow}>
        {article.author && (
          <View style={styles.metaItem}>
            <Ionicons name="person" size={14} color={Colors.textLight} />
            <Text style={styles.metaText}>{article.author}</Text>
          </View>
        )}
        {article.published_at && (
          <View style={styles.metaItem}>
            <Ionicons name="calendar" size={14} color={Colors.textLight} />
            <Text style={styles.metaText}>
              {new Date(article.published_at).toLocaleDateString('hr-HR')}
            </Text>
          </View>
        )}
        {article.source && (
          <View style={styles.metaItem}>
            <Ionicons name="school" size={14} color={Colors.textLight} />
            <Text style={styles.metaText}>{article.source.name}</Text>
          </View>
        )}
      </View>

      {article.tags && article.tags.length > 0 && (
        <View style={styles.tagRow}>
          {article.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.divider} />

      <Text style={styles.body}>{article.content}</Text>

      {article.source?.url && (
        <View style={styles.sourceCard}>
          <Ionicons name="link" size={16} color={Colors.info} />
          <Text style={styles.sourceUrl}>{article.source.url}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  errorText: { fontSize: FontSize.md, color: Colors.textSecondary },
  catBadge: { backgroundColor: '#E3F2FD', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: Spacing.sm },
  catText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.info },
  title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text, lineHeight: 34, marginBottom: Spacing.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.sm },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: FontSize.xs, color: Colors.textLight },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.sm },
  tag: { backgroundColor: Colors.surface, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: Colors.border },
  tagText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  body: { fontSize: FontSize.md, color: Colors.text, lineHeight: 26 },
  sourceCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#E3F2FD', borderRadius: 8, padding: Spacing.md, marginTop: Spacing.lg,
  },
  sourceUrl: { fontSize: FontSize.xs, color: Colors.info, flex: 1 },
});
