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
    <div className="border-b border-[#e4e3de] bg-[#f8f8f6]">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center gap-x-5 gap-y-1 px-5 sm:px-6">
        <span className="py-2.5 font-mono text-[10px] uppercase tracking-[0.09em] text-[#8c8b85]">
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
                  ? "text-[#181818]"
                  : "text-[#646464] hover:text-[#181818]"
              }`}
            >
              <span className="whitespace-nowrap">{scenario.title[locale]}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b44730]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
