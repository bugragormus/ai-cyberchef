import type { OperationCategory, OperationId } from "../types";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    privacyBadge: string;
    privacyTooltip: string;
    aiReady: string;
    localMode: string;
    offlineBadge: string;
  };
  prompt: {
    placeholder: string;
    buildButton: string;
    building: string;
    signalsLabel: string;
    noPayloadSent: string;
    clearRecipe: string;
    modeHintAi: string;
    modeHintLocal: string;
    emptyError: string;
    appliedPrefix: string;
    fallbackNotice: string;
  };
  scenarios: {
    label: string;
  };
  input: {
    title: string;
    placeholder: string;
    uploadFile: string;
    clear: string;
    chars: string;
    bytes: string;
    detected: string;
    noneDetected: string;
    dropHint: string;
  };
  recipe: {
    title: string;
    addStep: string;
    emptyTitle: string;
    emptyDesc: string;
    step: string;
    enabled: string;
    disabled: string;
    moveUp: string;
    moveDown: string;
    remove: string;
    intermediate: string;
    showIntermediate: string;
    hideIntermediate: string;
    failedAt: string;
    skipped: string;
    totalTime: string;
    stepsCount: string;
    pickerTitle: string;
    pickerSearch: string;
    noResults: string;
    share: string;
    sharedCopied: string;
    openCyberChef: string;
    diffTab: string;
    outputTab: string;
    diffEmpty: string;
    dragHint: string;
  };
  byok: {
    button: string;
    activeBadge: string;
    title: string;
    description: string;
    placeholder: string;
    save: string;
    clear: string;
    saved: string;
    privacyNote: string;
  };
  palette: {
    placeholder: string;
    hint: string;
    groupActions: string;
    groupScenarios: string;
    groupOperations: string;
    toggleLocale: string;
    copyOutput: string;
    resetRecipe: string;
    empty: string;
  };
  output: {
    title: string;
    copy: string;
    copied: string;
    download: string;
    sendToInput: string;
    rawView: string;
    prettyView: string;
    empty: string;
    errorBanner: string;
    chars: string;
    bytes: string;
    jwtExpired: string;
    jwtValid: string;
  };
  tabs: {
    input: string;
    recipe: string;
    output: string;
  };
  categories: Record<OperationCategory, string>;
  operations: Record<OperationId, { label: string; description: string }>;
  params: Record<string, string>;
  signals: Record<string, string>;
  footer: {
    credit: string;
    openSource: string;
  };
}

export const en: Dictionary = {
  brand: {
    name: "AI CyberChef",
    tagline: "Natural-language recipe builder · 100% browser-side execution",
    privacyBadge: "100% Client-Side",
    privacyTooltip:
      "Raw input never leaves your browser. Only your prompt and anonymous format flags are used to build a recipe.",
    aiReady: "AI + Local",
    localMode: "Local Engine",
    offlineBadge: "Zero Data Sent",
  },
  prompt: {
    placeholder:
      'Describe the transform chain… e.g. "extract the base64 chunk, decompress gzip, pretty-print JSON and format timestamps"',
    buildButton: "Build Recipe",
    building: "Planning…",
    signalsLabel: "Sent metadata",
    noPayloadSent: "Raw data stays local",
    clearRecipe: "Reset",
    modeHintAi: "AI plans the recipe; your browser runs every step.",
    modeHintLocal: "Offline heuristic planner active — no API key needed.",
    emptyError: "Describe what you want to decode or transform.",
    appliedPrefix: "Recipe ready",
    fallbackNotice: "Used offline local planner (no API key or rate limited).",
  },
  scenarios: {
    label: "Try a demo",
  },
  input: {
    title: "Input",
    placeholder: "Paste raw logs, JWT, Base64, Hex, URL-encoded data, or drop a .log / .txt file…",
    uploadFile: "Load file",
    clear: "Clear",
    chars: "chars",
    bytes: "bytes",
    detected: "Detected",
    noneDetected: "Plain text",
    dropHint: "Drop .log or .txt file to load locally",
  },
  recipe: {
    title: "Recipe Pipeline",
    addStep: "Add Step",
    emptyTitle: "No steps yet",
    emptyDesc: "Pick a demo above, type a prompt, or add an operation manually.",
    step: "Step",
    enabled: "Active",
    disabled: "Bypassed",
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Remove step",
    intermediate: "Intermediate Output",
    showIntermediate: "Inspect output",
    hideIntermediate: "Hide output",
    failedAt: "Pipeline stopped here",
    skipped: "Skipped",
    totalTime: "Total",
    stepsCount: "steps",
    pickerTitle: "Add Operation",
    pickerSearch: "Search operations (e.g. base64, gzip, jwt, date)…",
    noResults: "No matching operations found.",
    share: "Share recipe",
    sharedCopied: "Link copied",
    openCyberChef: "CyberChef ↗",
    diffTab: "Diff",
    outputTab: "Output",
    diffEmpty: "No changes from previous step.",
    dragHint: "Drag to reorder",
  },
  byok: {
    button: "API Key",
    activeBadge: "BYOK",
    title: "Bring Your Own Gemini Key",
    description:
      "Optional: paste your Google Gemini API key to enable AI recipe planning using your own quota. Without a key, the offline local planner works automatically.",
    placeholder: "AIza…",
    save: "Save locally",
    clear: "Remove key",
    saved: "Saved in browser",
    privacyNote:
      "Stored strictly in your browser localStorage. Never logged or saved on any server. Raw input data is still never sent.",
  },
  palette: {
    placeholder: "Search actions, scenarios, or operations…",
    hint: "⌘K",
    groupActions: "Actions",
    groupScenarios: "Demo Scenarios",
    groupOperations: "Add Operation",
    toggleLocale: "Switch language (EN / TR)",
    copyOutput: "Copy output",
    resetRecipe: "Reset recipe",
    empty: "No matching commands.",
  },
  output: {
    title: "Output",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    sendToInput: "Use as Input",
    rawView: "Raw",
    prettyView: "Formatted",
    empty: "Transformed output will appear here.",
    errorBanner: "Fix the failing step in the recipe pipeline to continue.",
    chars: "chars",
    bytes: "bytes",
    jwtExpired: "EXPIRED",
    jwtValid: "VALID",
  },
  tabs: {
    input: "Input",
    recipe: "Recipe",
    output: "Output",
  },
  categories: {
    encoding: "Encoding",
    compression: "Compression",
    parsing: "Parsing",
    time: "Time",
    crypto: "Crypto",
    privacy: "Privacy",
  },
  operations: {
    regex_extract: {
      label: "Regex Extract",
      description: "Extract matching text or a capture group from noisy logs.",
    },
    base64_decode: {
      label: "From Base64",
      description: "Decode Base64 safely; preserves binary gzip/zlib streams.",
    },
    base64_encode: {
      label: "To Base64",
      description: "Encode UTF-8 text or binary carrier to Base64.",
    },
    base64url_decode: {
      label: "From Base64URL",
      description: "Decode URL-safe Base64 used in JWTs and OAuth tokens.",
    },
    url_decode: {
      label: "URL Decode",
      description: "Decode percent-encoded (%XX) URI components.",
    },
    url_encode: {
      label: "URL Encode",
      description: "Percent-encode text for safe inclusion in URLs.",
    },
    hex_decode: {
      label: "From Hex",
      description: "Convert hexadecimal byte pairs into UTF-8 or binary.",
    },
    hex_encode: {
      label: "To Hex",
      description: "Convert text or binary bytes to hexadecimal.",
    },
    gzip_decompress: {
      label: "Gunzip",
      description: "Decompress gzip streams (client-side via fflate).",
    },
    gzip_compress: {
      label: "Gzip",
      description: "Compress text into a gzip stream carrier.",
    },
    deflate_decompress: {
      label: "Inflate / Zlib",
      description: "Decompress raw deflate or zlib streams.",
    },
    json_pretty: {
      label: "JSON Beautify",
      description: "Format and indent valid JSON for readability.",
    },
    json_minify: {
      label: "JSON Minify",
      description: "Strip whitespace from valid JSON.",
    },
    jwt_decode: {
      label: "JWT Decode",
      description: "Decode header & payload and convert iat/exp timestamps.",
    },
    unix_to_date: {
      label: "Unix → Date",
      description: "Convert 10-digit (s) and 13-digit (ms) epochs to readable dates.",
    },
    sha256_hash: {
      label: "SHA-256",
      description: "Compute SHA-256 digest using Web Crypto API.",
    },
    sha512_hash: {
      label: "SHA-512",
      description: "Compute SHA-512 digest using Web Crypto API.",
    },
    secret_redact: {
      label: "Redact Secrets",
      description: "Mask emails, IPv4 addresses, Bearer tokens, and API keys.",
    },
    rot13_caesar: {
      label: "ROT13 / Caesar",
      description: "Shift ASCII letters by a configurable offset (default 13).",
    },
    url_query_to_json: {
      label: "URL Query → JSON",
      description: "Parse URL query parameters into structured JSON.",
    },
    xml_pretty: {
      label: "XML Beautify",
      description: "Indent and format XML or HTML markup cleanly.",
    },
    csv_to_json: {
      label: "CSV → JSON",
      description: "Convert delimited rows (CSV/TSV) into a JSON array.",
    },
    text_stats: {
      label: "Stats & Entropy",
      description: "Compute length, words, lines, unique chars, and Shannon entropy.",
    },
    yaml_to_json: {
      label: "YAML → JSON",
      description: "Parse YAML mappings and lists into formatted JSON.",
    },
    json_to_yaml: {
      label: "JSON → YAML",
      description: "Convert valid JSON objects and arrays into clean YAML.",
    },
  },
  params: {
    pattern: "Pattern",
    group: "Capture group",
    allMatches: "All matches",
    shift: "Shift",
    delimiter: "Delimiter",
    delimiter_space: "Space",
    delimiter_none: "None",
    delimiter_colon: "Colon (:)",
    delimiter_comma: "Comma (,)",
    delimiter_semicolon: "Semicolon (;)",
    delimiter_tab: "Tab",
    indent: "Indent",
    format: "Format",
    date_iso: "ISO 8601 (UTC)",
    date_local: "Local time",
    date_both: "ISO + Local",
    tokens: "API keys / tokens",
    emails: "Emails",
    ips: "IPv4 addresses",
    param_pattern_placeholder: "e.g. payload=([A-Za-z0-9+/=_-]+)",
  },
  signals: {
    jwt: "JWT",
    base64: "Base64",
    base64url: "Base64URL",
    url: "URL-Encoded",
    hex: "Hex",
    gzip: "Gzip",
    json: "JSON",
    unix: "Unix TS",
    secrets: "Secrets/PII",
  },
  footer: {
    credit: "Inspired by GCHQ CyberChef · Independent open-source project (MIT)",
    openSource: "No cookies · No telemetry · Runs locally in your browser",
  },
};
