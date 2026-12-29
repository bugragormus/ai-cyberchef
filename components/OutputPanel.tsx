"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface OutputPanelProps {
  value: string;
  hasError: boolean;
  onSendToInput: () => void;
}

const encoder = new TextEncoder();

/**
 * Editorial JSON syntax highlighter for warm alabaster paper.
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
        <span key={key++} className="text-[#646464]">
          {text.slice(lastIndex, match.index)}
        </span>
      );
    }
    const token = match[0];
    let cls = "text-[#9e471a]"; // numbers
    if (token.startsWith('"')) {
      cls = match[2] ? "text-[#181818] font-medium" : "text-[#1b6e4a]";
    } else if (token === "true" || token === "false") {
      cls = "text-[#b44730]";
    } else if (token === "null") {
      cls = "text-[#8c8b85]";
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
      <span key={key++} className="text-[#646464]">
        {text.slice(lastIndex)}
      </span>
    );
  }
  return parts;
}

function formatRelativeDuration(diffMs: number, locale: "en" | "tr"): string {
  const abs = Math.abs(diffMs);
  const totalSec = Math.floor(abs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const core =
    days > 0
      ? `${days}d ${hours}h`
      : hours > 0
      ? `${hours}h ${mins}m`
      : `${mins}m ${String(secs).padStart(2, "0")}s`;

  if (locale === "tr") {
    return diffMs < 0 ? `${core} önce` : `${core} kaldı`;
  }
  return diffMs < 0 ? `${core} ago` : `${core} left`;
}

export function OutputPanel({ value, hasError, onSendToInput }: OutputPanelProps) {
  const { locale, t } = useLocale();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"pretty" | "raw">("pretty");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const byteLength = encoder.encode(value).length;

  const { isJson, jwtExpMs } = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
      return { isJson: false, jwtExpMs: null as number | null };
    }
    try {
      const parsed = JSON.parse(trimmed);
      let exp: number | null = null;
      if (
        parsed &&
        typeof parsed === "object" &&
        "payload" in parsed &&
        parsed.payload &&
        typeof parsed.payload === "object" &&
        typeof parsed.payload._exp_iso === "string"
      ) {
        const ms = Date.parse(parsed.payload._exp_iso);
        if (!Number.isNaN(ms)) exp = ms;
      }
      return { isJson: true, jwtExpMs: exp };
    } catch {
      return { isJson: false, jwtExpMs: null as number | null };
    }
  }, [value]);

  useEffect(() => {
    if (jwtExpMs === null) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [jwtExpMs]);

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
    <section className="flex h-full min-h-[420px] flex-col bg-[#ffffff]">
      {/* Panel header */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[#e4e3de] px-5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#181818]">
            {t.output.title}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[#8c8b85]">
            {byteLength} B
          </span>
          {jwtExpMs !== null && (() => {
            const diff = jwtExpMs - nowMs;
            const expired = diff < 0;
            return (
              <span
                className={`font-mono text-[10.5px] font-medium tabular-nums ${
                  expired ? "text-[#b44730]" : "text-[#1b7f52]"
                }`}
              >
                {expired ? t.output.jwtExpired : t.output.jwtValid} ·{" "}
                {formatRelativeDuration(diff, locale)}
              </span>
            );
          })()}
          {isJson && (
            <div className="flex items-center gap-1 pl-1 font-mono text-[10.5px]">
              <button
                type="button"
                onClick={() => setViewMode("pretty")}
                className={`transition ${
                  viewMode === "pretty"
                    ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                    : "text-[#8c8b85] hover:text-[#181818]"
                }`}
              >
                {t.output.prettyView}
              </button>
              <span className="text-[#cecdc7]">/</span>
              <button
                type="button"
                onClick={() => setViewMode("raw")}
                className={`transition ${
                  viewMode === "raw"
                    ? "text-[#181818] underline decoration-[#b44730] underline-offset-4"
                    : "text-[#8c8b85] hover:text-[#181818]"
                }`}
              >
                {t.output.rawView}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSendToInput}
            disabled={!value}
            title={t.output.sendToInput}
            className="text-[#646464] transition hover:text-[#181818] disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!value}
            title={t.output.download}
            className="text-[#646464] transition hover:text-[#181818] disabled:opacity-30"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#181818] transition hover:text-[#1b7f52] disabled:opacity-30"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1b7f52]" />
                <span className="text-[#1b7f52]">{t.output.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{t.output.copy}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {hasError && (
        <div className="border-b border-[#b44730]/20 bg-[#b44730]/[0.06] px-5 py-2 font-mono text-[11px] text-[#8c2e1c]">
          {t.output.errorBanner}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-auto p-5">
        {value ? (
          <pre className="font-mono text-[12.5px] leading-[1.7] whitespace-pre-wrap break-words text-[#181818]">
            {isJson && viewMode === "pretty"
              ? renderHighlightedJson(value)
              : value}
          </pre>
        ) : (
          <div className="flex h-full min-h-[300px] items-center justify-center font-mono text-xs text-[#8c8b85]">
            {t.output.empty}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex h-9 items-center justify-between border-t border-[#e4e3de] bg-[#f8f8f6] px-5 font-mono text-[10.5px] text-[#8c8b85]">
        <span>{isJson ? "JSON" : "TEXT"}</span>
        <span className="tabular-nums">
          {value.length} {t.output.chars}
        </span>
      </div>
    </section>
  );
}
