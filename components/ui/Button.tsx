import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Spacing, FontSize } from '../../lib/constants';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ title, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  const buttonStyles: ViewStyle[] = [styles.base, styles[variant], disabled && styles.disabled, style].filter(Boolean) as ViewStyle[];
  const textStyles: TextStyle[] = [styles.text, variant === 'outline' ? styles.outlineText : {}];

  return (
    <Pressable style={buttonStyles} onPress={onPress} disabled={disabled}>
      <Text style={textStyles}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center' as const,
  },
  primary: { backgroundColor: Colors.primary },
  secondary: { backgroundColor: Colors.secondary },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  disabled: { opacity: 0.5 },
  text: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' as const },
  outlineText: { color: Colors.primary },
});
