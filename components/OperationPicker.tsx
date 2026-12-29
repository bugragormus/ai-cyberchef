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
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181818]/35 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.14 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#cecdc7] bg-[#ffffff] shadow-xl"
          >
            <div className="flex h-12 items-center justify-between border-b border-[#e4e3de] px-4">
              <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#181818]">
                {t.recipe.pickerTitle}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#8c8b85] transition hover:text-[#181818]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#e4e3de] bg-[#f8f8f6] px-4 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8c8b85]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.recipe.pickerSearch}
                  className="h-9 w-full rounded-[6px] border border-[#cecdc7] bg-[#ffffff] pl-9 pr-3 text-[13px] text-[#181818] placeholder:text-[#8c8b85] focus:border-[#b44730] focus:outline-none"
                />
              </div>

              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px]">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`border-b pb-0.5 transition ${
                      activeCategory === cat
                        ? "border-[#b44730] text-[#181818]"
                        : "border-transparent text-[#646464] hover:text-[#181818]"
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

            <div className="divide-y divide-[#efeee9] overflow-y-auto">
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
                    className="group flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition hover:bg-[#f8f8f6]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[13px] font-medium text-[#181818]">
                          {meta.label}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#8c8b85]">
                          {t.categories[op.category]}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#646464]">
                        {meta.description}
                      </p>
                    </div>
                    <Plus className="mt-1 h-4 w-4 shrink-0 text-[#cecdc7] transition group-hover:text-[#b44730]" />
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="py-10 text-center font-mono text-xs text-[#8c8b85]">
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
