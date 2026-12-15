export type Phrase = { en: string; ko: string; say: string };
export const PHRASES: { id: string; label: string; items: Phrase[] }[] = [
  { id: "reception", label: "Reception", items: [
    { en: "Hello, I'd like to see a doctor.", ko: "안녕하세요, 진료를 받고 싶어요.", say: "Annyeonghaseyo, jillyoreul batgo sipeoyo." },
    { en: "This is my first visit here.", ko: "여기 처음 왔어요.", say: "Yeogi cheoeum wasseoyo." },
    { en: "Does anyone here speak English?", ko: "영어 하시는 분 계세요?", say: "Yeongeo hasineun bun gyeseyo?" },
    { en: "I have national health insurance.", ko: "국민건강보험이 있어요.", say: "Gungmin geongang boheomi isseoyo." },
    { en: "I don't have health insurance.", ko: "건강보험이 없어요.", say: "Geongang boheomi eopseoyo." },
    { en: "How long is the wait?", ko: "얼마나 기다려야 해요?", say: "Eolmana gidaryeoya haeyo?" },
  ] },
  { id: "symptoms", label: "Symptoms", items: [
    { en: "It hurts here.", ko: "여기가 아파요.", say: "Yeogiga apayo." },
    { en: "I have a fever.", ko: "열이 나요.", say: "Yeori nayo." },
    { en: "It started three days ago.", ko: "3일 전부터 아팠어요.", say: "Samil jeonbuteo apasseoyo." },
    { en: "I feel nauseous.", ko: "속이 메스꺼워요.", say: "Sogi meseukkeowoyo." },
    { en: "I feel dizzy.", ko: "어지러워요.", say: "Eojireowoyo." },
    { en: "I have diarrhea.", ko: "설사를 해요.", say: "Seolsareul haeyo." },
    { en: "It's hard to breathe.", ko: "숨쉬기가 힘들어요.", say: "Sumswigiga himdeureoyo." },
  ] },
  { id: "history", label: "Allergies and history", items: [
    { en: "I'm allergic to penicillin.", ko: "페니실린 알레르기가 있어요.", say: "Penisillin allereugiga isseoyo." },
    { en: "I'm taking this medicine.", ko: "이 약을 먹고 있어요.", say: "I yageul meokgo isseoyo." },
    { en: "I'm pregnant.", ko: "임신 중이에요.", say: "Imsin jungieyo." },
    { en: "I have diabetes.", ko: "당뇨병이 있어요.", say: "Dangnyobyeongi isseoyo." },
    { en: "I have high blood pressure.", ko: "고혈압이 있어요.", say: "Gohyeorabi isseoyo." },
  ] },
  { id: "pharmacy", label: "Pharmacy and papers", items: [
    { en: "How should I take this medicine?", ko: "이 약은 어떻게 먹어요?", say: "I yageun eotteoke meogeoyo?" },
    { en: "Are there any side effects?", ko: "부작용이 있나요?", say: "Bujagyongi innayo?" },
    { en: "Please give me a medical certificate in English.", ko: "영문 진단서를 발급해 주세요.", say: "Yeongmun jindanseoreul balgeuphae juseyo." },
    { en: "Please give me an itemized bill.", ko: "진료비 세부내역서를 주세요.", say: "Jillyobi sebu naeyeokseoreul juseyo." },
  ] },
  { id: "emergency", label: "Emergency", items: [
    { en: "Please help me.", ko: "도와주세요.", say: "Dowajuseyo." },
    { en: "Please call 119.", ko: "119에 전화해 주세요.", say: "Irilgue jeonhwahae juseyo." },
  ] },
];
