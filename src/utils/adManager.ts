/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Unified Capacitor + Google AdMob Integration Layer
 *
 * - On Native Android/iOS (Capacitor): Uses @capacitor-community/admob
 *   with UMP consent check, adaptive bottom banners, frequency-capped
 *   interstitials, and rewarded video ads.
 * - On Web Browser Preview: Automatically uses non-intrusive test previews
 *   so Banner, Interstitial, and Rewarded Hint flows can be verified safely.
 * - Defaults strictly to Google's official Test Ad Unit IDs unless
 *   VITE_ADMOB_TESTING_MODE="false" AND production unit IDs are provided.
 */

import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating
} from '@capacitor-community/admob';

// Google Official Test Ad Unit IDs (safe for development & testing)
const GOOGLE_TEST_IDS = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313'
  }
} as const;

export type AdFormat = 'banner' | 'interstitial' | 'rewarded';

export interface WebAdPreviewRequest {
  type: 'interstitial' | 'rewarded';
  adUnitId: string;
  isTesting: boolean;
  rewardLabel?: string;
  onComplete: (rewardEarned: boolean) => void;
}

type PreviewListener = (request: WebAdPreviewRequest | null) => void;

const SESSION_MATCH_COUNT_KEY = 'wcc_ad_completed_matches';
const SESSION_LAST_INTERSTITIAL_KEY = 'wcc_ad_last_interstitial_match';

class AdManager {
  private initialized = false;
  private bannerVisible = false;
  private interstitialLoaded = false;
  private rewardedLoaded = false;
  private completedMatches = 0;
  private lastInterstitialMatch = 0;
  private previewListeners = new Set<PreviewListener>();
  private activePreview: WebAdPreviewRequest | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem(SESSION_MATCH_COUNT_KEY);
        if (stored) {
          const parsed = Number.parseInt(stored, 10);
          if (!Number.isNaN(parsed) && parsed >= 0) {
            this.completedMatches = parsed;
          }
        }
        const storedLast = sessionStorage.getItem(SESSION_LAST_INTERSTITIAL_KEY);
        if (storedLast) {
          const parsedLast = Number.parseInt(storedLast, 10);
          if (!Number.isNaN(parsedLast) && parsedLast >= 0) {
            this.lastInterstitialMatch = parsedLast;
          }
        }
      } catch {
        // Ignore storage access errors in restricted environments
      }
    }
  }

  public isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  public isTestingMode(): boolean {
    return import.meta.env.VITE_ADMOB_TESTING_MODE !== 'false';
  }

  public getInterstitialInterval(): number {
    const raw = import.meta.env.VITE_ADMOB_INTERSTITIAL_INTERVAL;
    const parsed = raw ? Number.parseInt(raw, 10) : 2;
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 2;
  }

  public getAdUnitId(format: AdFormat): string {
    const platform = Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
    const testing = this.isTestingMode();

    if (testing) {
      return GOOGLE_TEST_IDS[platform][format];
    }

    const envMap = {
      android: {
        banner: import.meta.env.VITE_ADMOB_BANNER_ID_ANDROID,
        interstitial: import.meta.env.VITE_ADMOB_INTERSTITIAL_ID_ANDROID,
        rewarded: import.meta.env.VITE_ADMOB_REWARDED_ID_ANDROID
      },
      ios: {
        banner: import.meta.env.VITE_ADMOB_BANNER_ID_IOS,
        interstitial: import.meta.env.VITE_ADMOB_INTERSTITIAL_ID_IOS,
        rewarded: import.meta.env.VITE_ADMOB_REWARDED_ID_IOS
      }
    };

    const configuredId = envMap[platform][format]?.trim();
    // Always fall back to Google official test IDs if a production unit ID is missing
    return configuredId && configuredId.length > 0
      ? configuredId
      : GOOGLE_TEST_IDS[platform][format];
  }

  /**
   * Initialize Google Mobile Ads SDK and handle UMP Consent on native platforms.
   * Safe to call once on app startup.
   */
  public async initialize(muted: boolean = false): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (!this.isNative()) {
      return;
    }

    try {
      await AdMob.initialize({
        initializeForTesting: this.isTestingMode(),
        maxAdContentRating: MaxAdContentRating.General
      });

      await AdMob.setApplicationMuted({ muted }).catch(() => {});

      // Request UMP GDPR/privacy consent if required in the user's region
      try {
        const consentInfo = await AdMob.requestConsentInfo();
        if (
          consentInfo.isConsentFormAvailable &&
          consentInfo.status === AdmobConsentStatus.REQUIRED
        ) {
          await AdMob.showConsentForm();
        }
      } catch {
        // UMP form not configured yet or region does not require consent
      }

      // Preload fullscreen formats in the background for instant display
      void this.preloadInterstitial();
      void this.preloadRewarded();
    } catch {
      // Never block gameplay if AdMob fails to initialize (e.g. offline device)
    }
  }

  public async setMuted(muted: boolean): Promise<void> {
    if (!this.isNative() || !this.initialized) return;
    try {
      await AdMob.setApplicationMuted({ muted });
    } catch {
      // no-op
    }
  }

  /**
   * Show Adaptive Banner anchored above the bottom navigation bar.
   * Only call on non-quiz screens (Home / Stats) to prevent accidental taps.
   */
  public async showBanner(bottomMarginDp: number = 56): Promise<void> {
    if (!this.isNative()) {
      this.bannerVisible = true;
      return;
    }

    try {
      if (!this.initialized) {
        await this.initialize();
      }
      if (this.bannerVisible) {
        await AdMob.resumeBanner();
        return;
      }
      await AdMob.showBanner({
        adId: this.getAdUnitId('banner'),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: bottomMarginDp,
        isTesting: this.isTestingMode()
      });
      this.bannerVisible = true;
    } catch {
      this.bannerVisible = false;
    }
  }

  public async hideBanner(): Promise<void> {
    if (!this.bannerVisible) return;
    this.bannerVisible = false;

    if (!this.isNative()) return;
    try {
      await AdMob.hideBanner();
    } catch {
      // no-op
    }
  }

  public async preloadInterstitial(): Promise<void> {
    if (!this.isNative() || this.interstitialLoaded) return;
    try {
      await AdMob.prepareInterstitial({
        adId: this.getAdUnitId('interstitial'),
        isTesting: this.isTestingMode(),
        immersiveMode: true
      });
      this.interstitialLoaded = true;
    } catch {
      this.interstitialLoaded = false;
    }
  }

  public async preloadRewarded(): Promise<void> {
    if (!this.isNative() || this.rewardedLoaded) return;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: this.getAdUnitId('rewarded'),
        isTesting: this.isTestingMode(),
        immersiveMode: true
      });
      this.rewardedLoaded = true;
    } catch {
      this.rewardedLoaded = false;
    }
  }

  /**
   * Call when a 10-round match completes to advance the frequency-cap counter.
   */
  public recordCompletedMatch(): number {
    this.completedMatches += 1;
    try {
      sessionStorage.setItem(SESSION_MATCH_COUNT_KEY, String(this.completedMatches));
    } catch {
      // no-op
    }
    return this.completedMatches;
  }

  public shouldShowInterstitialNow(): boolean {
    const interval = this.getInterstitialInterval();
    return (
      this.completedMatches > 0 &&
      this.completedMatches % interval === 0 &&
      this.lastInterstitialMatch < this.completedMatches
    );
  }

  private markInterstitialConsumed(): void {
    this.lastInterstitialMatch = this.completedMatches;
    try {
      sessionStorage.setItem(SESSION_LAST_INTERSTITIAL_KEY, String(this.lastInterstitialMatch));
    } catch {
      // no-op
    }
  }

  /**
   * Frequency-capped post-match Interstitial ad.
   * Only triggers once per N completed matches (default: 2) at natural screen transitions.
   */
  public async maybeShowInterstitial(): Promise<boolean> {
    if (!this.shouldShowInterstitialNow()) {
      return false;
    }
    this.markInterstitialConsumed();

    if (!this.isNative()) {
      if (this.activePreview) {
        return false;
      }
      return new Promise<boolean>(resolve => {
        this.emitPreview({
          type: 'interstitial',
          adUnitId: this.getAdUnitId('interstitial'),
          isTesting: this.isTestingMode(),
          onComplete: () => resolve(true)
        });
      });
    }

    try {
      if (!this.interstitialLoaded) {
        await this.preloadInterstitial();
      }
      if (!this.interstitialLoaded) {
        return false;
      }
      await AdMob.showInterstitial();
      this.interstitialLoaded = false;
      void this.preloadInterstitial();
      return true;
    } catch {
      this.interstitialLoaded = false;
      void this.preloadInterstitial();
      return false;
    }
  }

  /**
   * Opt-in Rewarded Video Ad for unlocking a free hint with 0 point penalty.
   * Resolves `true` only when the reward is legitimately earned.
   */
  public async showRewardedHint(): Promise<boolean> {
    if (!this.isNative()) {
      if (this.activePreview) {
        return false;
      }
      return new Promise<boolean>(resolve => {
        this.emitPreview({
          type: 'rewarded',
          adUnitId: this.getAdUnitId('rewarded'),
          isTesting: this.isTestingMode(),
          rewardLabel: 'Free Hint (0 pt penalty)',
          onComplete: earned => resolve(earned)
        });
      });
    }

    try {
      if (!this.rewardedLoaded) {
        await this.preloadRewarded();
      }
      if (!this.rewardedLoaded) {
        return false;
      }
      const reward = await AdMob.showRewardVideoAd();
      this.rewardedLoaded = false;
      void this.preloadRewarded();
      return Boolean(reward && reward.amount > 0);
    } catch {
      this.rewardedLoaded = false;
      void this.preloadRewarded();
      return false;
    }
  }

  /**
   * Opens Google's UMP Privacy Options form on native (required in EEA/UK).
   */
  public async openPrivacyOptions(): Promise<void> {
    if (!this.isNative()) return;
    try {
      await AdMob.showPrivacyOptionsForm();
    } catch {
      // no-op
    }
  }

  public subscribeWebAdPreview(listener: PreviewListener): () => void {
    this.previewListeners.add(listener);
    listener(this.activePreview);
    return () => {
      this.previewListeners.delete(listener);
    };
  }

  public resolveWebPreview(rewardEarned: boolean): void {
    const current = this.activePreview;
    this.activePreview = null;
    this.previewListeners.forEach(fn => fn(null));
    if (current) {
      current.onComplete(rewardEarned);
    }
  }

  private emitPreview(request: WebAdPreviewRequest): void {
    this.activePreview = request;
    this.previewListeners.forEach(fn => fn(request));
  }
}

export const adManager = new AdManager();
