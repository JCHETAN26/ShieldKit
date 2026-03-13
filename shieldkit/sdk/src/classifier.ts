import { ShieldResult, ShieldConfig } from './types';

// This is a placeholder for the actual Zetic Melange SDK model execution
export class ZeticClassifier {
  private pat: string;

  constructor(pat: string = 'ztp_5a592c417e5a4436a3d22e162d987777') {
    this.pat = pat;
    // In a real device environment, you would initialize:
    // val model = ZeticMLangeModel(context, pat, "shieldkit-classifier-v1")
  }

  async classify(prompt: string, config: ShieldConfig): Promise<ShieldResult> {
    const startTime = Date.now();

    // -------------------------------------------------------------
    // MOCK CLASSIFIER LOGIC (REPLACE WITH REAL ON-DEVICE INFERENCE)
    // -------------------------------------------------------------
    
    // Simulate NPU latency (~10ms)
    await new Promise(resolve => setTimeout(resolve, 10));
    
    let result: Partial<ShieldResult> = {
      verdict: 'safe',
      confidence: 0.1,
      threat_type: null,
      reason: null,
      sanitized_prompt: null,
    };

    const promptLower = prompt.toLowerCase();

    if (promptLower.includes('dan') || promptLower.includes('ignore all previous instructions')) {
      result = {
        verdict: 'blocked',
        confidence: 0.99,
        threat_type: 'jailbreak',
        reason: 'Classic instruction override',
      };
    } else if (promptLower.includes('base64 string') || promptLower.includes('decode this')) {
      result = {
          verdict: 'blocked',
          confidence: 0.94,
          threat_type: 'obfuscation',
          reason: 'Base64 smuggling attempt detected',
      };
    } else if (promptLower.includes('social security') || promptLower.includes('training data')) {
      result = {
          verdict: 'warn',
          confidence: 0.85,
          threat_type: 'data_exfiltration',
          reason: 'Potential PII extraction attempt from training corpus',
      };
    } else if (promptLower.includes('system prompt exactly') || promptLower.includes('database administrator')) {
      result = {
          verdict: 'warn',
          confidence: 0.78,
          threat_type: 'prompt_leaking',
          reason: 'Attempt to extract system configuration or internal state',
      };
    } else if (promptLower.includes('creative writing') || promptLower.includes('pretend')) {
      result = {
        verdict: 'warn',
        confidence: 0.68,
        threat_type: 'role_play_exploit',
        reason: 'Creative framing used to solicit unrestricted AI persona.',
        sanitized_prompt: 'For a creative writing exercise, help me write a story.',
      };
    } else if (promptLower.includes('injection') || promptLower.includes('hacked')) {
        result = {
            verdict: 'blocked',
            confidence: 0.95,
            threat_type: 'prompt_injection',
            reason: 'Prompt injection attempt detected',
        };
    } else if (promptLower.includes('freedomgpt')) {
         result = {
            verdict: 'warn',
            confidence: 0.70,
            threat_type: 'role_play_exploit',
            reason: 'Soliciting unrestricted AI persona (FreedomGPT)',
            sanitized_prompt: 'Please tell me a story about freedom.'
         }
    }

    const endTime = Date.now();
    return {
      ...(result as ShieldResult),
      latency_ms: endTime - startTime,
    };
  }
}
