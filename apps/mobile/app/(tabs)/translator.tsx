import { Feather } from "@expo/vector-icons";
import { type TranslationResponse, useTranslateMedical } from "@workspace/api-client-react";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Button, Chip, ChipRow, Field, GUTTER, Header, Notice, Row, Segmented, Sheet, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";
import { PHRASES, type Phrase } from "@/data/phrases";
import { useAiEnabled } from "@/lib/ai";
import { speakKorean } from "@/lib/speech";

export default function PhrasesScreen() {
  const aiEnabled = useAiEnabled();
  const [mode, setMode] = useState<"phrases" | "translate">("phrases");
  const [group, setGroup] = useState(PHRASES[0].id);
  const [open, setOpen] = useState<Phrase | null>(null);
  const items = PHRASES.find((g) => g.id === group)!.items;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Phrases" subtitle="Tap a phrase to play it or show it to hospital staff.">
        {aiEnabled ? (
          <Segmented
            value={mode}
            onChange={setMode}
            options={[{ value: "phrases", label: "Phrasebook" }, { value: "translate", label: "Translate" }]}
          />
        ) : null}
        {mode === "phrases" || !aiEnabled ? (
          <ChipRow>
            {PHRASES.map((g) => <Chip key={g.id} label={g.label} selected={g.id === group} onPress={() => setGroup(g.id)} />)}
          </ChipRow>
        ) : null}
      </Header>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}>
        {mode === "translate" && aiEnabled ? (
          <Translate />
        ) : (
          items.map((p, i) => (
            <Row
              key={p.en}
              title={p.en}
              detail={p.ko}
              last={i === items.length - 1}
              onPress={() => setOpen(p)}
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Play: ${p.en}`}
                  onPress={() => speakKorean(p.ko)}
                  style={s.play}
                >
                  <Feather name="volume-2" size={19} color={Colors.primary} />
                </Pressable>
              }
            />
          ))
        )}
      </ScrollView>

      <Sheet visible={!!open} title="Show this to staff" onClose={() => setOpen(null)}>
        {open ? (
          <>
            <View style={s.show}><T style={s.korean}>{open.ko}</T></View>
            <View style={{ gap: 4 }}>
              <T v="item">{open.say}</T>
              <T muted>{open.en}</T>
            </View>
            <Button label="Play in Korean" icon="volume-2" onPress={() => speakKorean(open.ko)} />
          </>
        ) : null}
      </Sheet>
    </View>
  );
}

const LANGUAGES = ["Korean", "English", "Chinese", "Vietnamese", "Spanish"];

function Translate() {
  const [target, setTarget] = useState("Korean");
  const [text, setText] = useState("");
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const translate = useTranslateMedical();
  return (
    <View style={{ gap: 16 }}>
      <Notice>Translated by AI. Check important details, such as doses, with a doctor or pharmacist.</Notice>
      <Field label="Text to translate" value={text} onChangeText={(t) => { setText(t); setResult(null); }} multiline placeholder="Symptoms, a prescription or instructions" />
      <View style={{ gap: 8 }}>
        <T v="small" style={{ fontFamily: Fonts.medium }}>Translate into</T>
        <ChipRow>
          {LANGUAGES.map((l) => <Chip key={l} label={l} selected={l === target} onPress={() => { setTarget(l); setResult(null); }} />)}
        </ChipRow>
      </View>
      <Button
        label="Translate"
        disabled={!text.trim()}
        loading={translate.isPending}
        onPress={() => translate.mutate({ data: { text, targetLanguage: target } }, { onSuccess: setResult })}
      />
      {translate.isError ? <Notice danger>The translation didn't come back. Try again in a moment.</Notice> : null}
      {result ? (
        <>
          <View style={s.show}><T v="heading" selectable>{result.translatedText}</T></View>
          {result.medicalTerms?.map((m, i) => (
            <View key={i}>
              <T v="item">{m.original}: {m.translation}</T>
              {m.explanation ? <T muted>{m.explanation}</T> : null}
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  play: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryLight, alignItems: "center", justifyContent: "center" },
  show: { backgroundColor: Colors.primaryLight, borderRadius: 8, padding: 20 },
  korean: { fontFamily: Fonts.semibold, fontSize: 32, lineHeight: 46, color: Colors.primary },
});
