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
    <section className="flex h-full min-h-[420px] flex-col bg-[#0c0d10]">
      {/* Panel header */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[#212329] px-5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#c5c9d2]">
            {t.recipe.title}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[#5f6470]">
            {steps.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#e4e6eb] transition hover:text-[#f05a3c]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.recipe.addStep}</span>
        </button>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto">
        {steps.length === 0 ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center px-6 text-center">
            <p className="text-[13px] font-medium text-[#c5c9d2]">
              {t.recipe.emptyTitle}
            </p>
            <p className="mt-1 max-w-xs text-[12px] text-[#5f6470]">
              {t.recipe.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-[#2a2d35] px-3 py-1.5 font-mono text-[11px] text-[#e4e6eb] transition hover:border-[#414552]"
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
      <div className="flex h-9 items-center justify-between border-t border-[#212329] px-5 font-mono text-[10.5px] text-[#5f6470]">
        <span>
          {t.recipe.totalTime}{" "}
          <span className="tabular-nums text-[#c5c9d2]">
            {result ? `${result.totalDurationMs.toFixed(2)} ms` : "0.00 ms"}
          </span>
        </span>
        {result?.hasError ? (
          <span className="uppercase text-[#f05a3c]">
            {t.recipe.step} {(result.failedStepIndex ?? 0) + 1} ERR
          </span>
        ) : (
          <span className={steps.length > 0 ? "text-[#46c989]" : "text-[#5f6470]"}>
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
