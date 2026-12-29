"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Languages, Play, Plus, RotateCcw, Search, X } from "lucide-react";
import { OPERATION_LIST } from "@/lib/operations/registry";
import { DEMO_SCENARIOS } from "@/lib/scenarios";
import { useLocale } from "@/lib/i18n/context";
import type { DemoScenario, OperationId } from "@/lib/types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectScenario: (scenario: DemoScenario) => void;
  onAddOperation: (opId: OperationId) => void;
  onToggleLocale: () => void;
  onCopyOutput: () => void;
  onResetRecipe: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectScenario,
  onAddOperation,
  onToggleLocale,
  onCopyOutput,
  onResetRecipe,
}: CommandPaletteProps) {
  const { t, locale } = useLocale();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const q = query.trim().toLowerCase();

  const actions = useMemo(
    () =>
      [
        {
          id: "toggle-locale",
          label: t.palette.toggleLocale,
          icon: Languages,
          run: onToggleLocale,
        },
        {
          id: "copy-output",
          label: t.palette.copyOutput,
          icon: Copy,
          run: onCopyOutput,
        },
        {
          id: "reset-recipe",
          label: t.palette.resetRecipe,
          icon: RotateCcw,
          run: onResetRecipe,
        },
      ].filter((a) => !q || a.label.toLowerCase().includes(q)),
    [t, q, onToggleLocale, onCopyOutput, onResetRecipe]
  );

  const scenarios = useMemo(
    () =>
      DEMO_SCENARIOS.filter(
        (s) =>
          !q ||
          s.title[locale].toLowerCase().includes(q) ||
          s.badge.toLowerCase().includes(q)
      ),
    [q, locale]
  );

  const operations = useMemo(
    () =>
      OPERATION_LIST.filter((op) => {
        if (!q) return true;
        const meta = t.operations[op.id];
        return (
          op.id.toLowerCase().includes(q) ||
          meta.label.toLowerCase().includes(q) ||
          meta.description.toLowerCase().includes(q)
        );
      }),
    [q, t]
  );

  const isEmpty = actions.length === 0 && scenarios.length === 0 && operations.length === 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#181818]/35 px-4 pt-[12vh] backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[68vh] w-full max-w-lg flex-col overflow-hidden rounded-[8px] border border-[#cecdc7] bg-[#ffffff] shadow-2xl"
          >
            <div className="flex h-12 items-center gap-2.5 border-b border-[#e4e3de] px-4">
              <Search className="h-4 w-4 shrink-0 text-[#8c8b85]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.palette.placeholder}
                className="flex-1 bg-transparent text-[13.5px] text-[#181818] placeholder:text-[#8c8b85] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#8c8b85] transition hover:text-[#181818]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto py-2">
              {actions.length > 0 && (
                <div className="pb-2">
                  <div className="px-4 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8c8b85]">
                    {t.palette.groupActions}
                  </div>
                  {actions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => {
                          action.run();
                          onClose();
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] text-[#181818] transition hover:bg-[#f8f8f6]"
                      >
                        <Icon className="h-3.5 w-3.5 text-[#646464]" />
                        <span>{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {scenarios.length > 0 && (
                <div className="border-t border-[#efeee9] py-2">
                  <div className="px-4 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8c8b85]">
                    {t.palette.groupScenarios}
                  </div>
                  {scenarios.map((scenario) => (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => {
                        onSelectScenario(scenario);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-[13px] text-[#181818] transition hover:bg-[#f8f8f6]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Play className="h-3 w-3 text-[#b44730]" />
                        <span>{scenario.title[locale]}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#8c8b85]">
                        {scenario.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {operations.length > 0 && (
                <div className="border-t border-[#efeee9] py-2">
                  <div className="px-4 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8c8b85]">
                    {t.palette.groupOperations}
                  </div>
                  {operations.map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => {
                        onAddOperation(op.id);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-[13px] text-[#181818] transition hover:bg-[#f8f8f6]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Plus className="h-3.5 w-3.5 text-[#646464]" />
                        <span>{t.operations[op.id].label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#8c8b85]">
                        {t.categories[op.category]}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {isEmpty && (
                <div className="py-8 text-center font-mono text-xs text-[#8c8b85]">
                  {t.palette.empty}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
