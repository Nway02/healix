/** Shared building blocks, so every screen uses the same type sizes, spacing and controls. */
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Fonts } from "@/constants/colors";

export type IconName = React.ComponentProps<typeof Feather>["name"];
export const GUTTER = 20;
/** Keeps the app phone-shaped on tablets and desktop browsers. */
export const MAX_WIDTH = 560;

type Variant = "title" | "heading" | "item" | "body" | "small";

export function T({
  v = "body",
  muted,
  color,
  style,
  children,
  ...rest
}: React.ComponentProps<typeof Text> & { v?: Variant; muted?: boolean; color?: string; style?: StyleProp<TextStyle> }) {
  return (
    <Text
      accessibilityRole={v === "title" || v === "heading" ? "header" : undefined}
      {...rest}
      style={[type[v], muted && { color: Colors.textMuted }, color ? { color } : null, style]}
    >
      {children}
    </Text>
  );
}

export function Header({
  title,
  subtitle,
  back,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 16 }]}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          style={s.back}
        >
          <Feather name="chevron-left" size={20} color={Colors.primary} />
          <T v="item" color={Colors.primary}>Back</T>
        </Pressable>
      ) : null}
      <View style={s.headerRow}>
        <View style={{ flex: 1 }}>
          <T v="title">{title}</T>
          {subtitle ? <T muted style={{ marginTop: 4 }}>{subtitle}</T> : null}
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = "primary",
  icon,
  disabled,
  loading,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "outline";
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const solid = kind === "primary";
  const fg = solid ? Colors.onPrimary : Colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        solid ? { backgroundColor: pressed ? Colors.primaryDark : Colors.primary } : s.btnOutline,
        !solid && pressed && { backgroundColor: Colors.primaryLight },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={17} color={fg} /> : null}
          <T v="item" color={fg}>{label}</T>
        </>
      )}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.chip, selected && s.chipOn]}
    >
      <T v="small" color={selected ? Colors.onPrimary : Colors.textSecondary} style={{ fontFamily: Fonts.medium }}>
        {label}
      </T>
    </Pressable>
  );
}

/** Horizontally scrolling chips that run to the screen edge. */
export function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -GUTTER, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 8 }}
    >
      {children}
    </ScrollView>
  );
}

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: K; label: string }[];
  value: K;
  onChange: (v: K) => void;
}) {
  return (
    <View style={s.segment} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[s.segmentItem, on && s.segmentOn]}
          >
            <T v="item" color={on ? Colors.text : Colors.textMuted}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A tappable list line: optional icon, title, optional detail, chevron. */
export function Row({
  icon,
  title,
  detail,
  onPress,
  trailing,
  last,
}: {
  icon?: IconName;
  title: string;
  detail?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [s.row, !last && s.rowLine, pressed && { backgroundColor: Colors.surfaceAlt }]}
    >
      {icon ? <Feather name={icon} size={20} color={Colors.primary} style={{ width: 24 }} /> : null}
      <View style={{ flex: 1 }}>
        <T v="item">{title}</T>
        {detail ? <T v="small" muted style={{ marginTop: 2 }}>{detail}</T> : null}
      </View>
      {trailing ?? (onPress ? <Feather name="chevron-right" size={18} color={Colors.borderStrong} /> : null)}
    </Pressable>
  );
}

export function Field({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="small" style={{ fontFamily: Fonts.medium }}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={Colors.textMuted}
        {...props}
        style={[s.input, props.multiline && { minHeight: 104, textAlignVertical: "top", paddingTop: 12 }, style]}
      />
      {hint ? <T v="small" muted>{hint}</T> : null}
    </View>
  );
}

/** Short tinted message. `danger` is for emergencies and errors only. */
export function Notice({ children, danger }: { children: React.ReactNode; danger?: boolean }) {
  return (
    <View style={[s.notice, danger && { backgroundColor: Colors.dangerLight }]}>
      <T v="small" color={danger ? Colors.danger : Colors.textSecondary}>{children}</T>
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator accessibilityLabel="Loading" color={Colors.primary} style={{ marginVertical: 48 }} />;
}

export function Empty({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return (
    <View style={{ paddingVertical: 40, gap: 6, alignItems: "flex-start" }}>
      <T v="heading">{title}</T>
      <T muted>{detail}</T>
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}

/** Bottom sheet with a title and close button. */
export function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={s.sheet}>
          <View style={s.sheetHead}>
            <T v="heading" style={{ flex: 1 }}>{title}</T>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={s.iconBtn}>
              <Feather name="x" size={22} color={Colors.text} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: GUTTER, paddingTop: 4, paddingBottom: insets.bottom + 24, gap: 16 }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const type = StyleSheet.create({
  title: { fontFamily: Fonts.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.4, color: Colors.text },
  heading: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.1, color: Colors.text },
  item: { fontFamily: Fonts.medium, fontSize: 16, lineHeight: 22, color: Colors.text },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22, color: Colors.text },
  small: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 19, color: Colors.text },
});

const s = StyleSheet.create({
  header: { paddingHorizontal: GUTTER, paddingBottom: 16, gap: 14, backgroundColor: Colors.surface },
  headerRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  back: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", marginLeft: -5, minHeight: 32, gap: 2 },
  btn: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnOutline: { borderWidth: 1, borderColor: Colors.primary, backgroundColor: Colors.surface },
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    justifyContent: "center",
  },
  chipOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  segment: { flexDirection: "row", backgroundColor: Colors.surfaceAlt, borderRadius: 8, padding: 3 },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  segmentOn: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingVertical: 14,
    paddingHorizontal: GUTTER,
    marginHorizontal: -GUTTER,
  },
  rowLine: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: 8,
    paddingHorizontal: 14,
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  notice: { backgroundColor: Colors.surfaceAlt, borderRadius: 8, padding: 14 },
  overlay: { flex: 1, backgroundColor: "rgba(20,32,31,0.45)", justifyContent: "flex-end", alignItems: "center" },
  sheet: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    maxHeight: "90%",
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetHead: { flexDirection: "row", alignItems: "center", paddingLeft: GUTTER, paddingRight: 8, paddingVertical: 10 },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
