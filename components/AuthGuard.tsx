import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../stores/auth';
import { Colors, Spacing, FontSize } from '../lib/constants';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session } = useAuthStore();
  const router = useRouter();

  if (session) {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed-outline" size={64} color={Colors.textLight} />
      <Text style={styles.title}>Potrebna prijava</Text>
      <Text style={styles.subtitle}>
        Za pristup ovom dijelu aplikacije potrebno je imati korisnički račun.
      </Text>
      <Pressable style={styles.loginBtn} onPress={() => router.push('/(auth)/login')}>
        <Ionicons name="log-in-outline" size={20} color="#FFF" />
        <Text style={styles.loginText}>Prijavi se</Text>
      </Pressable>
      <Pressable style={styles.registerBtn} onPress={() => router.push('/(auth)/register')}>
        <Text style={styles.registerText}>Nemaš račun? Registriraj se</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    marginTop: Spacing.md,
  },
  loginText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: '#FFF',
  },
  registerBtn: {
    paddingVertical: Spacing.sm,
  },
  registerText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});
