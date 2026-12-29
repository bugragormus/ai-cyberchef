"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileUp, X } from "lucide-react";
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

  const detected: string[] = [];
  if (signals.hasJwt) detected.push(t.signals.jwt);
  if (signals.hasGzipInBase64) detected.push(t.signals.gzip);
  if (signals.hasBase64) detected.push(t.signals.base64);
  if (signals.hasBase64Url) detected.push(t.signals.base64url);
  if (signals.hasUrlEncoding) detected.push(t.signals.url);
  if (signals.hasHex) detected.push(t.signals.hex);
  if (signals.hasJson) detected.push(t.signals.json);
  if (signals.hasUnixTimestamp) detected.push(t.signals.unix);
  if (signals.hasSecrets) detected.push(t.signals.secrets);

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
      className={`flex h-full min-h-[420px] flex-col transition-colors ${
        isDragging ? "bg-[#f2f1ed]" : "bg-[#ffffff]"
      }`}
    >
      {/* Panel header */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[#e4e3de] px-5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#181818]">
            {t.input.title}
          </h2>
          <span className="font-mono text-[11px] text-[#8c8b85]">
            {byteLength} B
          </span>
        </div>

        <div className="flex items-center gap-3">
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
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#646464] transition hover:text-[#181818]"
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>{t.input.uploadFile}</span>
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            disabled={!value}
            title={t.input.clear}
            className="text-[#8c8b85] transition hover:text-[#181818] disabled:opacity-30"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="relative flex-1">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.input.placeholder}
          spellCheck={false}
          className="h-full min-h-[300px] w-full resize-none bg-transparent p-5 font-mono text-[12.5px] leading-[1.7] text-[#181818] placeholder:text-[#8c8b85] focus:outline-none"
        />
        {isDragging && (
          <div className="pointer-events-none absolute inset-4 flex items-center justify-center rounded-[6px] border border-dashed border-[#b44730] bg-[#f8f8f6]/95 font-mono text-xs text-[#181818]">
            {t.input.dropHint}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex h-9 items-center justify-between gap-2 border-t border-[#e4e3de] bg-[#f8f8f6] px-5 font-mono text-[10.5px] text-[#8c8b85]">
        <div className="flex min-w-0 items-center gap-1.5 truncate">
          <span>{t.input.detected}:</span>
          <span className="truncate text-[#181818]">
            {detected.length > 0 ? detected.join(" · ") : t.input.noneDetected}
          </span>
        </div>
        <span className="shrink-0">
          {value.length} {t.input.chars}
        </span>
      </div>
    </section>
  );
}
