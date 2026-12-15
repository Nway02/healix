import { Feather } from "@expo/vector-icons";
import {
  type InsuranceCalculationRequestInsuranceType,
  type InsuranceCalculationRequestVisitType,
  useCalculateInsurance,
  useGetInsuranceGuide,
} from "@workspace/api-client-react";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Button, Chip, Empty, Field, GUTTER, Header, Loading, Notice, Segmented, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";

const INSURANCE: { value: InsuranceCalculationRequestInsuranceType; label: string }[] = [
  { value: "nhis_employed", label: "National, through work" },
  { value: "nhis_self", label: "National, self-employed" },
  { value: "uninsured", label: "None" },
];
const PLACES: { value: InsuranceCalculationRequestVisitType; label: string }[] = [
  { value: "clinic", label: "Clinic 의원" },
  { value: "hospital", label: "Hospital 병원" },
  { value: "tertiary", label: "University hospital 상급종합병원" },
  { value: "pharmacy", label: "Pharmacy 약국" },
];
const won = (n: number) => `₩${n.toLocaleString("en-US")}`;

export default function CostsScreen() {
  const [tab, setTab] = useState<"estimate" | "guide">("estimate");
  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Costs and insurance" back>
        <Segmented value={tab} onChange={setTab} options={[{ value: "estimate", label: "Estimate" }, { value: "guide", label: "How it works" }]} />
      </Header>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}>
        {tab === "estimate" ? <Estimate /> : <Guide />}
      </ScrollView>
    </View>
  );
}

function Estimate() {
  const [insurance, setInsurance] = useState(INSURANCE[0].value);
  const [place, setPlace] = useState(PLACES[0].value);
  const [cost, setCost] = useState("50000");
  const { mutate, data, isError } = useCalculateInsurance();
  const total = Number(cost) || 0;

  // The estimate follows the choices, so there is no Calculate button to press
  useEffect(() => {
    if (!total) return;
    const t = setTimeout(() => mutate({ data: { insuranceType: insurance, visitType: place, totalCost: total } }), 200);
    return () => clearTimeout(t);
  }, [insurance, place, total, mutate]);

  return (
    <View style={{ gap: 24 }}>
      <View style={s.result}>
        <T color={Colors.onPrimaryMuted}>You pay about</T>
        <T style={s.amount}>{data && total ? won(data.patientCopay) : "₩0"}</T>
        {data && total ? (
          <T color={Colors.onPrimaryMuted}>
            {data.nhisCoverage ? `Insurance pays ${won(data.nhisCoverage)} of ${won(data.totalCost)}` : `The full ${won(data.totalCost)}, without insurance`}
          </T>
        ) : null}
      </View>
      {isError ? <Notice danger>The estimate didn't update. Check your connection and change a choice to retry.</Notice> : null}
      {total ? data?.notes?.map((n) => <Notice key={n}>{n}</Notice>) : null}

      <Field label="Bill before insurance (won)" value={cost} onChangeText={(v) => setCost(v.replace(/\D/g, "").slice(0, 9))} keyboardType="number-pad" inputMode="numeric" />
      <Choice label="Your insurance" options={INSURANCE} value={insurance} onChange={setInsurance} />
      <Choice label="Where you're going" options={PLACES} value={place} onChange={setPlace} />
      <T v="small" muted>
        A rough estimate from typical rates. Treatments that national insurance doesn't cover cost the full price.
      </T>
    </View>
  );
}

function Choice<K extends string>({ label, options, value, onChange }: { label: string; options: { value: K; label: string }[]; value: K; onChange: (v: K) => void }) {
  return (
    <View style={{ gap: 10 }}>
      <T v="small" style={{ fontFamily: Fonts.medium }}>{label}</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((o) => <Chip key={o.value} label={o.label} selected={o.value === value} onPress={() => onChange(o.value)} />)}
      </View>
    </View>
  );
}

function Guide() {
  const { data, isLoading, refetch } = useGetInsuranceGuide();
  const [open, setOpen] = useState<string | null>(null);
  if (isLoading) return <Loading />;
  if (!data) return <Empty title="The guide didn't load" detail="Check your connection and try again." action={<Button label="Try again" onPress={() => refetch()} />} />;
  const entries = [
    ...data.sections.map((x) => ({ q: x.title, a: x.content })),
    ...data.faqs.map((x) => ({ q: x.question, a: x.answer })),
  ];
  return (
    <View>
      {entries.map((e, i) => {
        const on = open === e.q;
        return (
          <View key={e.q} style={i < entries.length - 1 && s.line}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : e.q)} style={s.question}>
              <T v="item" style={{ flex: 1 }}>{e.q}</T>
              <Feather name={on ? "minus" : "plus"} size={18} color={Colors.primary} />
            </Pressable>
            {on ? <T color={Colors.textSecondary} style={{ paddingBottom: 18 }}>{e.a}</T> : null}
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  result: { backgroundColor: Colors.primary, borderRadius: 12, padding: 20 },
  amount: { fontFamily: Fonts.semibold, fontSize: 42, lineHeight: 52, letterSpacing: -1, color: Colors.onPrimary, fontVariant: ["tabular-nums"] },
  line: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  question: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingVertical: 12 },
});
