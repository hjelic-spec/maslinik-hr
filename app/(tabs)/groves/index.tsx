import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';

export default function GrovesScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="leaf" size={64} color={Colors.primaryLight} />
      <Text style={styles.title}>Maslinici</Text>
      <Text style={styles.subtitle}>Dodajte svoj prvi maslinik</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
});
