import * as Speech from "expo-speech";

/** Reads Korean aloud with the phone's own voice. */
export function speakKorean(text: string) {
  Speech.stop();
  Speech.speak(text, { language: "ko-KR", rate: 0.85 });
}
