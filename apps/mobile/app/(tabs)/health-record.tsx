import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { Button, Chip, Empty, Field, GUTTER, Header, Loading, Notice, Sheet, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";
import { type HealthCard, useHealthCard } from "@/lib/health-card";

// Korean labels let hospital staff read the card at a glance
const LINES: { key: Exclude<keyof HealthCard, "visits" | "name">; label: string; korean: string }[] = [
  { key: "birthDate", label: "Date of birth", korean: "생년월일" },
  { key: "bloodType", label: "Blood type", korean: "혈액형" },
  { key: "allergies", label: "Allergies", korean: "알레르기" },
  { key: "medications", label: "Medicines", korean: "복용 중인 약" },
  { key: "conditions", label: "Conditions", korean: "기저질환" },
  { key: "emergencyContact", label: "Emergency contact", korean: "비상 연락처" },
];
const BLOOD = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const NOT_SAVED = "This phone didn't save it. If you're in a private window, open Healix in a normal one.";

export default function HealthCardScreen() {
  const { card, ready, save } = useHealthCard();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const filled = !!card.name || LINES.some((l) => card[l.key]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header
        title="My card"
        subtitle="Key details to show a doctor, labelled in Korean."
        action={filled ? <Button kind="outline" label="Edit" onPress={() => setEditing(true)} /> : undefined}
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32, gap: 28 }}>
        {!ready ? (
          <Loading />
        ) : (
          <>
            {filled ? (
              <View style={s.card}>
                <View style={s.cardTop}>
                  <T v="small" color={Colors.onPrimaryMuted}>이름 Name</T>
                  <T v="title" color={Colors.onPrimary}>{card.name || "Not added"}</T>
                </View>
                {LINES.map((l, i) => (
                  <View key={l.key} style={[s.line, i > 0 && s.lineTop]}>
                    <View style={{ width: 122 }}>
                      <T v="item">{l.korean}</T>
                      <T v="small" muted>{l.label}</T>
                    </View>
                    <T v="item" muted={!card[l.key]} style={{ flex: 1 }}>{card[l.key] || "Not added"}</T>
                  </View>
                ))}
              </View>
            ) : (
              <View style={s.blank}>
                <T v="heading">Make your card before you need it</T>
                <T muted>Add your allergies, medicines and an emergency contact. It takes about a minute.</T>
                <Button label="Create my card" onPress={() => setEditing(true)} style={{ marginTop: 10 }} />
              </View>
            )}

            <View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <T v="heading" style={{ flex: 1 }}>Past visits</T>
                <Button kind="outline" label="Add visit" onPress={() => setAdding(true)} />
              </View>
              {card.visits.length ? (
                card.visits.map((v) => (
                  <View key={v.id} style={s.visit}>
                    <View style={{ flex: 1 }}>
                      <T v="item">{v.clinic}</T>
                      <T muted>{[v.date, v.reason].filter(Boolean).join("\n")}</T>
                    </View>
                    <T
                      v="small"
                      color={Colors.danger}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove visit to ${v.clinic}`}
                      onPress={() => save({ ...card, visits: card.visits.filter((x) => x.id !== v.id) })}
                      style={{ padding: 10, marginRight: -10 }}
                    >
                      Remove
                    </T>
                  </View>
                ))
              ) : (
                <Empty title="No visits yet" detail="Keep a short note of where you went and why." />
              )}
            </View>
            <T v="small" muted>
              Saved only on this phone and never sent to Healix. Anyone using this phone can see it, and clearing your browser data erases it.
            </T>
          </>
        )}
      </ScrollView>
      {editing ? <EditSheet card={card} save={save} onClose={() => setEditing(false)} /> : null}
      {adding ? <VisitSheet card={card} save={save} onClose={() => setAdding(false)} /> : null}
    </View>
  );
}

type SheetProps = { card: HealthCard; save: (c: HealthCard) => Promise<boolean>; onClose: () => void };

function EditSheet({ card, save, onClose }: SheetProps) {
  const [draft, setDraft] = useState(card);
  const [failed, setFailed] = useState(false);
  const bind = (key: Exclude<keyof HealthCard, "visits">) => ({
    value: draft[key],
    onChangeText: (v: string) => setDraft((d) => ({ ...d, [key]: v })),
  });
  return (
    <Sheet visible title="My card" onClose={onClose}>
      <Field label="Name, as on your ID" autoComplete="name" {...bind("name")} />
      <Field label="Date of birth" placeholder="1998-04-21" {...bind("birthDate")} />
      <View style={{ gap: 8 }}>
        <T v="small" style={{ fontFamily: Fonts.medium }}>Blood type</T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {BLOOD.map((b) => (
            <Chip key={b} label={b} selected={draft.bloodType === b} onPress={() => setDraft((d) => ({ ...d, bloodType: d.bloodType === b ? "" : b }))} />
          ))}
        </View>
      </View>
      <Field label="Allergies" placeholder="Penicillin, peanuts" {...bind("allergies")} />
      <Field label="Medicines you take" placeholder="Name and dose" {...bind("medications")} />
      <Field label="Health conditions" placeholder="Asthma, diabetes" {...bind("conditions")} />
      <Field label="Emergency contact" placeholder="Name and phone number" {...bind("emergencyContact")} />
      {failed ? <Notice danger>{NOT_SAVED}</Notice> : null}
      <Button label="Save card" onPress={async () => ((await save(draft)) ? onClose() : setFailed(true))} />
    </Sheet>
  );
}

function VisitSheet({ card, save, onClose }: SheetProps) {
  const [clinic, setClinic] = useState("");
  const [date, setDate] = useState(() => new Date().toLocaleDateString("sv-SE"));
  const [reason, setReason] = useState("");
  const [failed, setFailed] = useState(false);
  const submit = async () => {
    const visit = { id: String(Date.now()), clinic: clinic.trim(), date: date.trim(), reason: reason.trim() };
    const visits = [visit, ...card.visits].sort((a, b) => b.date.localeCompare(a.date));
    if (await save({ ...card, visits })) onClose();
    else setFailed(true);
  };
  return (
    <Sheet visible title="Add visit" onClose={onClose}>
      <Field label="Clinic or hospital" value={clinic} onChangeText={setClinic} />
      <Field label="Date" value={date} onChangeText={setDate} placeholder="2026-12-15" />
      <Field label="Reason or diagnosis" value={reason} onChangeText={setReason} multiline />
      {failed ? <Notice danger>{NOT_SAVED}</Notice> : null}
      <Button label="Save visit" onPress={submit} disabled={!clinic.trim()} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: Colors.border, borderRadius: 12, overflow: "hidden" },
  cardTop: { backgroundColor: Colors.primary, padding: 18, gap: 2 },
  line: { flexDirection: "row", gap: 12, paddingVertical: 14, marginHorizontal: 18 },
  lineTop: { borderTopWidth: 1, borderTopColor: Colors.border },
  blank: { backgroundColor: Colors.primaryLight, borderRadius: 12, padding: 20, gap: 6 },
  visit: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
});
