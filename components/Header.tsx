"use client";

import { KeyRound } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface HeaderProps {
  aiConfigured: boolean | null;
  hasByokKey: boolean;
  onOpenByok: () => void;
  onOpenPalette: () => void;
}

export function Header({
  aiConfigured,
  hasByokKey,
  onOpenByok,
  onOpenPalette,
}: HeaderProps) {
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-[#e4e3de] bg-[#f8f8f6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-4 px-5 sm:px-6">
        {/* Wordmark */}
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="shrink-0 text-[15px] font-semibold tracking-[-0.03em] text-[#181818]">
            {t.brand.name}
            <span className="text-[#b44730]">.</span>
          </h1>
          <span className="hidden text-[#cecdc7] sm:inline">|</span>
          <span
            title={t.brand.privacyTooltip}
            className="hidden items-center gap-1.5 font-mono text-[11px] tracking-[0.02em] text-[#646464] sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#1b7f52]" />
            {t.brand.privacyBadge}
          </span>
        </div>

        {/* Right metadata + palette + BYOK + language switch */}
        <div className="flex shrink-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden items-center gap-1 rounded-[5px] border border-[#e4e3de] bg-[#ffffff] px-2 py-1 font-mono text-[10.5px] text-[#646464] transition hover:border-[#cecdc7] hover:text-[#181818] sm:inline-flex"
          >
            {t.palette.hint}
          </button>

          <button
            type="button"
            onClick={onOpenByok}
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] transition ${
              hasByokKey
                ? "font-medium text-[#1b7f52] hover:text-[#181818]"
                : "text-[#646464] hover:text-[#181818]"
            }`}
          >
            <KeyRound className="h-3 w-3" />
            <span>{hasByokKey ? t.byok.activeBadge : t.byok.button}</span>
          </button>

          <span className="hidden h-3.5 w-px bg-[#e4e3de] md:inline" />

          <span className="hidden font-mono text-[11px] uppercase tracking-[0.06em] text-[#646464] md:inline">
            {hasByokKey || aiConfigured ? t.brand.aiReady : t.brand.localMode}
          </span>

          <span className="hidden h-3.5 w-px bg-[#e4e3de] md:inline" />

          <div
            role="group"
            aria-label="Language switch"
            className="flex items-center gap-1 font-mono text-[11px] font-medium tracking-[0.04em]"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-1 py-0.5 transition-colors ${
                locale === "en"
                  ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                  : "text-[#8c8b85] hover:text-[#181818]"
              }`}
            >
              EN
            </button>
            <span className="text-[#cecdc7]">/</span>
            <button
              type="button"
              onClick={() => setLocale("tr")}
              className={`px-1 py-0.5 transition-colors ${
                locale === "tr"
                  ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                  : "text-[#8c8b85] hover:text-[#181818]"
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
