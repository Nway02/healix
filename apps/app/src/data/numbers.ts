/** Public phone lines, with where each was checked on 15 December 2026. */
export type Line = { tel: string; name: string; about: string; source: string };

export const EMERGENCY_LINES: Line[] = [
  { tel: "119", name: "Ambulance and fire", about: "24 hours. English, Chinese, Japanese, Mongolian and Vietnamese interpreters.", source: "Seongbuk-gu Office; New Zealand Embassy" },
  { tel: "112", name: "Police", about: "Interpreters weekdays 08:00-23:00, weekends 08:00-18:00", source: "New Zealand Embassy; GOV.UK" },
  { tel: "109", name: "Suicide prevention", about: "Phone counseling if you are in crisis", source: "Find A Helpline" },
];
export const INSURANCE_LINES: Line[] = [
  { tel: "033-811-2000", name: "NHIS for foreigners", about: "English, Chinese, Vietnamese and more", source: "nhis.or.kr" },
  { tel: "1577-1000", name: "NHIS main line", about: "National health insurance, in Korean first", source: "nhis.or.kr" },
  { tel: "1588-0075", name: "Work injury insurance", about: "Korea Workers' Compensation & Welfare Service", source: "comwel.or.kr" },
  { tel: "1350", name: "Ministry of Labor", about: "Problems with an employer or a work injury claim", source: "New Zealand Embassy" },
];
export const INTERPRETER_LINES: Line[] = [
  { tel: "1577-1366", name: "Danuri Helpline", about: "24 hours. Can join your call with a hospital and interpret.", source: "liveinkorea.kr; GOV.UK" },
  { tel: "1588-5644", name: "BBB volunteer interpreters", about: "17 languages, including Chinese, Thai, Vietnamese and Arabic", source: "Seongbuk-gu Office" },
  { tel: "1330", name: "Korea Travel Helpline", about: "24 hours. Interpretation and directions.", source: "Seoul Metropolitan Government; GOV.UK" },
  { tel: "1345", name: "Immigration Contact Center", about: "Weekdays 09:00-22:00. Visa and living questions.", source: "immigration.go.kr" },
];
