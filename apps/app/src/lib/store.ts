import { useCallback, useState } from "react";

/** Health details stay in this browser. They are never sent to the Healix server. */
export type Profile = {
  fullName: string; nationality: string; dateOfBirth: string; bloodType: string; height: string; weight: string; nhisNumber: string;
  medicines: string; conditions: string; emergencyContact: string;
  vitals: { bloodPressure: string; heartRate: string; temperature: string; oxygen: string };
  allergies: { id: number; allergen: string; severity: string }[];
};
export type Visit = { id: number; clinic: string; tel: string; date: string; time: string; reason: string };

export const EMPTY_PROFILE: Profile = {
  fullName: "", nationality: "", dateOfBirth: "", bloodType: "", height: "", weight: "", nhisNumber: "", medicines: "", conditions: "", emergencyContact: "",
  vitals: { bloodPressure: "", heartRate: "", temperature: "", oxygen: "" },
  allergies: [],
};

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(fallback) ? parsed : { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  });
  /** Returns false when the browser refuses to store it, for example in private browsing. */
  const save = useCallback((next: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return false;
    }
    setValue(next);
    return true;
  }, [key]);
  return [value, save] as const;
}
export const useProfile = () => useStored<Profile>("healix.profile.v1", EMPTY_PROFILE);
export const useVisits = () => useStored<Visit[]>("healix.visits.v1", []);
