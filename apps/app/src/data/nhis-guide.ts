import { CreditCard, HardHat, Hospital, User } from "lucide-react";

/** Same guide as the Healix website. Cost shares checked against nhis.or.kr on 15 December 2026. */
export type GuideItem = { q: string; intro?: string; bullets?: string[]; numbered?: string[] };

export const GUIDE_SECTIONS: { id: string; icon: typeof User; title: string; desc: string; color: string; bg: string; border: string; items: GuideItem[] }[] = [
  {
    id: "how-nhis-works",
    icon: User,
    title: "How NHIS Works",
    desc: "Who needs it and when?",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    items: [
      {
        q: "Who needs NHIS?",
        bullets: [
          "If you stay in Korea more than 6 months, enrollment is usually mandatory.",
          "Some students/workers may be enrolled earlier through school or employer.",
        ],
      },
      {
        q: "When does coverage start?",
        bullets: [
          "Usually starts automatically after 6 months of residence.",
          "If registered by school/employer, it may start earlier.",
        ],
      },
      {
        q: "Can I use only private insurance?",
        bullets: [
          "No. NHIS is mandatory.",
          "Private insurance can only be additional coverage.",
        ],
      },
      {
        q: "What should I bring to the hospital?",
        bullets: [
          "Alien Registration Card (ARC)",
          "Insurance info is usually linked automatically.",
        ],
      },
    ],
  },
  {
    id: "cost-at-hospital",
    icon: Hospital,
    title: "Cost at Hospital",
    desc: "NHIS coverage and co-pay",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    items: [
      {
        q: "How much do I pay?",
        bullets: [
          "Outpatient visits: you pay 30% at a clinic, 40% at a hospital, 50% at a general hospital and 60% at a university hospital.",
          "Pharmacy: you pay 30%.",
          "Hospital stays: you usually pay about 20%.",
        ],
      },
      {
        q: "What is NOT covered?",
        intro: "Some services are not covered by NHIS, including:",
        bullets: [
          "Cosmetic procedures (Botox, fillers, laser skin treatments)",
          "Double eyelid surgery",
          "Premium full body health check-ups",
          "Some dental treatments (braces, implants, whitening)",
          "Upgraded hospital rooms",
          "Certain advanced imaging tests",
        ],
      },
      {
        q: "Emergency room",
        intro: "Emergency room visits are covered, but they are more expensive than regular outpatient visits.",
      },
      {
        q: "Ambulance",
        intro: "Public emergency ambulances in Korea are usually free of charge.",
      },
    ],
  },
  {
    id: "payment-unpaid",
    icon: CreditCard,
    title: "Payment & Unpaid Fees",
    desc: "Check premium pay & NHIS bill",
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    items: [
      {
        q: "How much is the monthly premium?",
        bullets: [
          "Depends on visa type and income.",
          "Students and E-9 workers usually pay a fixed amount.",
        ],
      },
      {
        q: "What if I miss a payment?",
        bullets: [
          "You will receive a late notice.",
          "A small late fee may be added.",
        ],
      },
      {
        q: "What if I don't pay for several months?",
        bullets: [
          "Coverage may be suspended.",
          "It may affect visa status.",
          "Legal collection procedures may begin.",
        ],
      },
      {
        q: "What should I do if I missed payment?",
        intro: "Pay as soon as possible through:",
        bullets: [
          "Online banking",
          "NHIS website",
          "NHIS mobile app",
        ],
      },
      {
        q: "How can I check unpaid insurance?",
        bullets: [
          "NHIS website",
          "NHIS mobile app",
          "Call NHIS: 033-811-2000 (foreign languages) or 1577-1000",
        ],
      },
    ],
  },
  {
    id: "work-injury",
    icon: HardHat,
    title: "Work Injury (E-9)",
    desc: "Insurance for job injuries",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    items: [
      {
        q: "Which insurance applies?",
        intro: "If you are injured during work, it is covered by Workers' Compensation Insurance, not NHIS.",
      },
      {
        q: "Coverage",
        bullets: [
          "This mandatory insurance covers 100% of treatment costs (hospital care, surgery, medication, rehabilitation).",
          "If you cannot work during recovery, you may receive about 70% of your wage.",
        ],
      },
      {
        q: "What should I do?",
        numbered: [
          "Inform your employer",
          "Go to a hospital",
          "Tell staff it is a workplace accident",
          "File a compensation claim",
        ],
      },
      {
        q: "Need help?",
        intro: "Workers' compensation service: 1588-0075. Ministry of Employment and Labor: 1350.",
      },
    ],
  },
];

