/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Web-Only AdMob Test Preview Overlay
 * Simulates Interstitial and Rewarded Video ad lifecycles when testing
 * inside a browser. Completely bypassed on Capacitor native Android/iOS,
 * where the real Google Mobile Ads SDK renders fullscreen ads.
 */

import React, { useEffect, useState } from 'react';
import { adManager, WebAdPreviewRequest } from '../utils/adManager';
import { Gift, PlayCircle, X, CheckCircle2, ShieldCheck } from 'lucide-react';

export const AdOverlayModal: React.FC = () => {
  const [request, setRequest] = useState<WebAdPreviewRequest | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    return adManager.subscribeWebAdPreview(next => {
      setRequest(next);
      if (next) {
        setSecondsLeft(next.type === 'rewarded' ? 3 : 2);
      }
    });
  }, []);

  useEffect(() => {
    if (!request || secondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      setSecondsLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(id);
  }, [request, secondsLeft]);

  if (!request) return null;

  const isRewarded = request.type === 'rewarded';
  const canClaimOrContinue = secondsLeft === 0;

  return (
    <div
      className="absolute inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={isRewarded ? 'Rewarded Ad Preview' : 'Interstitial Ad Preview'}
    >
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono font-bold uppercase text-amber-400">
              Test Ad
            </span>
            <span className="text-[11px] font-medium text-slate-300">
              {isRewarded ? 'AdMob Rewarded Video' : 'AdMob Interstitial'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => adManager.resolveWebPreview(isRewarded ? canClaimOrContinue : true)}
            title={isRewarded && !canClaimOrContinue ? 'Close early (no reward)' : 'Close ad'}
            className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            {isRewarded ? <Gift className="w-6 h-6" /> : <PlayCircle className="w-6 h-6" />}
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">
              {isRewarded
                ? request.rewardLabel || 'Unlock Reward'
                : 'Interstitial Break (Post-Match)'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Web preview simulation. On Android Play Store builds, Google AdMob renders a native fullscreen ad here.
            </p>
          </div>

          <div className="px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-[10px] font-mono text-slate-400 flex items-center justify-center gap-1.5 break-all">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{request.adUnitId}</span>
          </div>

          {canClaimOrContinue ? (
            <button
              type="button"
              onClick={() => adManager.resolveWebPreview(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRewarded ? 'Claim Free Hint' : 'Continue'}</span>
            </button>
          ) : (
            <div className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 font-mono text-xs tabular-nums">
              {isRewarded
                ? `Reward unlocks in ${secondsLeft}s...`
                : `Continue in ${secondsLeft}s...`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
