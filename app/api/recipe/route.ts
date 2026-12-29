import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { aiRecipeOutputSchema, recipeRequestSchema } from "@/lib/ai/schema";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/promptBuilder";
import { buildLocalRecipe } from "@/lib/ai/localPlanner";
import { getDefaultParams } from "@/lib/operations/registry";
import type { RecipePlanResponse } from "@/lib/types";

export const runtime = "nodejs";

// Simple per-instance sliding window rate limit (safe guard for demos)
const RATE_LIMIT_MAX = Number(process.env.AI_RATE_LIMIT_MAX ?? 15);
const RATE_LIMIT_WINDOW_MS = Number(
  process.env.AI_RATE_LIMIT_WINDOW_MS ?? 60 * 60 * 1000
);
const ipBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipBuckets.set(ip, timestamps);
  return false;
}

export async function GET() {
  return NextResponse.json({
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    mode: process.env.GEMINI_API_KEY?.trim() ? "ai+local" : "local-only",
  });
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = recipeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { prompt, locale, signals } = parsed.data;
  // Optional BYOK header sent directly by user from browser localStorage (never logged or stored)
  const byokKey = req.headers.get("x-gemini-key")?.trim() || "";
  const serverKey = process.env.GEMINI_API_KEY?.trim() || "";
  const apiKey = byokKey || serverKey;
  const usingByok = Boolean(byokKey);

  // Tier 2 fallback: no API key configured
  if (!apiKey) {
    const local = buildLocalRecipe(prompt, signals, locale);
    return NextResponse.json(local satisfies RecipePlanResponse);
  }

  // Per-IP rate limit guard for server-managed key only (BYOK users use their own quota)
  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";

  if (!usingByok && isRateLimited(ip)) {
    const local = buildLocalRecipe(prompt, signals, locale);
    local.warnings.unshift(
      locale === "tr"
        ? "AI oran limitine ulaşıldı; yerel planlayıcı kullanıldı."
        : "AI rate limit reached; used the offline local planner instead."
    );
    return NextResponse.json(local satisfies RecipePlanResponse);
  }

  // Tier 1: Google Gemini structured output (receives prompt + anonymous flags ONLY)
  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const { object } = await generateObject({
      model: google(modelName),
      schema: aiRecipeOutputSchema,
      system: buildSystemPrompt(locale),
      prompt: buildUserPrompt(prompt, signals),
      maxOutputTokens: 600,
      temperature: 0.1,
    });

    const response: RecipePlanResponse = {
      source: "ai",
      summary: object.summary,
      steps: object.steps.map((step) => ({
        opId: step.opId,
        params: {
          ...getDefaultParams(step.opId),
          ...step.params,
        },
        reason: step.reason,
      })),
      warnings: object.warnings,
    };

    return NextResponse.json(response);
  } catch {
    const local = buildLocalRecipe(prompt, signals, locale);
    local.warnings.unshift(
      locale === "tr"
        ? "AI servisi geçici olarak yanıt vermedi; yerel planlayıcı kullanıldı."
        : "AI service was temporarily unavailable; used local planner."
    );
    return NextResponse.json(local satisfies RecipePlanResponse);
  }
}
