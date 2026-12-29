"use client";

import { useLocale } from "@/lib/i18n/context";
import type { DemoScenario } from "@/lib/types";

interface ScenarioStripProps {
  scenarios: DemoScenario[];
  activeScenarioId: string | null;
  onSelect: (scenario: DemoScenario) => void;
}

export function ScenarioStrip({
  scenarios,
  activeScenarioId,
  onSelect,
}: ScenarioStripProps) {
  const { locale, t } = useLocale();

  return (
    <div className="border-b border-[#212329] bg-[#090a0c]">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center gap-x-5 gap-y-1 px-5 sm:px-6">
        <span className="py-2.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#5f6470]">
          {t.scenarios.label}
        </span>

        {scenarios.map((scenario) => {
          const isActive = activeScenarioId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onSelect(scenario)}
              title={scenario.description[locale]}
              className={`relative py-2.5 text-[12px] font-medium transition-colors ${
                isActive
                  ? "text-[#f4f5f7]"
                  : "text-[#7c818d] hover:text-[#d5d8e0]"
              }`}
            >
              <span className="whitespace-nowrap">{scenario.title[locale]}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#f05a3c]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
