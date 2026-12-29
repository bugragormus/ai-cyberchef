"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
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
    <section className="flex h-full min-h-[420px] flex-col bg-[#f8f8f6]">
      {/* Panel header */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[#e4e3de] px-5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#181818]">
            {t.recipe.title}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[#8c8b85]">
            {steps.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#181818] transition hover:text-[#b44730]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.recipe.addStep}</span>
        </button>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto">
        {steps.length === 0 ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center px-6 text-center">
            <p className="text-[13px] font-medium text-[#181818]">
              {t.recipe.emptyTitle}
            </p>
            <p className="mt-1 max-w-xs text-[12px] text-[#646464]">
              {t.recipe.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-[#cecdc7] bg-[#ffffff] px-3 py-1.5 font-mono text-[11px] text-[#181818] transition hover:border-[#8c8b85]"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.recipe.addStep}
            </button>
          </div>
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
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

      {/* Footer */}
      <div className="flex h-9 items-center justify-between border-t border-[#e4e3de] bg-[#f8f8f6] px-5 font-mono text-[10.5px] text-[#8c8b85]">
        <span>
          {t.recipe.totalTime}{" "}
          <span className="tabular-nums text-[#181818]">
            {result ? `${result.totalDurationMs.toFixed(2)} ms` : "0.00 ms"}
          </span>
        </span>
        {result?.hasError ? (
          <span className="font-medium uppercase text-[#b44730]">
            {t.recipe.step} {(result.failedStepIndex ?? 0) + 1} ERR
          </span>
        ) : (
          <span className={steps.length > 0 ? "font-medium text-[#1b7f52]" : "text-[#8c8b85]"}>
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
