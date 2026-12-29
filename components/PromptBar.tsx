"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Lock, RotateCcw, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import type { FormatSignals, PlannerSource } from "@/lib/types";

interface PromptBarProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
  isPlanning: boolean;
  signals: FormatSignals;
  aiConfigured: boolean | null;
  lastPlan: {
    source: PlannerSource;
    summary: string;
    warnings: string[];
  } | null;
}

export function PromptBar({
  prompt,
  onPromptChange,
  onSubmit,
  onReset,
  isPlanning,
  signals,
  aiConfigured,
  lastPlan,
}: PromptBarProps) {
  const { t } = useLocale();
  const [localError, setLocalError] = useState<string | null>(null);

  const signalChips: string[] = [];
  if (signals.hasJwt) signalChips.push(t.signals.jwt);
  if (signals.hasGzipInBase64) signalChips.push(t.signals.gzip);
  if (signals.hasBase64) signalChips.push(t.signals.base64);
  if (signals.hasBase64Url) signalChips.push(t.signals.base64url);
  if (signals.hasUrlEncoding) signalChips.push(t.signals.url);
  if (signals.hasHex) signalChips.push(t.signals.hex);
  if (signals.hasJson) signalChips.push(t.signals.json);
  if (signals.hasUnixTimestamp) signalChips.push(t.signals.unix);
  if (signals.hasSecrets) signalChips.push(t.signals.secrets);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setLocalError(t.prompt.emptyError);
      return;
    }
    setLocalError(null);
    onSubmit();
  };

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-[#111115]/90 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] sm:p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
          <input
            type="text"
            value={prompt}
            onChange={(e) => {
              onPromptChange(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder={t.prompt.placeholder}
            className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/90 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-cyan-500/70 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="submit"
            disabled={isPlanning}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(6,182,212,0.22)] transition hover:brightness-110 disabled:opacity-60 sm:flex-none"
          >
            {isPlanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.prompt.building}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{t.prompt.buildButton}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            title={t.prompt.clearRecipe}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.prompt.clearRecipe}</span>
          </button>
        </div>
      </form>

      {/* Transparency strip: shows what leaves the browser */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5 text-zinc-400">
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <Lock className="h-3 w-3" />
            {t.prompt.noPayloadSent}
          </span>
          <span className="text-zinc-700">•</span>
          <span>{t.prompt.signalsLabel}:</span>
          {signalChips.length > 0 ? (
            signalChips.map((chip) => (
              <span
                key={chip}
                className="rounded-md border border-zinc-700/80 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300"
              >
                {chip}
              </span>
            ))
          ) : (
            <span className="rounded-md border border-zinc-800 bg-zinc-900/60 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
              {signals.length} {t.input.chars}
            </span>
          )}
        </div>

        <span className="text-zinc-500">
          {aiConfigured ? t.prompt.modeHintAi : t.prompt.modeHintLocal}
        </span>
      </div>

      {localError && (
        <p className="mt-2 text-xs text-amber-400">{localError}</p>
      )}

      {lastPlan && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-1.5 text-xs">
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
              lastPlan.source === "ai"
                ? "bg-cyan-500/15 text-cyan-300"
                : "bg-emerald-500/15 text-emerald-300"
            }`}
          >
            {lastPlan.source === "ai" ? "AI" : "LOCAL"}
          </span>
          <span className="text-zinc-200">{lastPlan.summary}</span>
          {lastPlan.warnings.map((w, idx) => (
            <span key={idx} className="text-amber-400/90">
              · {w}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
