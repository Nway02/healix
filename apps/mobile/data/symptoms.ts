/** General signposting: which department usually sees a problem. Not a diagnosis. */
export type SymptomGuide = {
  id: string;
  label: string;
  department: string;
  korean: string;
  romanized: string;
  advice: string;
  emergency: string;
  /** Departments as named in the clinic list. */
  search: string;
};

export const SYMPTOMS: SymptomGuide[] = [
  { id: "cold", label: "Fever, cough or sore throat", department: "Internal Medicine", korean: "내과", romanized: "naegwa", search: "Internal Medicine", advice: "A neighborhood clinic is the usual first stop. An ENT clinic (이비인후과) also sees coughs and sore throats.", emergency: "breathing is difficult, lips look blue, or the person is confused" },
  { id: "stomach", label: "Stomach pain, nausea or diarrhea", department: "Internal Medicine", korean: "내과", romanized: "naegwa", search: "Internal Medicine", advice: "Drink water in small sips. Note when it started and what you ate, because the doctor will ask.", emergency: "the pain is severe and getting worse, or there is blood in vomit or stool" },
  { id: "skin", label: "Rash or skin problem", department: "Dermatology", korean: "피부과", romanized: "pibugwa", search: "Dermatology", advice: "Some dermatology clinics mainly do cosmetic work. Call first and ask whether they treat skin conditions.", emergency: "the face, lips or throat are swelling, or breathing is difficult" },
  { id: "joint", label: "Back, joint or bone pain", department: "Orthopedics", korean: "정형외과", romanized: "jeonghyeongoegwa", search: "Orthopedics", advice: "Most orthopedic clinics can take X-rays the same day.", emergency: "it follows a serious accident, or you have new weakness, numbness or loss of bladder control" },
  { id: "head", label: "Headache or dizziness", department: "Neurology", korean: "신경과", romanized: "singyeonggwa", search: "Neurology", advice: "For a mild headache, an internal medicine clinic can see you first and refer you if needed.", emergency: "it is sudden and severe, or comes with face drooping, arm weakness or trouble speaking" },
  { id: "ent", label: "Ear, nose or sinus problem", department: "Ear, Nose and Throat", korean: "이비인후과", romanized: "ibiinhugwa", search: "ENT", advice: "ENT clinics are common in most neighborhoods and often take walk-ins.", emergency: "something is blocking the airway, or a nosebleed will not stop" },
  { id: "eye", label: "Eye problem", department: "Ophthalmology", korean: "안과", romanized: "angwa", search: "Ophthalmology", advice: "Bring your glasses, and remove contact lenses before the visit.", emergency: "you suddenly lose vision or a chemical gets in the eye" },
  { id: "tooth", label: "Toothache or dental care", department: "Dentistry", korean: "치과", romanized: "chigwa", search: "Dental", advice: "Ask which parts of the treatment national insurance covers before it starts.", emergency: "facial swelling makes it hard to breathe or swallow" },
  { id: "women", label: "Women's health or pregnancy", department: "Obstetrics and Gynecology", korean: "산부인과", romanized: "sanbuingwa", search: "OB-GYN", advice: "You can ask for a female doctor when you book.", emergency: "you are pregnant with heavy bleeding or severe pain" },
  { id: "mind", label: "Low mood, anxiety or sleep", department: "Psychiatry", korean: "정신건강의학과", romanized: "jeongsin-geongang-uihakgwa", search: "Psychiatry", advice: "First visits often need an appointment. If you are in crisis, call 109, Korea's suicide prevention line, at any hour.", emergency: "you or someone else is in immediate danger" },
  { id: "child", label: "A child is ill", department: "Pediatrics", korean: "소아청소년과", romanized: "soa-cheongsonyeongwa", search: "Pediatrics", advice: "Bring the child's vaccination record if you have it.", emergency: "a baby under 3 months has a fever, or the child has a seizure, is hard to wake, or struggles to breathe" },
];
