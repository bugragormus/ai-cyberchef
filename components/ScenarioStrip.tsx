"use client";

import { Play } from "lucide-react";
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
    <div className="flex flex-wrap items-center gap-2 pb-1">
      <span className="shrink-0 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {t.scenarios.label}:
      </span>
      {scenarios.map((scenario) => {
        const isActive = activeScenarioId === scenario.id;
        return (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelect(scenario)}
            title={scenario.description[locale]}
            className={`group flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              isActive
                ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.18)]"
                : "border-zinc-800 bg-zinc-900/75 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
            }`}
          >
            <Play
              className={`h-2.5 w-2.5 ${
                isActive ? "text-cyan-400" : "text-zinc-500 group-hover:text-cyan-400"
              }`}
            />
            <span className="font-mono text-[10px] text-zinc-500 group-hover:text-zinc-400">
              {scenario.badge}
            </span>
            <span>{scenario.title[locale]}</span>
          </button>
        );
      })}
    </div>
  );
}
