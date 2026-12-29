"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Layers, Plus } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import type { OperationId, PipelineResult, RecipeStep } from "@/lib/types";
import { OperationPicker } from "./OperationPicker";
import { RecipeStepCard } from "./RecipeStepCard";

interface RecipePanelProps {
  steps: RecipeStep[];
  result: PipelineResult | null;
  onAddStep: (opId: OperationId) => void;
  onToggleStep: (stepId: string) => void;
  onMoveStep: (index: number, direction: -1 | 1) => void;
  onRemoveStep: (stepId: string) => void;
  onParamChange: (
    stepId: string,
    key: string,
    value: string | number | boolean
  ) => void;
}

export function RecipePanel({
  steps,
  result,
  onAddStep,
  onToggleStep,
  onMoveStep,
  onRemoveStep,
  onParamChange,
}: RecipePanelProps) {
  const { t } = useLocale();
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <section className="flex h-full min-h-[380px] flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#111115]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            {t.recipe.title}
          </h2>
          <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {steps.length} {t.recipe.stepsCount}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.recipe.addStep}</span>
        </button>
      </div>

      {/* Step list */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {steps.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 p-6 text-center">
            <Layers className="mb-2.5 h-6 w-6 text-zinc-600" />
            <p className="text-xs font-medium text-zinc-300">
              {t.recipe.emptyTitle}
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-zinc-500">
              {t.recipe.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.recipe.addStep}
            </button>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {steps.map((step, index) => (
              <RecipeStepCard
                key={step.id}
                step={step}
                index={index}
                total={steps.length}
                result={result?.steps[index]}
                onToggle={() => onToggleStep(step.id)}
                onMoveUp={() => onMoveStep(index, -1)}
                onMoveDown={() => onMoveStep(index, 1)}
                onRemove={() => onRemoveStep(step.id)}
                onParamChange={(key, value) => onParamChange(step.id, key, value)}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer timing summary */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 bg-zinc-950/50 px-4 py-2.5 text-[11px] text-zinc-400">
        <span>
          {t.recipe.totalTime}:{" "}
          <strong className="font-mono text-zinc-200">
            {result ? `${result.totalDurationMs.toFixed(2)} ms` : "0.00 ms"}
          </strong>
        </span>
        {result?.hasError ? (
          <span className="font-mono text-[10px] text-rose-400">
            {t.recipe.step} {(result.failedStepIndex ?? 0) + 1} error
          </span>
        ) : (
          <span className="font-mono text-[10px] text-emerald-400/90">
            {steps.length > 0 ? "OK" : "IDLE"}
          </span>
        )}
      </div>

      <OperationPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={onAddStep}
      />
    </section>
  );
}
