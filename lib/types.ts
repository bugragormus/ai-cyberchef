export type Locale = "en" | "tr";

export type OperationCategory =
  | "encoding"
  | "compression"
  | "parsing"
  | "time"
  | "crypto"
  | "privacy";

export type OperationParamValue = string | number | boolean;

export type OperationParams = Record<string, OperationParamValue>;

export interface OperationParamSchema {
  key: string;
  type: "text" | "number" | "boolean" | "select";
  defaultValue: OperationParamValue;
  options?: { value: string; labelKey: string }[];
  placeholderKey?: string;
}

export interface OperationDefinition {
  id: OperationId;
  category: OperationCategory;
  params: OperationParamSchema[];
  run: (input: string, params: OperationParams) => string | Promise<string>;
}

export type OperationId =
  | "regex_extract"
  | "base64_decode"
  | "base64_encode"
  | "base64url_decode"
  | "url_decode"
  | "url_encode"
  | "hex_decode"
  | "hex_encode"
  | "gzip_decompress"
  | "gzip_compress"
  | "deflate_decompress"
  | "json_pretty"
  | "json_minify"
  | "jwt_decode"
  | "unix_to_date"
  | "sha256_hash"
  | "sha512_hash"
  | "secret_redact"
  | "rot13_caesar"
  | "url_query_to_json"
  | "xml_pretty"
  | "csv_to_json"
  | "text_stats"
  | "yaml_to_json"
  | "json_to_yaml";

export interface RecipeStep {
  id: string;
  opId: OperationId;
  enabled: boolean;
  params: OperationParams;
  reason?: string;
}

export type StepStatus = "ok" | "error" | "skipped";

export interface StepResult {
  stepId: string;
  opId: OperationId;
  enabled: boolean;
  status: StepStatus;
  output: string;
  durationMs: number;
  byteLength: number;
  error?: string;
}

export interface PipelineResult {
  steps: StepResult[];
  finalOutput: string;
  totalDurationMs: number;
  hasError: boolean;
  failedStepIndex: number | null;
}

export interface FormatSignals {
  length: number;
  hasJwt: boolean;
  hasBase64: boolean;
  hasBase64Url: boolean;
  hasUrlEncoding: boolean;
  hasHex: boolean;
  hasGzipInBase64: boolean;
  hasJson: boolean;
  hasUnixTimestamp: boolean;
  hasSecrets: boolean;
}

export type PlannerSource = "ai" | "local";

export interface RecipePlanResponse {
  source: PlannerSource;
  summary: string;
  steps: Array<{
    opId: OperationId;
    params: OperationParams;
    reason: string;
  }>;
  warnings: string[];
}

export interface DemoScenario {
  id: string;
  badge: string;
  input: string;
  prompt: Record<Locale, string>;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  steps: Array<{
    opId: OperationId;
    params?: OperationParams;
    reason: Record<Locale, string>;
  }>;
}
