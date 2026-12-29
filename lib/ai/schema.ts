import { z } from "zod";
import { OPERATION_IDS } from "../operations/registry";

export const formatSignalsSchema = z.object({
  length: z.number().int().min(0).max(5_000_000),
  hasJwt: z.boolean(),
  hasBase64: z.boolean(),
  hasBase64Url: z.boolean(),
  hasUrlEncoding: z.boolean(),
  hasHex: z.boolean(),
  hasGzipInBase64: z.boolean(),
  hasJson: z.boolean(),
  hasUnixTimestamp: z.boolean(),
  hasSecrets: z.boolean(),
});

export const recipeRequestSchema = z.object({
  prompt: z.string().trim().min(2).max(500),
  locale: z.enum(["en", "tr"]).default("en"),
  signals: formatSignalsSchema,
});

export const recipeStepParamSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean()])
);

export const aiRecipeOutputSchema = z.object({
  summary: z.string().min(1).max(240),
  steps: z
    .array(
      z.object({
        opId: z.enum(OPERATION_IDS),
        params: recipeStepParamSchema.default({}),
        reason: z.string().min(1).max(160),
      })
    )
    .min(1)
    .max(8),
  warnings: z.array(z.string().max(180)).max(4).default([]),
});

export type RecipeRequestPayload = z.infer<typeof recipeRequestSchema>;
export type AiRecipeOutput = z.infer<typeof aiRecipeOutputSchema>;
