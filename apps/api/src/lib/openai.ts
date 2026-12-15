import OpenAI from "openai";

// Replit의 AI_INTEGRATIONS_* 변수와 일반 OPENAI_* 변수를 모두 지원
const apiKey =
  process.env.OPENAI_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const baseURL =
  process.env.OPENAI_BASE_URL ?? process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;

// 키가 없어도 서버는 켜지고, AI 기능만 오류를 돌려줍니다 (병원 검색·보험 계산 등은 정상 동작)
if (!apiKey) {
  console.warn("OPENAI_API_KEY is not set: AI chat, translation and AI clinic match will return errors.");
}

export const aiEnabled = Boolean(apiKey);

export const openai = new OpenAI({
  apiKey: apiKey || "missing-openai-api-key",
  ...(baseURL ? { baseURL } : {}),
});
