import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

// Works with any OpenAI-compatible provider. Defaults to Google Gemini's free tier.
//   AI_API_KEY  (required)  - e.g. a free key from https://aistudio.google.com/apikey
//   AI_BASE_URL (optional)  - default: Gemini's OpenAI-compatible endpoint
//   AI_MODEL    (optional)  - default: gemini-2.5-flash
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
const DEFAULT_MODEL = "gemini-2.5-flash";

export async function askAboutData(question: string, csv: string, summary: string) {
  const apiKey = process.env["AI_API_KEY"];
  if (!apiKey) throw new Error("خدمة الذكاء الاصطناعي غير مهيأة");
  const provider = createOpenAI({
    baseURL: process.env["AI_BASE_URL"] || DEFAULT_BASE_URL,
    apiKey,
  });
  let failure: unknown;
  const result = streamText({
    model: provider.chat(process.env["AI_MODEL"] || DEFAULT_MODEL),
    instructions:
      "أنت محلل بيانات خبير. أجب بالعربية بإيجاز ووضوح بناءً على البيانات المرفقة فقط. اذكر الأرقام بدقة، واستخدم نقاطاً قصيرة عند الحاجة. إذا كانت البيانات مقتطعة فنبّه لذلك.",
    messages: [
      {
        role: "user",
        content: `ملخص الأعمدة:\n${summary}\n\nالبيانات (CSV):\n${csv}\n\nالسؤال: ${question}`,
      },
    ],
    onError: ({ error }) => {
      failure = error;
      console.error("AI stream error", (error as any)?.statusCode, (error as any)?.responseBody ?? error);
    },
  });
  let text = "";
  try {
    text = await result.text;
  } catch (e) {
    failure = e;
    console.error("AI error", e);
  }
  if (!text && failure) {
    const msg = String((failure as { message?: string }).message ?? failure);
    if (msg.includes("402")) throw new Error("نفد رصيد الذكاء الاصطناعي");
    if (msg.includes("429")) throw new Error("طلبات كثيرة، حاول بعد قليل");
    throw new Error("تعذر الحصول على إجابة");
  }
  return text;
}
