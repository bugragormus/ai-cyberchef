"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Trash2, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface ByokModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveKey: (key: string) => void;
}

export function ByokModal({ open, onClose, apiKey, onSaveKey }: ByokModalProps) {
  const { t } = useLocale();
  const [draft, setDraft] = useState(apiKey);

  useEffect(() => {
    setDraft(apiKey);
  }, [apiKey, open]);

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
            className="w-full max-w-md overflow-hidden rounded-[8px] border border-[#cecdc7] bg-[#ffffff] shadow-xl"
          >
            <div className="flex h-12 items-center justify-between border-b border-[#e4e3de] px-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 text-[#b44730]" />
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#181818]">
                  {t.byok.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#8c8b85] transition hover:text-[#181818]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-[12.5px] leading-relaxed text-[#646464]">
                {t.byok.description}
              </p>

              <input
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.byok.placeholder}
                autoComplete="off"
                className="h-10 w-full rounded-[6px] border border-[#cecdc7] bg-[#f8f8f6] px-3 font-mono text-[12.5px] text-[#181818] placeholder:text-[#8c8b85] focus:border-[#b44730] focus:outline-none"
              />

              <p className="border-l-2 border-[#1b7f52] pl-3 text-[11.5px] leading-relaxed text-[#646464]">
                {t.byok.privacyNote}
              </p>

              <div className="flex items-center justify-between gap-2 pt-1">
                {apiKey ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveKey("");
                      setDraft("");
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#b44730] transition hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.byok.clear}</span>
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => {
                    onSaveKey(draft.trim());
                    onClose();
                  }}
                  className="h-9 rounded-[6px] border border-[#181818] bg-[#181818] px-4 text-[12.5px] font-medium text-[#ffffff] transition hover:bg-[#2c2c2c]"
                >
                  {t.byok.save}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
