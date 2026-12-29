"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

interface OutputPanelProps {
  value: string;
  hasError: boolean;
  onSendToInput: () => void;
}

const encoder = new TextEncoder();

/**
 * Editorial JSON syntax highlighter — calm studio palette, zero neon.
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
        <span key={key++} className="text-[#7c818d]">
          {text.slice(lastIndex, match.index)}
        </span>
      );
    }
    const token = match[0];
    let cls = "text-[#e5b583]"; // numbers
    if (token.startsWith('"')) {
      cls = match[2] ? "text-[#d4d7de]" : "text-[#8fd1b0]";
    } else if (token === "true" || token === "false") {
      cls = "text-[#f08b72]";
    } else if (token === "null") {
      cls = "text-[#6d727e]";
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
      <span key={key++} className="text-[#7c818d]">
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
    <section className="flex h-full min-h-[420px] flex-col bg-[#090a0c]">
      {/* Panel header */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[#212329] px-5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#c5c9d2]">
            {t.output.title}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[#5f6470]">
            {byteLength} B
          </span>
          {isJson && (
            <div className="flex items-center gap-1 pl-1 font-mono text-[10.5px]">
              <button
                type="button"
                onClick={() => setViewMode("pretty")}
                className={`transition ${
                  viewMode === "pretty"
                    ? "text-[#f4f5f7]"
                    : "text-[#5f6470] hover:text-[#989ca6]"
                }`}
              >
                {t.output.prettyView}
              </button>
              <span className="text-[#32353e]">/</span>
              <button
                type="button"
                onClick={() => setViewMode("raw")}
                className={`transition ${
                  viewMode === "raw"
                    ? "text-[#f4f5f7]"
                    : "text-[#5f6470] hover:text-[#989ca6]"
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
            className="text-[#7c818d] transition hover:text-[#f4f5f7] disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!value}
            title={t.output.download}
            className="text-[#7c818d] transition hover:text-[#f4f5f7] disabled:opacity-30"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#e4e6eb] transition hover:text-[#46c989] disabled:opacity-30"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#46c989]" />
                <span className="text-[#46c989]">{t.output.copied}</span>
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
        <div className="border-b border-[#f05a3c]/25 bg-[#f05a3c]/[0.08] px-5 py-2 font-mono text-[11px] text-[#ff9580]">
          {t.output.errorBanner}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-auto p-5">
        {value ? (
          <pre className="font-mono text-[12.5px] leading-[1.7] whitespace-pre-wrap break-words text-[#e4e6eb]">
            {isJson && viewMode === "pretty"
              ? renderHighlightedJson(value)
              : value}
          </pre>
        ) : (
          <div className="flex h-full min-h-[300px] items-center justify-center font-mono text-xs text-[#4e535e]">
            {t.output.empty}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex h-9 items-center justify-between border-t border-[#212329] px-5 font-mono text-[10.5px] text-[#5f6470]">
        <span>{isJson ? "JSON" : "TEXT"}</span>
        <span className="tabular-nums">
          {value.length} {t.output.chars}
        </span>
      </div>
    </section>
  );
}
