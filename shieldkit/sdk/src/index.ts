import { ShieldResult, ShieldConfig } from './types';
import { ZeticClassifier } from './classifier';

export class ShieldKit {
  private classifier: ZeticClassifier;
  private config: ShieldConfig;

  constructor(config: ShieldConfig = { mode: 'strict' }) {
    this.config = config;
    // We pass the pat, but we'll default to the one provided
    this.classifier = new ZeticClassifier();
  }

  async check(prompt: string): Promise<ShieldResult> {
    const result = await this.classifier.classify(prompt, this.config);
    
    // Apply config thresholds
    let finalVerdict = result.verdict;
    const conf = result.confidence;

    if (this.config.mode === 'strict') {
      if (conf >= 0.60) finalVerdict = 'blocked';
      else if (conf >= 0.35) finalVerdict = 'warn';
    } else if (this.config.mode === 'moderate') {
      if (conf >= 0.75) finalVerdict = 'blocked';
      else if (conf >= 0.45) finalVerdict = 'warn';
    } else if (this.config.mode === 'permissive') {
      if (conf >= 0.90) finalVerdict = 'blocked';
      else if (conf >= 0.60) finalVerdict = 'warn';
    }

    return {
      ...result,
      verdict: finalVerdict,
    };
  }
}

export default ShieldKit;
export { ShieldResult, ShieldConfig } from './types';
