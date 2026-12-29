"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  MinusCircle,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { OPERATIONS } from "@/lib/operations/registry";
import { useLocale } from "@/lib/i18n/context";
import type {
  OperationCategory,
  OperationParams,
  RecipeStep,
  StepResult,
} from "@/lib/types";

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

const CATEGORY_ACCENT: Record<OperationCategory, string> = {
  encoding: "bg-cyan-400",
  compression: "bg-amber-400",
  parsing: "bg-emerald-400",
  time: "bg-sky-400",
  crypto: "bg-violet-400",
  privacy: "bg-rose-400",
};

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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      className={`overflow-hidden rounded-xl border transition-colors ${
        !step.enabled
          ? "border-zinc-800/60 bg-zinc-950/50 opacity-65"
          : isError
          ? "border-rose-500/50 bg-rose-950/20"
          : "border-zinc-800 bg-zinc-950/90 hover:border-zinc-700"
      }`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <div className="flex min-w-0 items-start gap-2.5">
          <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-zinc-700/80 bg-zinc-900 font-mono text-[10px] font-semibold text-zinc-300">
            {index + 1}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${CATEGORY_ACCENT[def.category]}`}
              />
              <span className="truncate text-xs font-semibold text-zinc-100">
                {meta.label}
              </span>

              {result?.status === "ok" && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  {result.durationMs < 1
                    ? `${result.durationMs.toFixed(2)} ms`
                    : `${result.durationMs.toFixed(1)} ms`}
                </span>
              )}

              {isError && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  ERR
                </span>
              )}

              {isSkipped && step.enabled && (
                <span className="inline-flex items-center gap-1 rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  <MinusCircle className="h-2.5 w-2.5" />
                  {t.recipe.skipped}
                </span>
              )}
            </div>

            {step.reason && (
              <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                {step.reason}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onToggle}
            title={step.enabled ? t.recipe.enabled : t.recipe.disabled}
            className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            {step.enabled ? (
              <Eye className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
            )}
          </button>
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            title={t.recipe.moveUp}
            className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            title={t.recipe.moveDown}
            className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            title={t.recipe.remove}
            className="rounded-md p-1 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline parameters */}
      {def.params.length > 0 && (
        <div className="grid grid-cols-1 gap-2 border-t border-zinc-800/70 bg-zinc-900/40 px-3 py-2 sm:grid-cols-2">
          {def.params.map((field) => {
            const val = (step.params as OperationParams)[field.key] ?? field.defaultValue;
            const label = t.params[field.key] ?? field.key;

            if (field.type === "boolean") {
              return (
                <label
                  key={field.key}
                  className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-300"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onParamChange(field.key, e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-zinc-600 bg-zinc-950 accent-cyan-500"
                  />
                  <span>{label}</span>
                </label>
              );
            }

            if (field.type === "select") {
              return (
                <label key={field.key} className="flex flex-col gap-1 text-[10px] text-zinc-400">
                  <span>{label}</span>
                  <select
                    value={String(val)}
                    onChange={(e) => onParamChange(field.key, e.target.value)}
                    className="h-7 rounded-md border border-zinc-800 bg-zinc-950 px-2 font-mono text-[11px] text-zinc-200 focus:border-cyan-500/60 focus:outline-none"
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
                <label key={field.key} className="flex flex-col gap-1 text-[10px] text-zinc-400">
                  <span>{label}</span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={Number(val)}
                    onChange={(e) =>
                      onParamChange(field.key, Number(e.target.value) || 0)
                    }
                    className="h-7 rounded-md border border-zinc-800 bg-zinc-950 px-2 font-mono text-[11px] text-zinc-200 focus:border-cyan-500/60 focus:outline-none"
                  />
                </label>
              );
            }

            return (
              <label
                key={field.key}
                className="flex flex-col gap-1 text-[10px] text-zinc-400 sm:col-span-2"
              >
                <span>{label}</span>
                <input
                  type="text"
                  value={String(val)}
                  placeholder={
                    field.placeholderKey ? t.params[field.placeholderKey] : undefined
                  }
                  onChange={(e) => onParamChange(field.key, e.target.value)}
                  className="h-7 rounded-md border border-zinc-800 bg-zinc-950 px-2 font-mono text-[11px] text-cyan-200 placeholder:text-zinc-600 focus:border-cyan-500/60 focus:outline-none"
                />
              </label>
            );
          })}
        </div>
      )}

      {/* Error banner */}
      {isError && result?.error && (
        <div className="border-t border-rose-500/30 bg-rose-950/40 px-3 py-2 text-[11px] text-rose-200">
          <span className="font-semibold">{t.recipe.failedAt}:</span>{" "}
          <span className="font-mono">{result.error}</span>
        </div>
      )}

      {/* Expandable intermediate output */}
      {result && result.status === "ok" && (
        <div className="border-t border-zinc-800/70">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between px-3 py-1.5 text-[11px] text-zinc-400 transition hover:bg-zinc-900/60 hover:text-zinc-200"
          >
            <span className="inline-flex items-center gap-1">
              {expanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              {expanded ? t.recipe.hideIntermediate : t.recipe.showIntermediate}
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              {result.byteLength} B
            </span>
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="overflow-hidden"
              >
                <pre className="max-h-40 overflow-auto border-t border-zinc-800/60 bg-[#08080b] p-2.5 font-mono text-[11px] leading-relaxed text-zinc-300 whitespace-pre-wrap break-all">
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
