import { OPERATIONS } from "../operations/registry";
import type { PipelineResult, RecipeStep, StepResult } from "../types";

const encoder = new TextEncoder();

export async function runPipeline(
  rawInput: string,
  steps: RecipeStep[]
): Promise<PipelineResult> {
  const results: StepResult[] = [];
  let current = rawInput;
  let totalDurationMs = 0;
  let failedStepIndex: number | null = null;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];

    if (failedStepIndex !== null) {
      results.push({
        stepId: step.id,
        opId: step.opId,
        enabled: step.enabled,
        status: "skipped",
        output: "",
        durationMs: 0,
        byteLength: 0,
      });
      continue;
    }

    if (!step.enabled) {
      results.push({
        stepId: step.id,
        opId: step.opId,
        enabled: false,
        status: "skipped",
        output: current,
        durationMs: 0,
        byteLength: encoder.encode(current).length,
      });
      continue;
    }

    const op = OPERATIONS[step.opId];
    if (!op) {
      failedStepIndex = i;
      results.push({
        stepId: step.id,
        opId: step.opId,
        enabled: true,
        status: "error",
        output: current,
        durationMs: 0,
        byteLength: encoder.encode(current).length,
        error: `Unknown operation: ${step.opId}`,
      });
      continue;
    }

    const start = performance.now();
    try {
      const nextOutput = await op.run(current, step.params);
      const durationMs = Math.max(0.01, performance.now() - start);
      totalDurationMs += durationMs;
      current = nextOutput;
      results.push({
        stepId: step.id,
        opId: step.opId,
        enabled: true,
        status: "ok",
        output: current,
        durationMs,
        byteLength: encoder.encode(current).length,
      });
    } catch (err) {
      const durationMs = Math.max(0.01, performance.now() - start);
      totalDurationMs += durationMs;
      failedStepIndex = i;
      results.push({
        stepId: step.id,
        opId: step.opId,
        enabled: true,
        status: "error",
        output: current,
        durationMs,
        byteLength: encoder.encode(current).length,
        error: err instanceof Error ? err.message : "Transformation failed",
      });
    }
  }

  return {
    steps: results,
    finalOutput: current,
    totalDurationMs,
    hasError: failedStepIndex !== null,
    failedStepIndex,
  };
}
