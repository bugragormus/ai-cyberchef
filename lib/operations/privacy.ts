import type { OperationParams } from "../types";

export function secretRedact(input: string, params: OperationParams): string {
  const maskEmails = Boolean(params.emails ?? true);
  const maskIps = Boolean(params.ips ?? true);
  const maskTokens = Boolean(params.tokens ?? true);

  let out = input;

  if (maskTokens) {
    // Bearer tokens
    out = out.replace(
      /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi,
      "$1[REDACTED_TOKEN]"
    );
    // Common API key prefixes (sk_, pk_, AIza, ghp_, AKIA)
    out = out.replace(
      /\b(?:sk|pk|rk)_(?:live|test)?_?[A-Za-z0-9]{16,}\b/g,
      "[REDACTED_API_KEY]"
    );
    out = out.replace(/\bAIza[0-9A-Za-z\-_]{20,}\b/g, "[REDACTED_GOOGLE_KEY]");
    out = out.replace(/\bghp_[A-Za-z0-9]{20,}\b/g, "[REDACTED_GITHUB_TOKEN]");
    out = out.replace(/\bAKIA[0-9A-Z]{16}\b/g, "[REDACTED_AWS_KEY]");
    // Generic key=value secrets
    out = out.replace(
      /((?:password|passwd|secret|api[_-]?key|access[_-]?token)["']?\s*[:=]\s*["']?)([^"'\s,;}{]+)/gi,
      "$1[REDACTED]"
    );
  }

  if (maskEmails) {
    out = out.replace(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      "[REDACTED_EMAIL]"
    );
  }

  if (maskIps) {
    out = out.replace(
      /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/g,
      "[REDACTED_IP]"
    );
  }

  return out;
}
