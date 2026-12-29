"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileUp, Trash2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import type { FormatSignals } from "@/lib/types";

interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  signals: FormatSignals;
}

const encoder = new TextEncoder();

export function InputPanel({ value, onChange, signals }: InputPanelProps) {
  const { t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const byteLength = encoder.encode(value).length;

  const detectedBadges: Array<{ label: string; color: string }> = [];
  if (signals.hasJwt)
    detectedBadges.push({ label: t.signals.jwt, color: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300" });
  if (signals.hasGzipInBase64)
    detectedBadges.push({ label: t.signals.gzip, color: "border-amber-500/40 bg-amber-500/10 text-amber-300" });
  if (signals.hasBase64)
    detectedBadges.push({ label: t.signals.base64, color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" });
  if (signals.hasBase64Url)
    detectedBadges.push({ label: t.signals.base64url, color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" });
  if (signals.hasUrlEncoding)
    detectedBadges.push({ label: t.signals.url, color: "border-sky-500/40 bg-sky-500/10 text-sky-300" });
  if (signals.hasHex)
    detectedBadges.push({ label: t.signals.hex, color: "border-violet-500/40 bg-violet-500/10 text-violet-300" });
  if (signals.hasJson)
    detectedBadges.push({ label: t.signals.json, color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" });
  if (signals.hasUnixTimestamp)
    detectedBadges.push({ label: t.signals.unix, color: "border-amber-500/40 bg-amber-500/10 text-amber-300" });
  if (signals.hasSecrets)
    detectedBadges.push({ label: t.signals.secrets, color: "border-rose-500/40 bg-rose-500/10 text-rose-300" });

  const readFileLocally = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFileLocally(file);
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex h-full min-h-[380px] flex-col overflow-hidden rounded-2xl border transition-colors ${
        isDragging
          ? "border-cyan-500/80 bg-cyan-500/5"
          : "border-zinc-800/90 bg-[#111115]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            {t.input.title}
          </h2>
          <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {byteLength} {t.input.bytes}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.log,.json,.csv,.env,.xml"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) readFileLocally(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            <FileUp className="h-3 w-3" />
            <span>{t.input.uploadFile}</span>
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            disabled={!value}
            title={t.input.clear}
            className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Textarea */}
      <div className="relative flex-1">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.input.placeholder}
          spellCheck={false}
          className="h-full min-h-[260px] w-full resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
        />
        {isDragging && (
          <div className="pointer-events-none absolute inset-3 flex items-center justify-center rounded-xl border-2 border-dashed border-cyan-500/70 bg-zinc-950/85 text-sm font-medium text-cyan-300">
            {t.input.dropHint}
          </div>
        )}
      </div>

      {/* Footer with auto-detected formats */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 bg-zinc-950/50 px-4 py-2.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-zinc-500">{t.input.detected}:</span>
          {detectedBadges.length > 0 ? (
            detectedBadges.map((badge) => (
              <span
                key={badge.label}
                className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium ${badge.color}`}
              >
                {badge.label}
              </span>
            ))
          ) : (
            <span className="text-zinc-600">{t.input.noneDetected}</span>
          )}
        </div>
        <span className="font-mono text-[10px] text-zinc-500">
          {value.length} {t.input.chars}
        </span>
      </div>
    </section>
  );
}
