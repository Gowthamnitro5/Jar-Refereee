import { UserSettingsDB, UserSettings } from './DatabaseService';

// Whitelisted merchants that won't trigger alerts
const WHITELISTED_MERCHANTS = [
  'groceries',
  'medicine',
  'utilities',
  'rent',
];

export interface RuleEngineResult {
  shouldTrigger: boolean;
  reason?: string;
  overdraft?: number;
}

/**
 * Local Rule Engine - Checks if transaction should trigger overlay
 * Must complete in < 100ms for good UX
 */
export class RuleEngine {
  private cachedSettings: UserSettings | null = null;
  private lastCacheTime: number = 0;
  private readonly CACHE_TTL = 60000; // 1 minute

  /**
   * Check if transaction breaches limit
   * @param amount Transaction amount
   * @param merchant Merchant name
   * @returns RuleEngineResult
   */
  async checkLimit(amount: number, merchant?: string): Promise<RuleEngineResult> {
    const startTime = Date.now();

    try {
      // Get settings (with caching for performance)
      const settings = await this.getCachedSettings();

      // Check if merchant is whitelisted
      if (merchant && this.isWhitelisted(merchant)) {
        return {
          shouldTrigger: false,
          reason: 'Merchant is whitelisted',
        };
      }

      // Check if amount exceeds limit
      if (amount > settings.dailyLimit) {
        const overdraft = amount - settings.dailyLimit;
        const elapsed = Date.now() - startTime;
        
        // Log performance (should be < 100ms)
        if (elapsed > 100) {
          console.warn(`RuleEngine check took ${elapsed}ms (target: <100ms)`);
        }

        return {
          shouldTrigger: true,
          reason: 'Amount exceeds daily limit',
          overdraft,
        };
      }

      return {
        shouldTrigger: false,
        reason: 'Amount within limit',
      };
    } catch (error) {
      console.error('Error in RuleEngine:', error);
      // Fail-safe: Don't trigger on error
      return {
        shouldTrigger: false,
        reason: 'Error checking limit',
      };
    }
  }

  /**
   * Get cached settings or fetch from DB
   */
  private async getCachedSettings(): Promise<UserSettings> {
    const now = Date.now();
    
    if (this.cachedSettings && (now - this.lastCacheTime) < this.CACHE_TTL) {
      return this.cachedSettings;
    }

    this.cachedSettings = await UserSettingsDB.get();
    this.lastCacheTime = now;
    return this.cachedSettings;
  }

  /**
   * Check if merchant is whitelisted
   */
  private isWhitelisted(merchant: string): boolean {
    if (!merchant || !WHITELISTED_MERCHANTS) {
      return false;
    }
    const merchantLower = merchant.toLowerCase();
    return WHITELISTED_MERCHANTS.some((whitelisted) =>
      merchantLower.includes(whitelisted)
    );
  }

  /**
   * Clear cache (call when settings are updated)
   */
  clearCache(): void {
    this.cachedSettings = null;
    this.lastCacheTime = 0;
  }
}

// Singleton instance
export const ruleEngine = new RuleEngine();


