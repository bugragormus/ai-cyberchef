"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, RotateCcw } from "lucide-react";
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
    <section className="border-b border-[#e4e3de] bg-[#f2f1ed]">
      <div className="mx-auto max-w-[1680px] px-5 py-4 sm:px-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-[#b44730]">
              &gt;_
            </span>
            <input
              type="text"
              value={prompt}
              onChange={(e) => {
                onPromptChange(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={t.prompt.placeholder}
              className="h-11 w-full rounded-[6px] border border-[#cecdc7] bg-[#ffffff] pl-10 pr-4 text-[13.5px] text-[#181818] placeholder:text-[#8c8b85] transition-colors focus:border-[#b44730] focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="submit"
              disabled={isPlanning}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[6px] border border-[#181818] bg-[#181818] px-4 text-[13px] font-medium tracking-[-0.01em] text-[#ffffff] transition hover:bg-[#2c2c2c] disabled:opacity-50 sm:flex-none"
            >
              {isPlanning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.prompt.building}</span>
                </>
              ) : (
                <>
                  <span>{t.prompt.buildButton}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              title={t.prompt.clearRecipe}
              className="flex h-11 items-center justify-center gap-1.5 rounded-[6px] border border-[#cecdc7] bg-[#ffffff] px-3 text-[12px] font-medium text-[#181818] transition hover:border-[#8c8b85] hover:bg-[#f8f8f6]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.prompt.clearRecipe}</span>
            </button>
          </div>
        </form>

        {/* Quiet monospace telemetry strip */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-[#646464]">
            <span className="font-medium text-[#1b7f52]">{t.prompt.noPayloadSent}</span>
            <span className="text-[#cecdc7]">·</span>
            <span>
              {t.prompt.signalsLabel}:{" "}
              <span className="text-[#181818]">
                {signalChips.length > 0
                  ? signalChips.join(", ")
                  : `${signals.length} ${t.input.chars}`}
              </span>
            </span>
          </div>

          <span className="text-[#8c8b85]">
            {aiConfigured ? t.prompt.modeHintAi : t.prompt.modeHintLocal}
          </span>
        </div>

        {localError && (
          <p className="mt-2 font-mono text-[11px] text-[#b44730]">{localError}</p>
        )}

        {lastPlan && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-l-2 border-[#b44730] pl-3 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-[#181818]">
              {lastPlan.source === "ai" ? "AI" : "LOCAL"}
            </span>
            <span className="text-[#646464]">{lastPlan.summary}</span>
            {lastPlan.warnings.map((w, idx) => (
              <span key={idx} className="text-[#9e471a]">
                — {w}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
