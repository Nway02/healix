import { Feather } from "@expo/vector-icons";
import { useChatbotMessage } from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { FlatList, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import { Button, Chip, ChipRow, GUTTER, Header, Notice, Row, Segmented, Sheet, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";
import { SYMPTOMS, type SymptomGuide } from "@/data/symptoms";
import { useAiEnabled } from "@/lib/ai";
import { speakKorean } from "@/lib/speech";

type Message = { id: string; role: "user" | "assistant"; content: string };

export default function SymptomsScreen() {
  const params = useLocalSearchParams<{ symptom?: string }>();
  const aiEnabled = useAiEnabled();
  const [mode, setMode] = useState<"guide" | "ask">("guide");
  const [open, setOpen] = useState<SymptomGuide | null>(null);

  useEffect(() => {
    const match = SYMPTOMS.find((x) => x.id === params.symptom);
    if (match) {
      setMode("guide");
      setOpen(match);
    }
  }, [params.symptom]);

  const close = () => {
    setOpen(null);
    if (params.symptom) router.setParams({ symptom: undefined });
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Symptoms" subtitle="Choose the closest match to see which doctor to visit.">
        {aiEnabled ? (
          <Segmented
            value={mode}
            onChange={setMode}
            options={[{ value: "guide", label: "Guide" }, { value: "ask", label: "Ask a question" }]}
          />
        ) : null}
      </Header>

      {mode === "ask" && aiEnabled ? (
        <Chat />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL("tel:119")} style={s.emergency}>
            <Feather name="phone" size={20} color={Colors.danger} />
            <View style={{ flex: 1 }}>
              <T v="item" color={Colors.danger}>Chest pain or trouble breathing?</T>
              <T v="small" color={Colors.danger}>Call 119 now. The call and the ambulance are free.</T>
            </View>
          </Pressable>
          {SYMPTOMS.map((x, i) => (
            <Row key={x.id} title={x.label} detail={x.department} onPress={() => setOpen(x)} last={i === SYMPTOMS.length - 1} />
          ))}
        </ScrollView>
      )}

      <Sheet visible={!!open} title={open?.label ?? ""} onClose={close}>
        {open ? (
          <>
            <View style={s.dept}>
              <View style={{ flex: 1 }}>
                <T v="small" muted>Look for this sign</T>
                <T style={s.korean}>{open.korean}</T>
                <T muted>{open.romanized}</T>
                <T v="item" style={{ marginTop: 8 }}>{open.department}</T>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Hear ${open.department} in Korean`}
                onPress={() => speakKorean(open.korean)}
                style={s.speak}
              >
                <Feather name="volume-2" size={20} color={Colors.primary} />
              </Pressable>
            </View>
            <T>{open.advice}</T>
            <Notice danger>Call 119 if {open.emergency}.</Notice>
            <Button
              label="Show clinics"
              onPress={() => {
                const department = open.search;
                close();
                router.push({ pathname: "/clinics", params: { department } });
              }}
            />
            <T v="small" muted>This is general guidance, not a diagnosis.</T>
          </>
        ) : null}
      </Sheet>
    </View>
  );
}

function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [departments, setDepartments] = useState<string[]>([]);
  const chat = useChatbotMessage();
  const list = useRef<FlatList<Message>>(null);

  const send = () => {
    const text = input.trim();
    if (!text || chat.isPending) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setInput("");
    setMessages((m) => [...m, { id: `${Date.now()}u`, role: "user", content: text }]);
    chat.mutate(
      { data: { message: text, conversationHistory: history } },
      {
        onSuccess: (d) => {
          setMessages((m) => [...m, { id: `${Date.now()}a`, role: "assistant", content: d.message }]);
          setUrgent(/emergency|high/i.test(d.urgencyLevel ?? ""));
          setDepartments(d.suggestedDepartments ?? []);
        },
        onError: () => {
          setInput(text);
          setMessages((m) => m.slice(0, -1));
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => m.id}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 16, gap: 12 }}
        ListHeaderComponent={
          <Notice>Answers are written by AI and can be wrong. In an emergency, call 119. Leave out names and ID numbers.</Notice>
        }
        renderItem={({ item }) => (
          <View style={item.role === "user" ? s.mine : s.theirs}>
            <T color={item.role === "user" ? Colors.onPrimary : Colors.text}>{item.content}</T>
          </View>
        )}
        ListFooterComponent={
          <View style={{ gap: 12 }}>
            {chat.isPending ? <T muted>Writing a reply…</T> : null}
            {chat.isError ? <Notice danger>No reply came back. Check your connection and send it again.</Notice> : null}
            {urgent ? <Notice danger>This may need care today. If it is getting worse quickly, call 119.</Notice> : null}
            {departments.length ? (
              <ChipRow>
                {departments.map((d) => (
                  <Chip key={d} label={`${d} clinics`} selected={false} onPress={() => router.push({ pathname: "/clinics", params: { department: d } })} />
                ))}
              </ChipRow>
            ) : null}
          </View>
        }
      />
      <View style={s.composer}>
        <TextInput
          accessibilityLabel="Your question"
          value={input}
          onChangeText={setInput}
          placeholder="Describe how you feel"
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={500}
          style={s.composerInput}
        />
        <Button label="Send" onPress={send} disabled={!input.trim()} loading={chat.isPending} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  emergency: {
    flexDirection: "row", alignItems: "center", gap: 14, padding: 14, marginBottom: 8,
    borderRadius: 8, backgroundColor: Colors.dangerLight,
  },
  dept: { flexDirection: "row", alignItems: "flex-start", backgroundColor: Colors.primaryLight, borderRadius: 8, padding: 18 },
  korean: { fontFamily: Fonts.semibold, fontSize: 34, lineHeight: 46, color: Colors.primary },
  speak: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, alignItems: "center", justifyContent: "center" },
  mine: { alignSelf: "flex-end", maxWidth: "85%", backgroundColor: Colors.primary, borderRadius: 12, padding: 12 },
  theirs: { alignSelf: "flex-start", maxWidth: "92%", backgroundColor: Colors.surfaceAlt, borderRadius: 12, padding: 12 },
  composer: {
    flexDirection: "row", alignItems: "flex-end", gap: 8, paddingHorizontal: GUTTER, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  composerInput: {
    flex: 1, minHeight: 48, maxHeight: 120, borderWidth: 1, borderColor: Colors.borderStrong, borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 12, fontFamily: Fonts.regular, fontSize: 16, color: Colors.text,
  },
});
