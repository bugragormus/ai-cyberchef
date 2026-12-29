"use client";

import { Cpu, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface HeaderProps {
  aiConfigured: boolean | null;
}

export function Header({ aiConfigured }: HeaderProps) {
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.18)]">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-semibold tracking-tight text-zinc-100 sm:text-base">
                {t.brand.name}
              </h1>
              <span className="hidden rounded-full border border-zinc-700/80 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
                v1.0
              </span>
            </div>
            <p className="hidden truncate text-[11px] text-zinc-400 md:block">
              {t.brand.tagline}
            </p>
          </div>
        </div>

        {/* Status & Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            title={t.brand.privacyTooltip}
            className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{t.brand.privacyBadge}</span>
          </div>

          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium lg:flex ${
              aiConfigured
                ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                : "border-zinc-700/80 bg-zinc-900 text-zinc-300"
            }`}
          >
            {aiConfigured ? (
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            ) : (
              <Cpu className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>{aiConfigured ? t.brand.aiReady : t.brand.localMode}</span>
          </div>

          {/* Instant EN | TR switch */}
          <div
            role="group"
            aria-label="Language switch"
            className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/90 p-0.5 text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2 py-1 transition-colors ${
                locale === "en"
                  ? "bg-zinc-100 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("tr")}
              className={`rounded-md px-2 py-1 transition-colors ${
                locale === "tr"
                  ? "bg-zinc-100 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              TR
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
