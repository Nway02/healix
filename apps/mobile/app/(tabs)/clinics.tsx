import { Feather } from "@expo/vector-icons";
import { type Clinic, useGetClinics } from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Linking, ScrollView, StyleSheet, TextInput, View } from "react-native";

import { Button, Chip, Empty, GUTTER, Header, Loading, Notice, Sheet, T } from "@/components/ui";
import { Colors, Fonts } from "@/constants/colors";

/** Invented listings in the sample data: no calls or directions, so nobody rings a stranger or travels to them. */
const EXAMPLES = new Set(["Seoul International Clinic", "Global Care Clinic Hongdae", "Itaewon Foreign Clinic", "Mapo Global Medical"]);

type Filters = { department: string; district: string; language: string; nhis: boolean };
const NONE: Filters = { department: "", district: "", language: "", nhis: false };
const unique = (values: string[]) => [...new Set(values)].sort();

export default function ClinicsScreen() {
  const params = useLocalSearchParams<{ department?: string }>();
  const { data, isLoading, isError, refetch } = useGetClinics();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(NONE);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!params.department) return;
    setFilters({ ...NONE, department: params.department });
    setSearch("");
    router.setParams({ department: undefined }); // so choosing the same department again still works
  }, [params.department]);

  // Real hospitals first, invented examples last
  const all = [...(data ?? [])].sort((a, b) => Number(EXAMPLES.has(a.name)) - Number(EXAMPLES.has(b.name)));
  const options = useMemo(
    () => ({
      department: unique(all.flatMap((c) => c.departments)),
      district: unique(all.map((c) => c.district)),
      language: unique(all.flatMap((c) => c.languages ?? [])),
    }),
    [data],
  );

  const q = search.trim().toLowerCase();
  const has = (list: string[] | null | undefined, v: string) => !v || (list ?? []).some((x) => x.toLowerCase().includes(v.toLowerCase()));
  const clinics = all.filter(
    (c) =>
      (!q || [c.name, c.nameKorean, c.address, ...c.departments].some((x) => x?.toLowerCase().includes(q))) &&
      has(c.departments, filters.department) &&
      has([c.district], filters.district) &&
      has(c.languages, filters.language) &&
      (!filters.nhis || !!c.hasNhis),
  );
  const count = [filters.department, filters.district, filters.language, filters.nhis].filter(Boolean).length;
  const reset = () => { setSearch(""); setFilters(NONE); };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <Header title="Clinics">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={s.search}>
            <Feather name="search" size={18} color={Colors.textMuted} />
            <TextInput
              accessibilityLabel="Search clinics"
              value={search}
              onChangeText={setSearch}
              placeholder="Search clinics"
              placeholderTextColor={Colors.textMuted}
              style={s.searchInput}
            />
          </View>
          <Button kind="outline" label={count ? `Filter (${count})` : "Filter"} onPress={() => setShowFilters(true)} />
        </View>
      </Header>

      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}>
        {isLoading ? (
          <Loading />
        ) : isError ? (
          <Empty title="Clinics didn't load" detail="Check your connection and try again." action={<Button label="Try again" onPress={() => refetch()} />} />
        ) : (
          <>
            <Notice>Details are sample data. Confirm the address, hours and languages with the clinic before you go.</Notice>
            <View style={s.summary}>
              <T muted style={{ flex: 1 }}>
                {clinics.length} {clinics.length === 1 ? "clinic" : "clinics"}
                {filters.department ? ` for ${filters.department}` : ""}
              </T>
              {count || q ? <T v="item" color={Colors.primary} accessibilityRole="button" onPress={reset}>Clear</T> : null}
            </View>
            {clinics.length ? (
              clinics.map((c) => <ClinicItem key={c.id} clinic={c} />)
            ) : (
              <Empty title="No clinics match" detail="Remove a filter or search for something else." action={<Button label="Clear filters" onPress={reset} />} />
            )}
          </>
        )}
      </ScrollView>

      <Sheet visible={showFilters} title="Filter clinics" onClose={() => setShowFilters(false)}>
        {([["language", "Language spoken"], ["department", "Department"], ["district", "District"]] as const).map(([key, label]) => (
          <View key={key} style={{ gap: 10 }}>
            <T v="item">{label}</T>
            <View style={s.wrap}>
              {options[key].map((v) => (
                <Chip key={v} label={v} selected={filters[key] === v} onPress={() => setFilters((f) => ({ ...f, [key]: f[key] === v ? "" : v }))} />
              ))}
            </View>
          </View>
        ))}
        <View style={{ gap: 10 }}>
          <T v="item">Insurance</T>
          <View style={s.wrap}>
            <Chip label="Accepts national insurance" selected={filters.nhis} onPress={() => setFilters((f) => ({ ...f, nhis: !f.nhis }))} />
          </View>
        </View>
        <Button label={`Show ${clinics.length} ${clinics.length === 1 ? "clinic" : "clinics"}`} onPress={() => setShowFilters(false)} />
      </Sheet>
    </View>
  );
}

function ClinicItem({ clinic: c }: { clinic: Clinic }) {
  const example = EXAMPLES.has(c.name);
  return (
    <View style={s.clinic}>
      <T v="heading">{c.name}</T>
      {c.nameKorean ? <T muted>{c.nameKorean}</T> : null}
      <View style={{ gap: 4, marginTop: 10 }}>
        <T>{c.departments.join(", ")}</T>
        {c.languages?.length ? <T>Speaks {c.languages.join(", ")}</T> : null}
        <T muted>{[c.address, c.openHours].filter(Boolean).join("\n")}</T>
        {c.hasNhis ? <T muted>Accepts national insurance</T> : null}
      </View>
      {example ? (
        <T v="small" muted style={{ marginTop: 12 }}>Example listing, not a real clinic.</T>
      ) : (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
          {c.phone ? <Button label="Call" icon="phone" kind="outline" style={{ flex: 1 }} onPress={() => Linking.openURL(`tel:${c.phone}`)} /> : null}
          <Button
            label="Map"
            icon="map"
            kind="outline"
            style={{ flex: 1 }}
            onPress={() => Linking.openURL(`https://map.naver.com/p/search/${encodeURIComponent(c.nameKorean || c.name)}`)}
          />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  search: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48, paddingLeft: 14,
    borderWidth: 1, borderColor: Colors.borderStrong, borderRadius: 8,
  },
  searchInput: { flex: 1, minWidth: 0, height: 46, paddingRight: 10, fontFamily: Fonts.regular, fontSize: 16, color: Colors.text, outlineWidth: 0 },
  summary: { flexDirection: "row", alignItems: "center", marginTop: 16, minHeight: 24 },
  clinic: { paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: Colors.border },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
