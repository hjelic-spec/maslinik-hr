import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';

export default function KnowledgeScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="book" size={64} color={Colors.info} />
      <Text style={styles.title}>Baza znanja</Text>
      <Text style={styles.subtitle}>Stručni članci i preporuke</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
});
