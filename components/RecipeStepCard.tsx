"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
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
  previousOutput: string;
  isDragOver: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onParamChange: (key: string, value: string | number | boolean) => void;
}

const encoder = new TextEncoder();

interface DiffLine {
  type: "same" | "add" | "del";
  text: string;
}

function computeSimpleDiff(before: string, after: string): DiffLine[] {
  if (before === after) return [];
  const aLines = before.split("\n").slice(0, 40);
  const bLines = after.split("\n").slice(0, 40);
  const max = Math.max(aLines.length, bLines.length);
  const out: DiffLine[] = [];

  for (let i = 0; i < max; i++) {
    const a = aLines[i];
    const b = bLines[i];
    if (a === b && a !== undefined) {
      out.push({ type: "same", text: a });
    } else {
      if (a !== undefined) out.push({ type: "del", text: a });
      if (b !== undefined) out.push({ type: "add", text: b });
    }
  }
  return out;
}

export function RecipeStepCard({
  step,
  index,
  total,
  result,
  previousOutput,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onToggle,
  onMoveUp,
  onMoveDown,
  onRemove,
  onParamChange,
}: RecipeStepCardProps) {
  const { t } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<"output" | "diff">("output");

  const def = OPERATIONS[step.opId];
  const meta = t.operations[step.opId];
  const isError = result?.status === "error";
  const isSkipped = result?.status === "skipped";

  const previewText = result?.output
    ? result.output.length > 600
      ? `${result.output.slice(0, 600)}\n… (${result.output.length} chars)`
      : result.output
    : "";

  const prevBytes = useMemo(
    () => encoder.encode(previousOutput).length,
    [previousOutput]
  );

  const diffLines = useMemo(() => {
    if (!expanded || tab !== "diff" || !result) return [];
    return computeSimpleDiff(previousOutput, result.output);
  }, [expanded, tab, previousOutput, result]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`border-b border-[#e4e3de] transition-colors ${
        isDragOver
          ? "border-t-2 border-t-[#b44730] bg-[#f2f1ed]"
          : !step.enabled
          ? "opacity-45"
          : isError
          ? "bg-[#b44730]/[0.05]"
          : "hover:bg-[#f2f1ed]/60"
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-start gap-2">
          <button
            type="button"
            title={t.recipe.dragHint}
            className="mt-0.5 cursor-grab text-[#cecdc7] transition hover:text-[#646464] active:cursor-grabbing"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>

          <span className="mt-0.5 font-mono text-[11px] tabular-nums text-[#8c8b85]">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium tracking-[-0.01em] text-[#181818]">
                {meta.label}
              </span>

              {result?.status === "ok" && (
                <span className="font-mono text-[10.5px] tabular-nums text-[#1b7f52]">
                  {result.durationMs < 1
                    ? `${result.durationMs.toFixed(2)} ms`
                    : `${result.durationMs.toFixed(1)} ms`}
                </span>
              )}

              {isError && (
                <span className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#b44730]">
                  ERROR
                </span>
              )}

              {isSkipped && step.enabled && (
                <span className="font-mono text-[10.5px] text-[#8c8b85]">
                  {t.recipe.skipped}
                </span>
              )}
            </div>

            {step.reason && (
              <p className="mt-0.5 text-[11.5px] leading-snug text-[#646464]">
                {step.reason}
              </p>
            )}
          </div>
        </div>

        {/* Minimal actions */}
        <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
          <button
            type="button"
            onClick={onToggle}
            title={step.enabled ? t.recipe.enabled : t.recipe.disabled}
            className="p-1 text-[#8c8b85] transition hover:text-[#181818]"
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
            className="p-1 text-[#8c8b85] transition hover:text-[#181818] disabled:opacity-25"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            title={t.recipe.moveDown}
            className="p-1 text-[#8c8b85] transition hover:text-[#181818] disabled:opacity-25"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            title={t.recipe.remove}
            className="p-1 text-[#8c8b85] transition hover:text-[#b44730]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline parameters */}
      {def.params.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 pb-3 pl-14 pr-5 sm:grid-cols-2">
          {def.params.map((field) => {
            const val = (step.params as OperationParams)[field.key] ?? field.defaultValue;
            const label = t.params[field.key] ?? field.key;

            if (field.type === "boolean") {
              return (
                <label
                  key={field.key}
                  className="flex cursor-pointer items-center gap-2 text-[11.5px] text-[#181818]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onParamChange(field.key, e.target.checked)}
                    className="h-3.5 w-3.5 rounded-[3px] border-[#cecdc7] bg-[#ffffff] accent-[#181818]"
                  />
                  <span>{label}</span>
                </label>
              );
            }

            if (field.type === "select") {
              return (
                <label
                  key={field.key}
                  className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#8c8b85]"
                >
                  <span>{label}</span>
                  <select
                    value={String(val)}
                    onChange={(e) => onParamChange(field.key, e.target.value)}
                    className="h-8 rounded-[5px] border border-[#cecdc7] bg-[#ffffff] px-2 font-mono text-[11.5px] normal-case tracking-normal text-[#181818] focus:border-[#b44730] focus:outline-none"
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
                <label
                  key={field.key}
                  className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#8c8b85]"
                >
                  <span>{label}</span>
                  <input
                    type="number"
                    min={field.key === "shift" ? -25 : 0}
                    max={field.key === "shift" ? 25 : 8}
                    value={Number(val)}
                    onChange={(e) =>
                      onParamChange(field.key, Number(e.target.value) || 0)
                    }
                    className="h-8 rounded-[5px] border border-[#cecdc7] bg-[#ffffff] px-2 font-mono text-[11.5px] normal-case tracking-normal text-[#181818] focus:border-[#b44730] focus:outline-none"
                  />
                </label>
              );
            }

            return (
              <label
                key={field.key}
                className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#8c8b85] sm:col-span-2"
              >
                <span>{label}</span>
                <input
                  type="text"
                  value={String(val)}
                  placeholder={
                    field.placeholderKey ? t.params[field.placeholderKey] : undefined
                  }
                  onChange={(e) => onParamChange(field.key, e.target.value)}
                  className="h-8 rounded-[5px] border border-[#cecdc7] bg-[#ffffff] px-2.5 font-mono text-[11.5px] normal-case tracking-normal text-[#181818] placeholder:text-[#8c8b85] focus:border-[#b44730] focus:outline-none"
                />
              </label>
            );
          })}
        </div>
      )}

      {/* Error message */}
      {isError && result?.error && (
        <div className="border-t border-[#b44730]/20 bg-[#b44730]/[0.06] py-2 pl-14 pr-5 font-mono text-[11px] text-[#8c2e1c]">
          {t.recipe.failedAt}: {result.error}
        </div>
      )}

      {/* Expandable intermediate output + inline diff */}
      {result && result.status === "ok" && (
        <div>
          <div className="flex items-center justify-between py-2 pl-14 pr-5 font-mono text-[10.5px] text-[#646464]">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 transition hover:text-[#181818]"
            >
              {expanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              {expanded ? t.recipe.hideIntermediate : t.recipe.showIntermediate}
            </button>

            <div className="flex items-center gap-3">
              {expanded && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTab("output")}
                    className={`transition ${
                      tab === "output"
                        ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                        : "text-[#8c8b85] hover:text-[#181818]"
                    }`}
                  >
                    {t.recipe.outputTab}
                  </button>
                  <span className="text-[#cecdc7]">/</span>
                  <button
                    type="button"
                    onClick={() => setTab("diff")}
                    className={`transition ${
                      tab === "diff"
                        ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                        : "text-[#8c8b85] hover:text-[#181818]"
                    }`}
                  >
                    {t.recipe.diffTab}
                  </button>
                </div>
              )}
              <span className="tabular-nums text-[#8c8b85]">
                {prevBytes} → {result.byteLength} B
              </span>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="overflow-hidden"
              >
                {tab === "output" ? (
                  <pre className="max-h-44 overflow-auto border-t border-[#e4e3de] bg-[#f2f1ed] py-2.5 pl-14 pr-5 font-mono text-[11px] leading-relaxed text-[#383838] whitespace-pre-wrap break-all">
                    {previewText || "(empty)"}
                  </pre>
                ) : (
                  <div className="max-h-48 overflow-auto border-t border-[#e4e3de] bg-[#f2f1ed] py-2 font-mono text-[11px] leading-relaxed">
                    {diffLines.length === 0 ? (
                      <p className="py-2 pl-14 pr-5 text-[#8c8b85]">
                        {t.recipe.diffEmpty}
                      </p>
                    ) : (
                      diffLines.map((line, i) => (
                        <div
                          key={i}
                          className={`whitespace-pre-wrap break-all py-0.5 pl-12 pr-4 ${
                            line.type === "add"
                              ? "bg-[#1b7f52]/10 text-[#145938]"
                              : line.type === "del"
                              ? "bg-[#b44730]/10 text-[#8c2e1c]"
                              : "text-[#646464]"
                          }`}
                        >
                          <span className="mr-2 select-none opacity-60">
                            {line.type === "add"
                              ? "+"
                              : line.type === "del"
                              ? "-"
                              : " "}
                          </span>
                          {line.text || " "}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
