"use client";

import { useLocale } from "@/lib/i18n/context";

interface HeaderProps {
  aiConfigured: boolean | null;
}

export function Header({ aiConfigured }: HeaderProps) {
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-[#212329] bg-[#090a0c]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-4 px-5 sm:px-6">
        {/* Wordmark */}
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="shrink-0 text-[15px] font-semibold tracking-[-0.03em] text-[#f4f5f7]">
            {t.brand.name}
            <span className="text-[#f05a3c]">.</span>
          </h1>
          <span className="hidden text-[#32353e] sm:inline">|</span>
          <span
            title={t.brand.privacyTooltip}
            className="hidden items-center gap-1.5 font-mono text-[11px] tracking-[0.02em] text-[#989ca6] sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#46c989]" />
            {t.brand.privacyBadge}
          </span>
        </div>

        {/* Right metadata + language switch */}
        <div className="flex shrink-0 items-center gap-4">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.06em] text-[#6d727e] md:inline">
            {aiConfigured ? t.brand.aiReady : t.brand.localMode}
          </span>

          <span className="hidden h-3.5 w-px bg-[#212329] md:inline" />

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
                  ? "text-[#f4f5f7]"
                  : "text-[#5f6470] hover:text-[#989ca6]"
              }`}
            >
              EN
            </button>
            <span className="text-[#32353e]">/</span>
            <button
              type="button"
              onClick={() => setLocale("tr")}
              className={`px-1 py-0.5 transition-colors ${
                locale === "tr"
                  ? "text-[#f4f5f7]"
                  : "text-[#5f6470] hover:text-[#989ca6]"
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
