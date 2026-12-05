import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';

export default function StatsScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="stats-chart" size={64} color={Colors.success} />
      <Text style={styles.title}>Statistika</Text>
      <Text style={styles.subtitle}>Analize i izvještaji</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
});
