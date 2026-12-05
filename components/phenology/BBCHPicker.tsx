import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../lib/constants';
import { BBCH_PHASES, getWorkRecommendation } from '../../lib/bbch';
import type { BBCHPhase } from '../../lib/bbch';

interface BBCHPickerProps {
  selected?: string;
  onSelect: (phase: BBCHPhase) => void;
}

export default function BBCHPicker({ selected, onSelect }: BBCHPickerProps) {
  const recommendation = selected ? getWorkRecommendation(selected) : null;

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {BBCH_PHASES.map((phase) => {
          const isSelected = selected === phase.code;
          return (
            <Pressable
              key={phase.code}
              style={[styles.card, isSelected && { borderColor: phase.color, borderWidth: 2 }]}
              onPress={() => onSelect(phase)}
            >
              <View style={[styles.iconCircle, { backgroundColor: phase.color }]}>
                <Ionicons name={phase.icon as keyof typeof Ionicons.glyphMap} size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.code, isSelected && { color: phase.color }]}>{phase.code}</Text>
              <Text style={styles.name} numberOfLines={2}>{phase.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {selected && (
        <View style={styles.detail}>
          <Text style={styles.detailName}>
            BBCH {selected} — {BBCH_PHASES.find((p) => p.code === selected)?.name}
          </Text>
          <Text style={styles.detailDesc}>
            {BBCH_PHASES.find((p) => p.code === selected)?.description}
          </Text>
          {recommendation && (
            <View style={styles.recommendation}>
              <Ionicons name="bulb" size={16} color={Colors.secondary} />
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { marginVertical: Spacing.sm },
  card: {
    width: 90,
    alignItems: 'center',
    padding: Spacing.sm,
    marginRight: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.xs,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.textSecondary },
  name: { fontSize: FontSize.xs, color: Colors.text, textAlign: 'center' },
  detail: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  detailName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  detailDesc: { fontSize: FontSize.sm, color: Colors.textSecondary },
  recommendation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    backgroundColor: '#FFF8E1',
    padding: Spacing.sm,
    borderRadius: 8,
  },
  recommendationText: { fontSize: FontSize.sm, color: Colors.secondary, flex: 1 },
});
