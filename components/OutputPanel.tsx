"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface OutputPanelProps {
  value: string;
  hasError: boolean;
  onSendToInput: () => void;
}

const encoder = new TextEncoder();

/**
 * Pure React JSON syntax highlighter (safe, zero dangerouslySetInnerHTML).
 */
function renderHighlightedJson(text: string): ReactNode[] {
  const tokenRe =
    /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={key++} className="text-zinc-400">
          {text.slice(lastIndex, match.index)}
        </span>
      );
    }
    const token = match[0];
    let cls = "text-amber-300"; // numbers
    if (token.startsWith('"')) {
      cls = match[2] ? "text-cyan-300" : "text-emerald-300";
    } else if (token === "true" || token === "false") {
      cls = "text-violet-300";
    } else if (token === "null") {
      cls = "text-rose-300";
    }
    parts.push(
      <span key={key++} className={cls}>
        {token}
      </span>
    );
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(
      <span key={key++} className="text-zinc-400">
        {text.slice(lastIndex)}
      </span>
    );
  }
  return parts;
}

export function OutputPanel({ value, hasError, onSendToInput }: OutputPanelProps) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"pretty" | "raw">("pretty");

  const byteLength = encoder.encode(value).length;

  const isJson = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return false;
    try {
      JSON.parse(trimmed);
      return true;
    } catch {
      return false;
    }
  }, [value]);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    if (!value) return;
    const ext = isJson ? "json" : "txt";
    const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-cyberchef-output.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="flex h-full min-h-[380px] flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#111115]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            {t.output.title}
          </h2>
          <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {byteLength} {t.output.bytes}
          </span>
          {isJson && (
            <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5 text-[10px] font-medium">
              <button
                type="button"
                onClick={() => setViewMode("pretty")}
                className={`rounded px-1.5 py-0.5 transition ${
                  viewMode === "pretty"
                    ? "bg-zinc-700 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t.output.prettyView}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("raw")}
                className={`rounded px-1.5 py-0.5 transition ${
                  viewMode === "raw"
                    ? "bg-zinc-700 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t.output.rawView}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSendToInput}
            disabled={!value}
            title={t.output.sendToInput}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100 disabled:opacity-40"
          >
            <ArrowLeft className="h-3 w-3" />
            <span className="hidden xl:inline">{t.output.sendToInput}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!value}
            title={t.output.download}
            className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                <span>{t.output.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>{t.output.copy}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {hasError && (
        <div className="flex items-center gap-2 border-b border-rose-500/30 bg-rose-950/30 px-4 py-2 text-xs text-rose-200">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
          <span>{t.output.errorBanner}</span>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-auto bg-[#0b0b0f] p-4">
        {value ? (
          <pre className="font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-zinc-100">
            {isJson && viewMode === "pretty"
              ? renderHighlightedJson(value)
              : value}
          </pre>
        ) : (
          <div className="flex h-full min-h-[240px] items-center justify-center text-xs text-zinc-600">
            {t.output.empty}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 bg-zinc-950/50 px-4 py-2.5 text-[11px] text-zinc-500">
        <span>{isJson ? "JSON" : "TEXT"}</span>
        <span className="font-mono text-[10px]">
          {value.length} {t.output.chars}
        </span>
      </div>
    </section>
  );
}
