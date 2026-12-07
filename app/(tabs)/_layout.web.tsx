import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Slot, useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../lib/constants';
import { useAuthStore } from '../../stores/auth';

type TabIcon = React.ComponentProps<typeof Ionicons>['name'];

const NAV_ITEMS: { href: string; label: string; icon: TabIcon; authRequired?: boolean }[] = [
  { href: '/dashboard', label: 'Početna', icon: 'home-outline' },
  { href: '/groves', label: 'Maslinici', icon: 'leaf-outline', authRequired: true },
  { href: '/work', label: 'Radovi', icon: 'construct-outline', authRequired: true },
  { href: '/calendar', label: 'Kalendar', icon: 'calendar-outline' },
  { href: '/weather', label: 'Vrijeme', icon: 'cloud-outline' },
  { href: '/knowledge', label: 'Znanje', icon: 'book-outline' },
  { href: '/stats', label: 'Statistika', icon: 'stats-chart-outline', authRequired: true },
];

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { session, user, signOut } = useAuthStore();

  const activeSection = '/' + (pathname.split('/')[1] || 'dashboard');

  return (
    <View style={styles.sidebar}>
      <Pressable style={styles.logoArea} onPress={() => router.push('/dashboard')}>
        <Ionicons name="leaf" size={28} color="#FFF" />
        <Text style={styles.logoText}>Maslinik.hr</Text>
      </Pressable>

      <ScrollView style={styles.navScroll} contentContainerStyle={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.href;
          return (
            <Pressable
              key={item.href}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => router.push(item.href as any)}
            >
              <Ionicons
                name={(isActive ? item.icon.replace('-outline', '') : item.icon) as TabIcon}
                size={20}
                color={isActive ? '#FFF' : 'rgba(255,255,255,0.7)'}
              />
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {item.label}
              </Text>
              {item.authRequired && !session && (
                <Ionicons name="lock-closed" size={12} color="rgba(255,255,255,0.4)" />
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sidebarFooter}>
        {session ? (
          <>
            <View style={styles.userInfo}>
              <Ionicons name="person-circle-outline" size={20} color="rgba(255,255,255,0.7)" />
              <Text style={styles.userName} numberOfLines={1}>
                {user?.user_metadata?.full_name ?? user?.email ?? ''}
              </Text>
            </View>
            <Pressable style={styles.logoutBtn} onPress={signOut}>
              <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.7)" />
              <Text style={styles.logoutText}>Odjava</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              style={styles.authBtn}
              onPress={() => router.push('/(auth)/login')}
            >
              <Ionicons name="log-in-outline" size={18} color="#FFF" />
              <Text style={styles.authBtnText}>Prijavi se</Text>
            </Pressable>
            <Pressable
              style={styles.authBtnOutline}
              onPress={() => router.push('/(auth)/register')}
            >
              <Text style={styles.authBtnOutlineText}>Registracija</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

export default function WebTabLayout() {
  return (
    <View style={styles.container}>
      <Sidebar />
      <View style={styles.main}>
        <Slot />
      </View>
    </View>
  );
}

const SIDEBAR_WIDTH = 240;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.background,
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: Colors.primary,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  logoArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
    marginBottom: Spacing.sm,
  },
  logoText: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  navScroll: { flex: 1 },
  navList: {
    paddingHorizontal: Spacing.sm,
    gap: 2,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  navLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  sidebarFooter: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    gap: Spacing.xs,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  userName: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    flex: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  logoutText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.6)',
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  authBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: '#FFF',
  },
  authBtnOutline: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  authBtnOutlineText: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
  },
  main: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
