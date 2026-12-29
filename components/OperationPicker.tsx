"use client";

import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { OPERATION_LIST } from "@/lib/operations/registry";
import { useLocale } from "@/lib/i18n/context";
import type { OperationCategory, OperationId } from "@/lib/types";

interface OperationPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (opId: OperationId) => void;
}

const CATEGORY_DOT: Record<OperationCategory, string> = {
  encoding: "bg-cyan-400",
  compression: "bg-amber-400",
  parsing: "bg-emerald-400",
  time: "bg-sky-400",
  crypto: "bg-violet-400",
  privacy: "bg-rose-400",
};

const CATEGORIES: Array<OperationCategory | "all"> = [
  "all",
  "encoding",
  "compression",
  "parsing",
  "time",
  "crypto",
  "privacy",
];

export function OperationPicker({ open, onClose, onSelect }: OperationPickerProps) {
  const { t, locale } = useLocale();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<OperationCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPERATION_LIST.filter((op) => {
      if (activeCategory !== "all" && op.category !== activeCategory) return false;
      if (!q) return true;
      const meta = t.operations[op.id];
      return (
        op.id.toLowerCase().includes(q) ||
        op.category.toLowerCase().includes(q) ||
        meta.label.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory, t]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#111115] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
              <h3 className="text-sm font-semibold text-zinc-100">
                {t.recipe.pickerTitle}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-zinc-800 p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.recipe.pickerSearch}
                  className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500/70 focus:outline-none"
                />
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      activeCategory === cat
                        ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-200"
                        : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {cat === "all"
                      ? locale === "tr"
                        ? "Tümü"
                        : "All"
                      : t.categories[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-2">
              {filtered.map((op) => {
                const meta = t.operations[op.id];
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      onSelect(op.id);
                      setQuery("");
                      onClose();
                    }}
                    className="group flex flex-col items-start rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-3 text-left transition hover:border-cyan-500/50 hover:bg-zinc-900"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${CATEGORY_DOT[op.category]}`}
                        />
                        <span className="text-xs font-semibold text-zinc-100">
                          {meta.label}
                        </span>
                      </div>
                      <Plus className="h-3.5 w-3.5 text-zinc-500 transition group-hover:text-cyan-400" />
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                      {meta.description}
                    </p>
                    <span className="mt-2 font-mono text-[10px] text-zinc-500">
                      {t.categories[op.category]} · {op.id}
                    </span>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="col-span-full py-8 text-center text-xs text-zinc-500">
                  {t.recipe.noResults}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
