import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { IconName } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Home", icon: "home" },
  { name: "chatbot", title: "Symptoms", icon: "thermometer" },
  { name: "clinics", title: "Clinics", icon: "map-pin" },
  { name: "translator", title: "Phrases", icon: "message-square" },
  { name: "health-record", title: "My card", icon: "user" },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom + 4,
          backgroundColor: Colors.surface,
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          elevation: 0,
        },
        tabBarLabelStyle: { fontFamily: Fonts.medium, fontSize: 12, lineHeight: 16 },
        sceneStyle: { backgroundColor: Colors.bg },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color }) => <Feather name={t.icon} size={21} color={color} />,
          }}
        />
      ))}
      {/* Opened from Home */}
      <Tabs.Screen name="insurance" options={{ title: "Costs", href: null }} />
      <Tabs.Screen name="community" options={{ title: "Community", href: null }} />
    </Tabs>
  );
}
