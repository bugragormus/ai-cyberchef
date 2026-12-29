"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { OPERATIONS } from "@/lib/operations/registry";
import { useLocale } from "@/lib/i18n/context";
import type { OperationParams, RecipeStep, StepResult } from "@/lib/types";

interface RecipeStepCardProps {
  step: RecipeStep;
  index: number;
  total: number;
  result?: StepResult;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onParamChange: (key: string, value: string | number | boolean) => void;
}

export function RecipeStepCard({
  step,
  index,
  total,
  result,
  onToggle,
  onMoveUp,
  onMoveDown,
  onRemove,
  onParamChange,
}: RecipeStepCardProps) {
  const { t } = useLocale();
  const [expanded, setExpanded] = useState(false);

  const def = OPERATIONS[step.opId];
  const meta = t.operations[step.opId];
  const isError = result?.status === "error";
  const isSkipped = result?.status === "skipped";

  const previewText = result?.output
    ? result.output.length > 600
      ? `${result.output.slice(0, 600)}\n… (${result.output.length} chars)`
      : result.output
    : "";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className={`border-b border-[#212329] transition-colors ${
        !step.enabled
          ? "opacity-45"
          : isError
          ? "bg-[#f05a3c]/[0.06]"
          : "hover:bg-[#121317]"
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 px-5 py-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 font-mono text-[11px] tabular-nums text-[#5f6470]">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium tracking-[-0.01em] text-[#f4f5f7]">
                {meta.label}
              </span>

              {result?.status === "ok" && (
                <span className="font-mono text-[10.5px] tabular-nums text-[#46c989]">
                  {result.durationMs < 1
                    ? `${result.durationMs.toFixed(2)} ms`
                    : `${result.durationMs.toFixed(1)} ms`}
                </span>
              )}

              {isError && (
                <span className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#f05a3c]">
                  ERROR
                </span>
              )}

              {isSkipped && step.enabled && (
                <span className="font-mono text-[10.5px] text-[#5f6470]">
                  {t.recipe.skipped}
                </span>
              )}
            </div>

            {step.reason && (
              <p className="mt-0.5 text-[11.5px] leading-snug text-[#7c818d]">
                {step.reason}
              </p>
            )}
          </div>
        </div>

        {/* Minimal actions */}
        <div className="flex shrink-0 items-center gap-1 pt-0.5">
          <button
            type="button"
            onClick={onToggle}
            title={step.enabled ? t.recipe.enabled : t.recipe.disabled}
            className="p-1 text-[#5f6470] transition hover:text-[#f4f5f7]"
          >
            {step.enabled ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            title={t.recipe.moveUp}
            className="p-1 text-[#5f6470] transition hover:text-[#f4f5f7] disabled:opacity-25"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            title={t.recipe.moveDown}
            className="p-1 text-[#5f6470] transition hover:text-[#f4f5f7] disabled:opacity-25"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            title={t.recipe.remove}
            className="p-1 text-[#5f6470] transition hover:text-[#f05a3c]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline parameters */}
      {def.params.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 pb-3 pl-12 pr-5 sm:grid-cols-2">
          {def.params.map((field) => {
            const val = (step.params as OperationParams)[field.key] ?? field.defaultValue;
            const label = t.params[field.key] ?? field.key;

            if (field.type === "boolean") {
              return (
                <label
                  key={field.key}
                  className="flex cursor-pointer items-center gap-2 text-[11.5px] text-[#989ca6]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onParamChange(field.key, e.target.checked)}
                    className="h-3.5 w-3.5 rounded-[3px] border-[#32353e] bg-[#090a0c] accent-[#f05a3c]"
                  />
                  <span>{label}</span>
                </label>
              );
            }

            if (field.type === "select") {
              return (
                <label key={field.key} className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#5f6470]">
                  <span>{label}</span>
                  <select
                    value={String(val)}
                    onChange={(e) => onParamChange(field.key, e.target.value)}
                    className="h-8 rounded-[5px] border border-[#262830] bg-[#090a0c] px-2 font-mono text-[11.5px] normal-case tracking-normal text-[#e4e6eb] focus:border-[#5a5e6b] focus:outline-none"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t.params[opt.labelKey] ?? opt.value}
                      </option>
                    ))}
                  </select>
                </label>
              );
            }

            if (field.type === "number") {
              return (
                <label key={field.key} className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#5f6470]">
                  <span>{label}</span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={Number(val)}
                    onChange={(e) =>
                      onParamChange(field.key, Number(e.target.value) || 0)
                    }
                    className="h-8 rounded-[5px] border border-[#262830] bg-[#090a0c] px-2 font-mono text-[11.5px] normal-case tracking-normal text-[#e4e6eb] focus:border-[#5a5e6b] focus:outline-none"
                  />
                </label>
              );
            }

            return (
              <label
                key={field.key}
                className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#5f6470] sm:col-span-2"
              >
                <span>{label}</span>
                <input
                  type="text"
                  value={String(val)}
                  placeholder={
                    field.placeholderKey ? t.params[field.placeholderKey] : undefined
                  }
                  onChange={(e) => onParamChange(field.key, e.target.value)}
                  className="h-8 rounded-[5px] border border-[#262830] bg-[#090a0c] px-2.5 font-mono text-[11.5px] normal-case tracking-normal text-[#e4e6eb] placeholder:text-[#4e535e] focus:border-[#5a5e6b] focus:outline-none"
                />
              </label>
            );
          })}
        </div>
      )}

      {/* Error message */}
      {isError && result?.error && (
        <div className="border-t border-[#f05a3c]/25 bg-[#f05a3c]/[0.08] py-2 pl-12 pr-5 font-mono text-[11px] text-[#ff9580]">
          {t.recipe.failedAt}: {result.error}
        </div>
      )}

      {/* Expandable intermediate output */}
      {result && result.status === "ok" && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between py-2 pl-12 pr-5 font-mono text-[10.5px] text-[#6d727e] transition hover:text-[#c5c9d2]"
          >
            <span className="inline-flex items-center gap-1">
              {expanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              {expanded ? t.recipe.hideIntermediate : t.recipe.showIntermediate}
            </span>
            <span className="tabular-nums text-[#5f6470]">{result.byteLength} B</span>
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="overflow-hidden"
              >
                <pre className="max-h-44 overflow-auto border-t border-[#1c1e24] bg-[#07080a] py-2.5 pl-12 pr-5 font-mono text-[11px] leading-relaxed text-[#b5bac4] whitespace-pre-wrap break-all">
                  {previewText || "(empty)"}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
