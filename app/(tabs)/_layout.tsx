import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../lib/constants';

type TabIcon = React.ComponentProps<typeof Ionicons>['name'];

const tabs: { name: string; title: string; icon: TabIcon }[] = [
  { name: 'dashboard', title: 'Početna', icon: 'home' },
  { name: 'groves', title: 'Maslinici', icon: 'leaf' },
  { name: 'work', title: 'Radovi', icon: 'construct' },
  { name: 'calendar', title: 'Kalendar', icon: 'calendar' },
  { name: 'weather', title: 'Vrijeme', icon: 'cloud' },
  { name: 'knowledge', title: 'Znanje', icon: 'book' },
  { name: 'stats', title: 'Statistika', icon: 'stats-chart' },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            headerShown: (tab.name === 'groves' || tab.name === 'work' || tab.name === 'knowledge' || tab.name === 'stats') ? false : undefined,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={tab.icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
