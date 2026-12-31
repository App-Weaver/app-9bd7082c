"use client";

import React from "react";
import { RotateCcw, Sliders, X } from "lucide-react";
import {
  clampRtpRange,
  DEFAULT_RTP_SETTINGS,
  getTargetRtpPercent,
  RTP_MAX_BOUND,
  RTP_MIN_BOUND,
  type DenomCents,
  type RtpRange,
  type RtpSettings,
} from "@/lib/slot-engine";

interface RtpSettingsModalProps {
  open: boolean;
  onClose: () => void;
  rtpSettings: RtpSettings;
  activeDenom: DenomCents;
  onChange: (next: RtpSettings) => void;
  onReset: () => void;
}

function TierRangeEditor({
  title,
  badge,
  range,
  defaultLabel,
  isActiveTier,
  onChange,
}: {
  title: string;
  badge: string;
  range: RtpRange;
  defaultLabel: string;
  isActiveTier: boolean;
  onChange: (next: RtpRange) => void;
}) {
  const target = Math.round(((range.min + range.max) / 2) * 10) / 10;

  const updateMin = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    const clampedMin = Math.round(Math.min(RTP_MAX_BOUND, Math.max(RTP_MIN_BOUND, raw)) * 10) / 10;
    const nextMax = Math.max(clampedMin, range.max);
    onChange(clampRtpRange({ min: clampedMin, max: nextMax }));
  };

  const updateMax = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    const clampedMax = Math.round(Math.min(RTP_MAX_BOUND, Math.max(RTP_MIN_BOUND, raw)) * 10) / 10;
    const nextMin = Math.min(range.min, clampedMax);
    onChange(clampRtpRange({ min: nextMin, max: clampedMax }));
  };

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        isActiveTier
          ? "border-amber-400/70 bg-emerald-900/45 shadow-[0_0_16px_rgba(251,191,36,0.16)]"
          : "border-emerald-700/60 bg-emerald-950/60"
      }`}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-black uppercase tracking-wider text-amber-200">
            {title}
          </span>
          <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {badge}
          </span>
          {isActiveTier && (
            <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Active
            </span>
          )}
        </div>
        <div className="text-xs font-extrabold tabular-nums text-amber-300">
          Target: {target.toFixed(1)}%
        </div>
      </div>

      <div className="space-y-3">
        {/* Min RTP */}
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/90">
              Min RTP (%)
            </label>
            <input
              type="number"
              min={RTP_MIN_BOUND}
              max={RTP_MAX_BOUND}
              step={0.5}
              value={range.min}
              onChange={(e) => updateMin(parseFloat(e.target.value))}
              aria-label={`${title} Min RTP`}
              className="w-20 rounded-md border border-amber-400/40 bg-emerald-950 px-2 py-1 text-right text-xs font-black tabular-nums text-amber-100 focus:border-amber-300 focus:outline-none"
            />
          </div>
          <input
            type="range"
            min={RTP_MIN_BOUND}
            max={RTP_MAX_BOUND}
            step={0.5}
            value={range.min}
            onChange={(e) => updateMin(parseFloat(e.target.value))}
            aria-label={`${title} Min RTP Slider`}
            className="h-2 w-full cursor-pointer accent-amber-400"
          />
        </div>

        {/* Max RTP */}
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/90">
              Max RTP (%)
            </label>
            <input
              type="number"
              min={RTP_MIN_BOUND}
              max={RTP_MAX_BOUND}
              step={0.5}
              value={range.max}
              onChange={(e) => updateMax(parseFloat(e.target.value))}
              aria-label={`${title} Max RTP`}
              className="w-20 rounded-md border border-amber-400/40 bg-emerald-950 px-2 py-1 text-right text-xs font-black tabular-nums text-amber-100 focus:border-amber-300 focus:outline-none"
            />
          </div>
          <input
            type="range"
            min={RTP_MIN_BOUND}
            max={RTP_MAX_BOUND}
            step={0.5}
            value={range.max}
            onChange={(e) => updateMax(parseFloat(e.target.value))}
            aria-label={`${title} Max RTP Slider`}
            className="h-2 w-full cursor-pointer accent-amber-400"
          />
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] text-emerald-300/75">
        <span>Default: {defaultLabel}</span>
        <span>Bounds: 50.0% – 500.0%</span>
      </div>
    </div>
  );
}

export function RtpSettingsModal({
  open,
  onClose,
  rtpSettings,
  activeDenom,
  onChange,
  onReset,
}: RtpSettingsModalProps) {
  if (!open) return null;

  const activeTarget = getTargetRtpPercent(activeDenom, rtpSettings);
  const isAtDefaults =
    rtpSettings.lowDenom.min === DEFAULT_RTP_SETTINGS.lowDenom.min &&
    rtpSettings.lowDenom.max === DEFAULT_RTP_SETTINGS.lowDenom.max &&
    rtpSettings.highDenom.min === DEFAULT_RTP_SETTINGS.highDenom.min &&
    rtpSettings.highDenom.max === DEFAULT_RTP_SETTINGS.highDenom.max;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="RTP Settings"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-emerald-950 via-[#04241a] to-[#02140e] p-5 text-emerald-50 shadow-[0_24px_60px_rgba(0,0,0,0.85)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-400/25 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-amber-300">
                RTP Range Settings
              </h2>
              <p className="text-[11px] text-emerald-200/80">
                Active {activeDenom}¢ Target:{" "}
                <strong className="text-amber-300">{activeTarget.toFixed(1)}%</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close RTP settings"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/35 bg-emerald-900/60 text-amber-200 transition hover:bg-emerald-800/80 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <TierRangeEditor
            title="Low Denomination"
            badge="1¢ & 2¢"
            range={rtpSettings.lowDenom}
            defaultLabel="88.0% – 90.5%"
            isActiveTier={activeDenom < 5}
            onChange={(lowDenom) => onChange({ ...rtpSettings, lowDenom })}
          />

          <TierRangeEditor
            title="High Denomination"
            badge="5¢ & 10¢"
            range={rtpSettings.highDenom}
            defaultLabel="92.0% – 94.5%"
            isActiveTier={activeDenom >= 5}
            onChange={(highDenom) => onChange({ ...rtpSettings, highDenom })}
          />
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-emerald-200/75">
          Dynamically calibrates base-reel stop weights, Wild/Bonus Sphere density, and Top Matrix
          respin odds while preserving fixed paytables, sphere values, and the Major-vs-Grand ratio.
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-amber-400/20 pt-3">
          <button
            type="button"
            onClick={onReset}
            disabled={isAtDefaults}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-200 transition hover:bg-amber-500/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-emerald-400/50 bg-emerald-600/80 px-4 py-2 text-xs font-black uppercase tracking-wider text-white transition hover:bg-emerald-500 active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
