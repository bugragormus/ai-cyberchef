"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./Header";
import { PromptBar } from "./PromptBar";
import { ScenarioStrip } from "./ScenarioStrip";
import { InputPanel } from "./InputPanel";
import { RecipePanel } from "./RecipePanel";
import { OutputPanel } from "./OutputPanel";
import { DEMO_SCENARIOS } from "@/lib/scenarios";
import { detectFormats } from "@/lib/engine/detectFormats";
import { runPipeline } from "@/lib/engine/runPipeline";
import { getDefaultParams } from "@/lib/operations/registry";
import { buildLocalRecipe } from "@/lib/ai/localPlanner";
import { useLocale } from "@/lib/i18n/context";
import type {
  DemoScenario,
  OperationId,
  PipelineResult,
  PlannerSource,
  RecipePlanResponse,
  RecipeStep,
} from "@/lib/types";

function makeStepId(): string {
  return `step_${Math.random().toString(36).slice(2, 9)}`;
}

function hydrateScenarioSteps(scenario: DemoScenario, locale: "en" | "tr"): RecipeStep[] {
  return scenario.steps.map((s) => ({
    id: makeStepId(),
    opId: s.opId,
    enabled: true,
    params: { ...getDefaultParams(s.opId), ...(s.params ?? {}) },
    reason: s.reason[locale],
  }));
}

export function Workbench() {
  const { locale, t } = useLocale();
  const initialScenario = DEMO_SCENARIOS[0];

  const [input, setInput] = useState<string>(initialScenario.input);
  const [prompt, setPrompt] = useState<string>(initialScenario.prompt.en);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(
    initialScenario.id
  );
  const [steps, setSteps] = useState<RecipeStep[]>(() =>
    hydrateScenarioSteps(initialScenario, "en")
  );
  const [pipelineResult, setPipelineResult] = useState<PipelineResult | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [lastPlan, setLastPlan] = useState<{
    source: PlannerSource;
    summary: string;
    warnings: string[];
  } | null>(null);
  const [mobileTab, setMobileTab] = useState<"input" | "recipe" | "output">("recipe");
  const runIdRef = useRef(0);

  // Check whether server has GEMINI_API_KEY configured (read-only status check)
  useEffect(() => {
    let active = true;
    fetch("/api/recipe")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.aiConfigured === "boolean") {
          setAiConfigured(data.aiConfigured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signals = useMemo(() => detectFormats(input), [input]);

  // Execute the recipe pipeline 100% client-side whenever input or steps change
  useEffect(() => {
    const currentRun = ++runIdRef.current;
    runPipeline(input, steps).then((res) => {
      if (runIdRef.current === currentRun) {
        setPipelineResult(res);
      }
    });
  }, [input, steps]);

  const handleSelectScenario = useCallback(
    (scenario: DemoScenario) => {
      setActiveScenarioId(scenario.id);
      setInput(scenario.input);
      setPrompt(scenario.prompt[locale]);
      setSteps(hydrateScenarioSteps(scenario, locale));
      setLastPlan(null);
    },
    [locale]
  );

  const handleBuildRecipe = useCallback(async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) return;

    setIsPlanning(true);
    setActiveScenarioId(null);

    try {
      // STRICT PRIVACY: only prompt, locale, and anonymous format booleans are sent.
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          locale,
          signals,
        }),
      });

      let plan: RecipePlanResponse;
      if (res.ok) {
        plan = (await res.json()) as RecipePlanResponse;
      } else {
        plan = buildLocalRecipe(trimmedPrompt, signals, locale);
        plan.warnings.unshift(t.prompt.fallbackNotice);
      }

      setSteps(
        plan.steps.map((s) => ({
          id: makeStepId(),
          opId: s.opId,
          enabled: true,
          params: { ...getDefaultParams(s.opId), ...s.params },
          reason: s.reason,
        }))
      );
      setLastPlan({
        source: plan.source,
        summary: plan.summary,
        warnings: plan.warnings,
      });
      setMobileTab("recipe");
    } catch {
      const local = buildLocalRecipe(trimmedPrompt, signals, locale);
      local.warnings.unshift(t.prompt.fallbackNotice);
      setSteps(
        local.steps.map((s) => ({
          id: makeStepId(),
          opId: s.opId,
          enabled: true,
          params: { ...getDefaultParams(s.opId), ...s.params },
          reason: s.reason,
        }))
      );
      setLastPlan({
        source: local.source,
        summary: local.summary,
        warnings: local.warnings,
      });
    } finally {
      setIsPlanning(false);
    }
  }, [prompt, locale, signals, t.prompt.fallbackNotice]);

  const handleReset = useCallback(() => {
    setSteps([]);
    setLastPlan(null);
    setActiveScenarioId(null);
  }, []);

  const handleAddStep = useCallback((opId: OperationId) => {
    setSteps((prev) => [
      ...prev,
      {
        id: makeStepId(),
        opId,
        enabled: true,
        params: getDefaultParams(opId),
      },
    ]);
    setActiveScenarioId(null);
  }, []);

  const handleToggleStep = useCallback((stepId: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, enabled: !s.enabled } : s))
    );
  }, []);

  const handleMoveStep = useCallback((index: number, direction: -1 | 1) => {
    setSteps((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);

  const handleRemoveStep = useCallback((stepId: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }, []);

  const handleParamChange = useCallback(
    (stepId: string, key: string, value: string | number | boolean) => {
      setSteps((prev) =>
        prev.map((s) =>
          s.id === stepId ? { ...s, params: { ...s.params, [key]: value } } : s
        )
      );
    },
    []
  );

  const handleSendToInput = useCallback(() => {
    if (!pipelineResult?.finalOutput) return;
    setInput(pipelineResult.finalOutput);
    setSteps([]);
    setLastPlan(null);
    setMobileTab("input");
  }, [pipelineResult]);

  return (
    <div className="flex min-h-screen flex-col bg-[#090a0c]">
      <Header aiConfigured={aiConfigured} />

      <PromptBar
        prompt={prompt}
        onPromptChange={setPrompt}
        onSubmit={handleBuildRecipe}
        onReset={handleReset}
        isPlanning={isPlanning}
        signals={signals}
        aiConfigured={aiConfigured}
        lastPlan={lastPlan}
      />

      <ScenarioStrip
        scenarios={DEMO_SCENARIOS}
        activeScenarioId={activeScenarioId}
        onSelect={handleSelectScenario}
      />

      {/* Mobile tab switcher */}
      <div className="grid grid-cols-3 border-b border-[#212329] bg-[#0c0d10] lg:hidden">
        {(["input", "recipe", "output"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`relative py-2.5 font-mono text-[11px] uppercase tracking-[0.06em] transition ${
              mobileTab === tab
                ? "text-[#f4f5f7]"
                : "text-[#6d727e] hover:text-[#c5c9d2]"
            }`}
          >
            {t.tabs[tab]}
            {mobileTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#f05a3c]" />
            )}
          </button>
        ))}
      </div>

      {/* Full-bleed hairline 3-column workbench */}
      <main className="mx-auto grid w-full max-w-[1680px] flex-1 grid-cols-1 lg:grid-cols-12">
        <div
          className={`lg:col-span-4 lg:block lg:border-r lg:border-[#212329] ${
            mobileTab === "input" ? "block" : "hidden"
          }`}
        >
          <InputPanel value={input} onChange={setInput} signals={signals} />
        </div>

        <div
          className={`lg:col-span-4 lg:block lg:border-r lg:border-[#212329] ${
            mobileTab === "recipe" ? "block" : "hidden"
          }`}
        >
          <RecipePanel
            steps={steps}
            result={pipelineResult}
            onAddStep={handleAddStep}
            onToggleStep={handleToggleStep}
            onMoveStep={handleMoveStep}
            onRemoveStep={handleRemoveStep}
            onParamChange={handleParamChange}
          />
        </div>

        <div
          className={`lg:col-span-4 lg:block ${
            mobileTab === "output" ? "block" : "hidden"
          }`}
        >
          <OutputPanel
            value={pipelineResult?.finalOutput ?? ""}
            hasError={Boolean(pipelineResult?.hasError)}
            onSendToInput={handleSendToInput}
          />
        </div>
      </main>

      <footer className="border-t border-[#212329] bg-[#090a0c] px-5 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-1 font-mono text-[10.5px] text-[#5f6470] sm:flex-row">
          <span>{t.footer.credit}</span>
          <span>{t.footer.openSource}</span>
        </div>
      </footer>
    </div>
  );
}
