"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./Header";
import { PromptBar } from "./PromptBar";
import { ScenarioStrip } from "./ScenarioStrip";
import { InputPanel } from "./InputPanel";
import { RecipePanel } from "./RecipePanel";
import { OutputPanel } from "./OutputPanel";
import { ByokModal } from "./ByokModal";
import { CommandPalette } from "./CommandPalette";
import { DEMO_SCENARIOS } from "@/lib/scenarios";
import { detectFormats } from "@/lib/engine/detectFormats";
import { runPipeline } from "@/lib/engine/runPipeline";
import { getDefaultParams, OPERATIONS } from "@/lib/operations/registry";
import { buildLocalRecipe } from "@/lib/ai/localPlanner";
import { decodeRecipeHash } from "@/lib/exportCyberChef";
import { useLocale } from "@/lib/i18n/context";
import type {
  DemoScenario,
  OperationId,
  PipelineResult,
  PlannerSource,
  RecipePlanResponse,
  RecipeStep,
} from "@/lib/types";

const BYOK_STORAGE_KEY = "ai-cyberchef-byok-key";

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
  const { locale, toggleLocale, t } = useLocale();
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
  const [byokKey, setByokKey] = useState<string>("");
  const [byokOpen, setByokOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [lastPlan, setLastPlan] = useState<{
    source: PlannerSource;
    summary: string;
    warnings: string[];
  } | null>(null);
  const [mobileTab, setMobileTab] = useState<"input" | "recipe" | "output">("recipe");
  const runIdRef = useRef(0);

  // Hydrate optional BYOK key & shared #recipe=... URL hash (client-side only)
  useEffect(() => {
    try {
      const savedKey = window.localStorage.getItem(BYOK_STORAGE_KEY);
      if (savedKey) setByokKey(savedKey);
    } catch {
      // ignore storage errors
    }

    const hash = window.location.hash;
    if (hash.startsWith("#recipe=")) {
      const decoded = decodeRecipeHash(hash.slice("#recipe=".length));
      if (decoded && decoded.length > 0) {
        const valid = decoded.filter((s) => Boolean(OPERATIONS[s.opId]));
        if (valid.length > 0) {
          setSteps(
            valid.map((s) => ({
              id: makeStepId(),
              opId: s.opId,
              enabled: s.enabled,
              params: { ...getDefaultParams(s.opId), ...s.params },
            }))
          );
          setActiveScenarioId(null);
        }
      }
    }
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  const handleSaveByokKey = useCallback((nextKey: string) => {
    setByokKey(nextKey);
    try {
      if (nextKey) {
        window.localStorage.setItem(BYOK_STORAGE_KEY, nextKey);
      } else {
        window.localStorage.removeItem(BYOK_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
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
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    },
    [locale]
  );

  const handleBuildRecipe = useCallback(async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) return;

    setIsPlanning(true);
    setActiveScenarioId(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (byokKey) {
        headers["x-gemini-key"] = byokKey;
      }

      // STRICT PRIVACY: only prompt, locale, and anonymous format booleans are sent.
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers,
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
  }, [prompt, locale, signals, byokKey, t.prompt.fallbackNotice]);

  const handleReset = useCallback(() => {
    setSteps([]);
    setLastPlan(null);
    setActiveScenarioId(null);
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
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

  const handleReorderSteps = useCallback((fromIndex: number, toIndex: number) => {
    setSteps((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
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
    <div className="flex min-h-screen flex-col bg-[#f8f8f6]">
      <Header
        aiConfigured={aiConfigured}
        hasByokKey={Boolean(byokKey)}
        onOpenByok={() => setByokOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <PromptBar
        prompt={prompt}
        onPromptChange={setPrompt}
        onSubmit={handleBuildRecipe}
        onReset={handleReset}
        isPlanning={isPlanning}
        signals={signals}
        aiConfigured={aiConfigured || Boolean(byokKey)}
        lastPlan={lastPlan}
      />

      <ScenarioStrip
        scenarios={DEMO_SCENARIOS}
        activeScenarioId={activeScenarioId}
        onSelect={handleSelectScenario}
      />

      {/* Mobile tab switcher */}
      <div className="grid grid-cols-3 border-b border-[#e4e3de] bg-[#f2f1ed] lg:hidden">
        {(["input", "recipe", "output"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`relative py-2.5 font-mono text-[11px] uppercase tracking-[0.06em] transition ${
              mobileTab === tab
                ? "text-[#181818]"
                : "text-[#646464] hover:text-[#181818]"
            }`}
          >
            {t.tabs[tab]}
            {mobileTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b44730]" />
            )}
          </button>
        ))}
      </div>

      {/* Full-bleed hairline 3-column workbench */}
      <main className="mx-auto grid w-full max-w-[1680px] flex-1 grid-cols-1 lg:grid-cols-12">
        <div
          className={`lg:col-span-4 lg:block lg:border-r lg:border-[#e4e3de] ${
            mobileTab === "input" ? "block" : "hidden"
          }`}
        >
          <InputPanel value={input} onChange={setInput} signals={signals} />
        </div>

        <div
          className={`lg:col-span-4 lg:block lg:border-r lg:border-[#e4e3de] ${
            mobileTab === "recipe" ? "block" : "hidden"
          }`}
        >
          <RecipePanel
            rawInput={input}
            steps={steps}
            result={pipelineResult}
            onAddStep={handleAddStep}
            onToggleStep={handleToggleStep}
            onMoveStep={handleMoveStep}
            onReorderSteps={handleReorderSteps}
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

      <footer className="border-t border-[#e4e3de] bg-[#f8f8f6] px-5 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-1 font-mono text-[10.5px] text-[#8c8b85] sm:flex-row">
          <span>{t.footer.credit}</span>
          <span>{t.footer.openSource}</span>
        </div>
      </footer>

      <ByokModal
        open={byokOpen}
        onClose={() => setByokOpen(false)}
        apiKey={byokKey}
        onSaveKey={handleSaveByokKey}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectScenario={handleSelectScenario}
        onAddOperation={handleAddStep}
        onToggleLocale={toggleLocale}
        onCopyOutput={() => {
          if (pipelineResult?.finalOutput) {
            navigator.clipboard?.writeText(pipelineResult.finalOutput).catch(() => {});
          }
        }}
        onResetRecipe={handleReset}
      />
    </div>
  );
}
