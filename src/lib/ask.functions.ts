import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const askData = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        question: z.string().min(1).max(500),
        csv: z.string().max(40000),
        summary: z.string().max(4000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { askAboutData } = await import("./ai.server");
    try {
      return { answer: await askAboutData(data.question, data.csv, data.summary) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "حدث خطأ" };
    }
  });
