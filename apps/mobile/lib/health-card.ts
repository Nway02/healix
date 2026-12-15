import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

/** The app has no accounts, so the health card is kept on this device and never sent to the server. */
export type CardVisit = { id: string; clinic: string; date: string; reason: string };
export type HealthCard = {
  name: string;
  birthDate: string;
  bloodType: string;
  allergies: string;
  medications: string;
  conditions: string;
  emergencyContact: string;
  visits: CardVisit[];
};

export const EMPTY_CARD: HealthCard = {
  name: "", birthDate: "", bloodType: "", allergies: "", medications: "", conditions: "", emergencyContact: "", visits: [],
};
const KEY = "healix.health-card.v1";

export function useHealthCard() {
  const [card, setCard] = useState<HealthCard>(EMPTY_CARD);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setCard({ ...EMPTY_CARD, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  /** Resolves false when the device refuses to store it (for example, private browsing). */
  const save = useCallback(async (next: HealthCard) => {
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setCard(next);
      return true;
    } catch {
      return false;
    }
  }, []);

  return { card, ready, save };
}
