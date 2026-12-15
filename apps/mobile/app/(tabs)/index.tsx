import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GUTTER, Row, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";

const COMMON = [
  { id: "cold", label: "Fever or cough" },
  { id: "stomach", label: "Stomach pain" },
  { id: "skin", label: "Skin rash" },
  { id: "tooth", label: "Toothache" },
];

const HELPLINES = [
  { name: "Living in Korea", detail: "Immigration Contact Center, many languages", number: "1345" },
  { name: "Health insurance", detail: "NHIS foreign-language line", number: "033-811-2000" },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: Colors.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[s.brand, { paddingTop: insets.top + 16 }]}>
        <Image source={require("@/assets/images/healix-mark.png")} style={s.mark} accessibilityIgnoresInvertColors />
        <T style={s.wordmark}>Healix</T>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Call 119 for an ambulance"
          onPress={() => Linking.openURL("tel:119")}
          style={({ pressed }) => [s.sos, pressed && { backgroundColor: Colors.dangerLight }]}
        >
          <Feather name="phone" size={15} color={Colors.danger} />
          <T v="item" color={Colors.danger}>Call 119</T>
        </Pressable>
      </View>

      <View style={s.panel}>
        <T v="title" color={Colors.onPrimary}>What's wrong today?</T>
        <T color={Colors.onPrimaryMuted} style={{ marginTop: 6 }}>
          Find out which kind of doctor to see and how to say it in Korean.
        </T>
        <View style={s.quick}>
          {COMMON.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/chatbot", params: { symptom: c.id } })}
              style={({ pressed }) => [s.quickItem, pressed && { backgroundColor: Colors.primaryLight }]}
            >
              <T v="item" color={Colors.primary}>{c.label}</T>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/chatbot")} style={s.more}>
          <T v="item" color={Colors.onPrimary}>See all symptoms</T>
          <Feather name="arrow-right" size={18} color={Colors.onPrimary} />
        </Pressable>
      </View>

      <View style={s.section}>
        <T v="heading" style={s.heading}>Before and after your visit</T>
        <Row icon="map-pin" title="Find a clinic" detail="Filter by language and department" onPress={() => router.push("/clinics")} />
        <Row icon="message-square" title="Speak at the hospital" detail="Korean phrases you can play or show" onPress={() => router.push("/translator")} />
        <Row icon="credit-card" title="Estimate your bill" detail="What insurance pays and what you pay" onPress={() => router.push("/insurance")} />
        <Row icon="users" title="Ask the community" detail="Advice from other residents" onPress={() => router.push("/community")} last />
      </View>

      <View style={s.section}>
        <T v="heading" style={s.heading}>Helplines</T>
        {HELPLINES.map((h, i) => (
          <Row
            key={h.number}
            title={h.name}
            detail={h.detail}
            last={i === HELPLINES.length - 1}
            onPress={() => Linking.openURL(`tel:${h.number}`)}
            trailing={<T v="item" color={Colors.primary}>{h.number}</T>}
          />
        ))}
      </View>

      <T v="small" muted style={{ paddingHorizontal: GUTTER, marginTop: 20 }}>
        Healix gives general information and does not replace a doctor.
      </T>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", paddingHorizontal: GUTTER, paddingBottom: 16, gap: 10 },
  mark: { width: 26, height: 26 },
  wordmark: { flex: 1, fontFamily: Fonts.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.5 },
  sos: {
    flexDirection: "row", alignItems: "center", gap: 7, minHeight: 44, paddingHorizontal: 14,
    borderRadius: 8, borderWidth: 1, borderColor: Colors.danger,
  },
  panel: { backgroundColor: Colors.primary, paddingHorizontal: GUTTER, paddingTop: 28, paddingBottom: 16 },
  quick: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 20 },
  quickItem: {
    flexBasis: "45%", flexGrow: 1, minHeight: 52, borderRadius: 8, paddingHorizontal: 14,
    backgroundColor: Colors.surface, justifyContent: "center",
  },
  more: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, marginTop: 8, alignSelf: "flex-start" },
  section: { paddingHorizontal: GUTTER, marginTop: 28 },
  heading: { marginBottom: 4 },
});
