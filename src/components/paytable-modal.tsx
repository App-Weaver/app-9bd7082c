"use client";

import React from "react";
import {
  MIXED_7_PAYS,
  MIXED_BAR_PAYS,
  PAYLINES,
  PAYTABLE,
  SYMBOL_LABELS,
  type SymbolId,
} from "@/lib/slot-engine";
import { GoldBallBadge, SlotSymbolArt } from "./slot-symbols";

const ORDERED_SYMBOLS: SymbolId[] = [
  "WILD",
  "RED7",
  "BLUE7BAR",
  "BAR3",
  "BAR2",
  "BAR1",
  "WATERMELON",
  "PLUM",
  "ORANGE",
  "LEMON",
];

export function PaytableModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Paytable and Game Rules"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-emerald-950 via-[#052e23] to-[#031b14] p-4 text-amber-50 shadow-[0_0_40px_rgba(251,191,36,0.25)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div>
            <h2 className="text-lg font-black tracking-wide text-amber-300 sm:text-xl">
              PAYTABLE &amp; RULES
            </h2>
            <p className="text-xs text-emerald-200/80">
              30 Fixed Left-to-Right Paylines • 50 Credits Base Bet (1¢ / 2¢ / 5¢ / 10¢) • 1× Credits Shown (Scales with Multiplier)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-emerald-900/70 text-lg font-bold text-amber-200 transition hover:bg-emerald-800 active:scale-95"
            aria-label="Close paytable"
          >
            ✕
          </button>
        </div>

        {/* Bonus Highlights */}
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-400/40 bg-emerald-900/40 p-3">
            <div className="mb-1 flex items-center gap-2">
              <GoldBallBadge size="sm" />
              <h3 className="text-sm font-extrabold text-amber-300">
                HOLD &amp; SPIN BONUS
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-emerald-100/90">
              <strong>Bonus Spheres</strong> land on the reels and reveal matching positions on
              the Top Prize Matrix. Land <strong>6+ Spheres on 1¢/2¢</strong> or{" "}
              <strong className="text-amber-300">5+ Spheres on 5¢/10¢</strong> to launch the
              15-reel Top Matrix bonus (3 respins). Each unlocked square spins its own vertical
              reel of Bonus Spheres and blank stops. Credit spheres scale with bet multiple{" "}
              <strong>1×–100× on 1¢/2¢</strong> (50 cr floor at 1×) and{" "}
              <strong>0.5×–100× on 5¢/10¢</strong> (25 cr–50,000 cr), with at most{" "}
              <strong>one 50×, one 100×, one MINI (1,000 cr), one MINOR (5,000 cr), and one MAJOR ($500.00+ progressive)</strong>{" "}
              across all 15 reels. Lock all 15 spots to win the{" "}
              <strong className="text-red-300">GRAND PROGRESSIVE ($10,000.00+)</strong>!
            </p>
          </div>
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-900/40 p-3">
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-sm bg-amber-400 text-[10px] font-black text-emerald-950">
                W
              </span>
              <h3 className="text-sm font-extrabold text-emerald-300">
                WILD FREE GAMES
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-emerald-100/90">
              Only <strong>Wild / Free Games</strong> pays for 2-of-a-kind.{" "}
              <strong>3 Wilds = 8</strong>, <strong>4 Wilds = 18</strong>,{" "}
              <strong>5 Wilds = 38</strong> Free Spins. Retrigger during Free Games:{" "}
              <strong>2W=+5, 3W=+8, 4W=+18, 5W=+38</strong>. During Free Games,{" "}
              <strong className="text-amber-300">landing a Wild also triggers a Top Matrix sphere</strong>,
              and all wins accumulate in the Win meter until Free Games finish!
            </p>
          </div>
        </div>

        {/* Symbol Payouts Grid */}
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ORDERED_SYMBOLS.map((sym) => {
            const pays = PAYTABLE[sym];
            return (
              <div
                key={sym}
                className="flex items-center gap-2.5 rounded-xl border border-amber-500/25 bg-black/30 p-2"
              >
                <div className="h-11 w-12 shrink-0">
                  <SlotSymbolArt symbol={sym} />
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <div className="truncate font-bold text-amber-200">{SYMBOL_LABELS[sym]}</div>
                  <div className="mt-0.5 space-y-0.5 font-mono text-[11px] text-emerald-100/90">
                    {([5, 4, 3, 2] as const).map((cnt) =>
                      pays[cnt] !== undefined ? (
                        <div key={cnt} className="flex justify-between">
                          <span className="text-emerald-300/80">{cnt}×</span>
                          <span className="font-semibold text-amber-300">
                            {pays[cnt]}
                          </span>
                        </div>
                      ) : null,
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Mixed 7s card */}
          <div className="col-span-2 flex items-center justify-between rounded-xl border border-amber-500/25 bg-black/30 px-3 py-2 sm:col-span-3">
            <div>
              <div className="text-xs font-bold text-amber-200">
                MIXED 7s (&ldquo;Any 7&rdquo;)
              </div>
              <div className="text-[11px] text-emerald-200/75">
                Any combo of Red 7, 7 with Bar, and Wilds
              </div>
            </div>
            <div className="flex gap-3 font-mono text-xs text-amber-300">
              <span>3× {MIXED_7_PAYS[3]}</span>
              <span>4× {MIXED_7_PAYS[4]}</span>
              <span>5× {MIXED_7_PAYS[5]}</span>
            </div>
          </div>

          {/* Mixed Bars card */}
          <div className="col-span-2 flex items-center justify-between rounded-xl border border-amber-500/25 bg-black/30 px-3 py-2 sm:col-span-3">
            <div>
              <div className="text-xs font-bold text-amber-200">
                MIXED BARS (&ldquo;Any Bar&rdquo;)
              </div>
              <div className="text-[11px] text-emerald-200/75">
                Any combo of 1-Bar, 2-Bar, 3-Bar, 7 with Bar, and Wilds
              </div>
            </div>
            <div className="flex gap-3 font-mono text-xs text-amber-300">
              <span>3× {MIXED_BAR_PAYS[3]}</span>
              <span>4× {MIXED_BAR_PAYS[4]}</span>
              <span>5× {MIXED_BAR_PAYS[5]}</span>
            </div>
          </div>
        </div>

        {/* 30 Paylines Mini Map */}
        <div>
          <h3 className="mb-2 text-xs font-bold tracking-wider text-amber-300/90 uppercase">
            30 Fixed Paylines (Left-to-Right)
          </h3>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6">
            {PAYLINES.map((line, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-emerald-700/50 bg-black/35 p-1 text-center"
              >
                <div className="mb-0.5 text-[9px] font-bold text-emerald-300/80">
                  #{idx + 1}
                </div>
                <svg viewBox="0 0 50 24" className="mx-auto h-5 w-11">
                  {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3, 4].map((c) => (
                      <circle
                        key={`${c}-${r}`}
                        cx={5 + c * 10}
                        cy={4 + r * 8}
                        r={line[c] === r ? 2.4 : 1.1}
                        fill={line[c] === r ? "#FBBF24" : "#065F46"}
                      />
                    )),
                  )}
                  <polyline
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="1.4"
                    points={line.map((r, c) => `${5 + c * 10},${4 + r * 8}`).join(" ")}
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
