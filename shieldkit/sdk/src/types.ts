export interface ShieldResult {
  verdict: 'safe' | 'blocked' | 'warn';
  confidence: number;
  threat_type: string | null;
  reason: string | null;
  sanitized_prompt: string | null;
  latency_ms: number;
}

export interface ShieldConfig {
  mode: 'strict' | 'moderate' | 'permissive';
}
