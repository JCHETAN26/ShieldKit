import { ShieldKit, ShieldConfig, ShieldResult } from '../../../sdk/src'; // In a real app this would be 'shieldkit-sdk'

// Singleton instance wrapper for the demo app
class ShieldKitService {
  private static instance: ShieldKit;

  public static getInstance(config?: ShieldConfig): ShieldKit {
    if (!ShieldKitService.instance) {
      // Default to strict mode for the demo out of the box
      ShieldKitService.instance = new ShieldKit(config || { mode: 'strict' });
    }
    return ShieldKitService.instance;
  }
}

export const checkPrompt = async (prompt: string): Promise<ShieldResult> => {
  const shield = ShieldKitService.getInstance();
  return shield.check(prompt);
};

export type { ShieldResult };
