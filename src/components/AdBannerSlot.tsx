/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Safe Adaptive Banner Slot Component
 * Mounted ONLY on non-quiz screens (Home / Stats) above the bottom nav bar
 * to comply with AdMob accidental-click policies.
 */

import React, { useEffect } from 'react';
import { adManager } from '../utils/adManager';
import { Megaphone } from 'lucide-react';

interface AdBannerSlotProps {
  visible: boolean;
  bottomMarginDp?: number;
}

export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  visible,
  bottomMarginDp = 56
}) => {
  const isNative = adManager.isNative();

  useEffect(() => {
    if (visible) {
      void adManager.showBanner(bottomMarginDp);
    } else {
      void adManager.hideBanner();
    }

    return () => {
      void adManager.hideBanner();
    };
  }, [visible, bottomMarginDp]);

  if (!visible) return null;

  // On native Android/iOS, reserve exact safe-area height for the native AdMob adaptive banner overlay
  if (isNative) {
    return <div className="h-[54px] w-full shrink-0 bg-slate-950" aria-hidden="true" />;
  }

  // On web preview, show a clean, non-intrusive test banner slot so layout spacing can be verified
  return (
    <div
      className="h-[50px] w-full shrink-0 bg-slate-900/90 border-t border-slate-800/90 px-3 flex items-center justify-between gap-3 select-none"
      role="region"
      aria-label="Advertisement slot preview"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[9px] font-mono font-bold uppercase tracking-wider text-amber-400 shrink-0">
          Ad
        </span>
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-300 truncate flex items-center gap-1.5">
            <Megaphone className="w-3 h-3 text-slate-400 shrink-0" />
            <span>AdMob Adaptive Banner Slot</span>
          </div>
          <div className="text-[9px] font-mono text-slate-500 truncate">
            {adManager.isTestingMode() ? 'Test Mode · ' : 'Live · '}
            {adManager.getAdUnitId('banner')}
          </div>
        </div>
      </div>

      <span className="text-[10px] font-mono text-slate-500 shrink-0 hidden sm:inline">
        320×50 Adaptive
      </span>
    </div>
  );
};
