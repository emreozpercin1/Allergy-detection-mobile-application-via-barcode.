import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons'; // Bunu ekledik

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? '#121212' : '#ffffff',
          borderTopWidth: 1,
          height: 60, // İkonların daha rahat sığması için
          paddingBottom: 8
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tarama',
          // Android ve iOS'ta çalışan standart büyüteç/tarama ikonu
          tabBarIcon: ({ color }) => <Ionicons name="scan-circle" size={30} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Alerjilerim',
          // Android ve iOS'ta çalışan standart liste ikonu
          tabBarIcon: ({ color }) => <Ionicons name="list" size={30} color={color} />,
        }}
      />
    </Tabs>
  );
}