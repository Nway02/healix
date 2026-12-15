export type Dept = "all" | "internal" | "derm" | "ortho" | "neuro" | "ent" | "eye" | "dental" | "obgyn" | "psych" | "peds" | "uro" | "surgery" | "plastic" | "oriental";

export const DEPTS: Record<Exclude<Dept, "all">, { en: string; ko: string; say: string }> = {
  internal: { en: "Internal Medicine", ko: "내과", say: "naegwa" },
  derm: { en: "Dermatology", ko: "피부과", say: "pibugwa" },
  ortho: { en: "Orthopedics", ko: "정형외과", say: "jeonghyeong-oegwa" },
  ent: { en: "Ear, Nose and Throat", ko: "이비인후과", say: "ibiinhugwa" },
  dental: { en: "Dentist", ko: "치과", say: "chigwa" },
  eye: { en: "Eye Doctor", ko: "안과", say: "angwa" },
  obgyn: { en: "Women's Health", ko: "산부인과", say: "sanbuingwa" },
  peds: { en: "Pediatrics", ko: "소아청소년과", say: "soacheongsonyeon-gwa" },
  psych: { en: "Psychiatry", ko: "정신건강의학과", say: "jeongsin-geongang-uihakgwa" },
  neuro: { en: "Neurology", ko: "신경과", say: "singyeonggwa" },
  uro: { en: "Urology", ko: "비뇨의학과", say: "binyo-uihakgwa" },
  surgery: { en: "Surgery", ko: "외과", say: "oegwa" },
  plastic: { en: "Plastic Surgery", ko: "성형외과", say: "seonghyeong-oegwa" },
  oriental: { en: "Korean Medicine", ko: "한의원", say: "hanuiwon" },
};

export type Topic = { label: string; dept: Exclude<Dept, "all">; advice: string; ask: string; emergency: string };
/** General signposting written for Healix: which department usually sees a problem. Not a diagnosis. */
export const TOPICS: Record<string, Topic> = {
  cold: { label: "Fever, cough or sore throat", dept: "internal", advice: "A neighborhood clinic is the usual first stop, and most take walk-ins. An ENT clinic (이비인후과) also treats coughs and sore throats.", ask: "How high the fever is and when it started", emergency: "breathing is difficult, lips look blue, or the person is confused" },
  stomach: { label: "Stomach pain, nausea or diarrhea", dept: "internal", advice: "Drink water in small sips on the way. The clinic can give fluids if you can't keep anything down.", ask: "When it started and what you last ate", emergency: "the pain is severe and getting worse, or there is blood in vomit or stool" },
  skin: { label: "Rash or skin problem", dept: "derm", advice: "Some skin clinics only do cosmetic work. Call first and ask if they treat skin conditions (피부 질환).", ask: "Any new food, medicine or soap", emergency: "the face, lips or throat are swelling, or breathing is difficult" },
  joint: { label: "Back, joint or bone pain", dept: "ortho", advice: "Most orthopedic clinics can take an X-ray during the same visit.", ask: "How it was injured and which movements hurt", emergency: "it follows a serious accident, or there is new weakness, numbness or loss of bladder control" },
  head: { label: "Headache or dizziness", dept: "neuro", advice: "For a mild headache, an internal medicine clinic can see you first and refer you if needed.", ask: "How often it happens and what makes it worse", emergency: "it is sudden and severe, or comes with a drooping face, weak arm or trouble speaking" },
  ent: { label: "Ear, nose or sinus problem", dept: "ent", advice: "ENT clinics are common in most neighborhoods and often take walk-ins.", ask: "Which side, and whether your hearing changed", emergency: "something is blocking the airway, or a nosebleed will not stop" },
  eye: { label: "Eye problem", dept: "eye", advice: "Bring your glasses and take out contact lenses before the visit.", ask: "Whether your vision changed", emergency: "you suddenly lose vision or a chemical gets in the eye" },
  tooth: { label: "Toothache or dental care", dept: "dental", advice: "Before treatment starts, ask which parts national insurance covers.", ask: "Which tooth, and whether hot or cold hurts", emergency: "facial swelling makes it hard to breathe or swallow" },
  women: { label: "Women's health or pregnancy", dept: "obgyn", advice: "You can ask for a female doctor (여의사) when you book.", ask: "The date of your last period", emergency: "you are pregnant with heavy bleeding or severe pain" },
  mind: { label: "Low mood, anxiety or sleep", dept: "psych", advice: "First visits usually need an appointment. If you are in crisis, call 109, Korea's suicide prevention line.", ask: "How long you have felt this way", emergency: "you or someone else is in immediate danger" },
  child: { label: "A child is ill", dept: "peds", advice: "Bring the child's vaccination record if you have it.", ask: "Temperature, eating and drinking, and how active the child is", emergency: "a baby under 3 months has a fever, or the child has a seizure, is hard to wake or struggles to breathe" },
  uro: { label: "Urinary or sexual health", dept: "uro", advice: "Women can also see a women's health clinic (산부인과). The clinic will probably ask for a urine sample.", ask: "Whether you have a fever or back pain", emergency: "you cannot pass urine at all, or have a high fever with back pain" },
  injury: { label: "Cut, burn, bite or lump", dept: "surgery", advice: "Cool a burn under running water and press a clean cloth on a cut. Evenings and weekends, a hospital emergency room can stitch wounds.", ask: "When it happened and your last tetanus shot", emergency: "bleeding will not stop, or a burn is large or on the face" },
  chronic: { label: "Regular medicine or long-term condition", dept: "internal", advice: "Bring your medicine or a photo of the label, so the doctor can find the Korean equivalent.", ask: "The name and dose of your medicine", emergency: "there is chest pain, fainting or confusion" },
  checkup: { label: "Check-up, vaccine or certificate", dept: "internal", advice: "For a visa health certificate, ask your immigration office or school which hospitals they accept.", ask: "Which form or vaccine you need", emergency: "you feel seriously unwell" },
};
export const EMERGENCIES: Record<string, string> = {
  em_chest: "Chest pain can be a heart problem.",
  em_breath: "Trouble breathing needs help right away.",
  em_stroke: "These can be signs of a stroke. Every minute matters.",
  em_uncon: "Someone who can't be woken, or is having a seizure, needs an ambulance.",
  em_bleed: "Press hard on the wound with a clean cloth while you call.",
  em_allergy: "Swelling of the face or throat can be a severe allergic reaction.",
  em_poison: "Keep the packaging to show the ambulance crew.",
  em_sui: "I'm really glad you told me. You don't have to face this alone, and people are ready to listen right now.",
};
