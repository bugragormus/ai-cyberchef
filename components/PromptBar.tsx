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
    <section className="border-b border-[#212329] bg-[#0c0d10]">
      <div className="mx-auto max-w-[1680px] px-5 py-4 sm:px-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#f05a3c]">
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
              className="h-11 w-full rounded-[6px] border border-[#2a2d35] bg-[#090a0c] pl-10 pr-4 text-[13.5px] text-[#f4f5f7] placeholder:text-[#585d68] transition-colors focus:border-[#5a5e6b] focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="submit"
              disabled={isPlanning}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#f4f5f7] px-4 text-[13px] font-semibold tracking-[-0.01em] text-[#090a0c] transition hover:bg-white disabled:opacity-50 sm:flex-none"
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
              className="flex h-11 items-center justify-center gap-1.5 rounded-[6px] border border-[#2a2d35] bg-transparent px-3 text-[12px] font-medium text-[#989ca6] transition hover:border-[#414552] hover:text-[#f4f5f7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.prompt.clearRecipe}</span>
            </button>
          </div>
        </form>

        {/* Quiet monospace telemetry strip */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-[#6d727e]">
            <span className="text-[#46c989]">{t.prompt.noPayloadSent}</span>
            <span className="text-[#2a2d35]">·</span>
            <span>
              {t.prompt.signalsLabel}:{" "}
              <span className="text-[#c5c9d2]">
                {signalChips.length > 0
                  ? signalChips.join(", ")
                  : `${signals.length} ${t.input.chars}`}
              </span>
            </span>
          </div>

          <span className="text-[#5f6470]">
            {aiConfigured ? t.prompt.modeHintAi : t.prompt.modeHintLocal}
          </span>
        </div>

        {localError && (
          <p className="mt-2 font-mono text-[11px] text-[#f05a3c]">{localError}</p>
        )}

        {lastPlan && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-l-2 border-[#f05a3c] pl-3 font-mono text-[11px]">
            <span className="uppercase tracking-[0.06em] text-[#f4f5f7]">
              {lastPlan.source === "ai" ? "AI" : "LOCAL"}
            </span>
            <span className="text-[#989ca6]">{lastPlan.summary}</span>
            {lastPlan.warnings.map((w, idx) => (
              <span key={idx} className="text-[#d99b52]">
                — {w}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
