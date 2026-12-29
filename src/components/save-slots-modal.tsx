"use client";

import React, { useEffect, useState } from "react";
import { slotAudio } from "@/lib/slot-audio";
import { formatMoney, getTotalBetCents } from "@/lib/slot-engine";
import {
  deleteSaveSlot,
  loadSaveSlots,
  SAVE_SLOT_COUNT,
  writeSaveSlot,
  type SavedGameSnapshot,
  type SaveSlotRecord,
} from "@/lib/slot-storage";

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function SaveSlotsModal({
  open,
  onClose,
  canSave,
  getCurrentSnapshot,
  onLoadSnapshot,
}: {
  open: boolean;
  onClose: () => void;
  canSave: boolean;
  getCurrentSnapshot: () => SavedGameSnapshot;
  onLoadSnapshot: (snapshot: SavedGameSnapshot, slotLabel: string) => void;
}) {
  const [slots, setSlots] = useState<(SaveSlotRecord | null)[]>(() =>
    Array.from({ length: SAVE_SLOT_COUNT }, () => null),
  );
  const [labels, setLabels] = useState<string[]>(["Slot 1", "Slot 2", "Slot 3"]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const loaded = loadSaveSlots();
      setSlots(loaded);
      setLabels(loaded.map((rec, i) => rec?.label ?? `Slot ${i + 1}`));
      setFeedback(null);
    });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  function handleSave(idx: number) {
    if (!canSave) {
      setFeedback("Wait for the current spin animation to finish before saving.");
      return;
    }
    const snap = getCurrentSnapshot();
    const label = labels[idx]?.trim() || `Slot ${idx + 1}`;
    const updated = writeSaveSlot(idx, label, snap);
    setSlots(updated);
    slotAudio.playClick();
    setFeedback(`Saved current session to "${label}".`);
  }

  function handleLoad(idx: number) {
    const rec = slots[idx];
    if (!rec) return;
    slotAudio.playClick();
    onLoadSnapshot(rec.snapshot, rec.label);
    onClose();
  }

  function handleDelete(idx: number) {
    const rec = slots[idx];
    if (!rec) return;
    const updated = deleteSaveSlot(idx);
    setSlots(updated);
    setLabels((prev) => prev.map((l, i) => (i === idx ? `Slot ${idx + 1}` : l)));
    slotAudio.playClick();
    setFeedback(`Cleared "${rec.label}".`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Save Slots"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-emerald-950 via-[#052e23] to-[#031b14] p-4 text-amber-50 shadow-[0_0_40px_rgba(251,191,36,0.25)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div>
            <h2 className="text-lg font-black tracking-wide text-amber-300">
              SAVE SLOTS
            </h2>
            <p className="text-xs text-emerald-200/80">
              Auto-save keeps your live session safe • Use slots to store separate runs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-emerald-900/70 text-lg font-bold text-amber-200 transition hover:bg-emerald-800 active:scale-95"
            aria-label="Close save slots"
          >
            ✕
          </button>
        </div>

        {/* Auto-save indicator */}
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-900/35 px-3 py-2 text-xs text-emerald-100">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_#34D399]" />
          <span>
            <strong>Auto-Save On:</strong> Leaving and returning restores your exact reels,
            bankroll, progressives, and active bonus automatically.
          </span>
        </div>

        {feedback && (
          <div
            role="status"
            className="mb-3 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200"
          >
            {feedback}
          </div>
        )}

        <div className="space-y-3">
          {Array.from({ length: SAVE_SLOT_COUNT }).map((_, idx) => {
            const rec = slots[idx];
            const snap = rec?.snapshot ?? null;

            return (
              <div
                key={idx}
                className="rounded-xl border border-amber-500/30 bg-black/35 p-3 transition hover:border-amber-400/55"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={labels[idx] ?? `Slot ${idx + 1}`}
                    onChange={(e) =>
                      setLabels((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val)),
                      )
                    }
                    maxLength={24}
                    aria-label={`Save slot ${idx + 1} name`}
                    className="min-h-[38px] flex-1 rounded-lg border border-emerald-700/70 bg-emerald-950/80 px-2.5 text-xs font-bold text-amber-100 focus:border-amber-300 focus:outline-none"
                  />
                  {snap && (
                    <span className="shrink-0 font-mono text-[10px] text-emerald-300/80">
                      {formatTimestamp(snap.savedAt)}
                    </span>
                  )}
                </div>

                {snap ? (
                  <>
                    <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span>
                        Bankroll:{" "}
                        <strong className="font-mono text-amber-300">
                          {formatMoney(snap.balanceCents)}
                        </strong>
                      </span>
                      <span className="text-emerald-200/85">
                        {snap.denomCents}¢ • {snap.betMult}× (
                        {formatMoney(getTotalBetCents(snap.denomCents, snap.betMult))})
                      </span>
                      <span className="font-mono text-emerald-300/80">
                        {snap.stats.totalSpins} spins
                      </span>
                      {snap.holdSpin && (
                        <span className="rounded bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                          HOLD &amp; SPIN ({snap.holdSpin.lockedCount}/15)
                        </span>
                      )}
                      {snap.freeGamesLeft > 0 && (
                        <span className="rounded bg-emerald-400/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                          {snap.freeGamesLeft} FREE SPINS
                        </span>
                      )}
                      {snap.isDebugSession && (
                        <span className="rounded bg-red-500/25 px-1.5 py-0.5 text-[10px] font-bold text-red-200">
                          DEBUG
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoad(idx)}
                        className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-3 text-xs font-black text-emerald-950 transition hover:brightness-110 active:scale-95"
                      >
                        Load Slot
                      </button>
                      <button
                        type="button"
                        disabled={!canSave}
                        onClick={() => handleSave(idx)}
                        className="min-h-[44px] rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 text-xs font-bold text-amber-200 transition hover:bg-amber-500/30 active:scale-95 disabled:opacity-45"
                      >
                        Overwrite
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(idx)}
                        className="min-h-[44px] rounded-xl border border-red-400/40 bg-red-950/60 px-3 text-xs font-bold text-red-200 transition hover:bg-red-900/70 active:scale-95"
                        aria-label={`Clear save slot ${idx + 1}`}
                      >
                        Clear
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-emerald-300/60">Empty slot</span>
                    <button
                      type="button"
                      disabled={!canSave}
                      onClick={() => handleSave(idx)}
                      className="min-h-[44px] rounded-xl border border-amber-400/60 bg-gradient-to-b from-amber-300 to-amber-500 px-4 text-xs font-black text-emerald-950 transition hover:brightness-110 active:scale-95 disabled:opacity-45"
                    >
                      Save Current Game
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
