"use client";

import React from "react";
import type { SymbolId, TopPrizeCell } from "@/lib/slot-engine";

export function GoldBallPrizeIcon({
  cell,
  locked = false,
  spinning = false,
}: {
  cell: TopPrizeCell;
  locked?: boolean;
  spinning?: boolean;
}) {
  const isJackpot = cell.kind === "MINI" || cell.kind === "MINOR" || cell.kind === "MAJOR";
  // Numeric spheres: raw integer only (no "CR", no commas, e.g., "225", "25000")
  // Jackpot spheres: tier name only ("MINI", "MINOR", "MAJOR", no amount below)
  const label = isJackpot ? cell.kind : String(Math.round(cell.credits));

  // Matching jackpot colors (white for numeric spheres)
  const textFill =
    cell.kind === "MAJOR"
      ? "#60A5FA"
      : cell.kind === "MINOR"
        ? "#34D399"
        : cell.kind === "MINI"
          ? "#FDE047"
          : "#FFFFFF";

  // Horizontal squish (scaleX) keeping font height 100% identical (never shrink fontSize)
  const len = label.length;
  const scaleX = isJackpot
    ? len <= 4
      ? 0.86
      : 0.72
    : len <= 2
      ? 1.0
      : len === 3
        ? 0.92
        : len === 4
          ? 0.74
          : len === 5
            ? 0.6
            : 0.5;

  return (
    <span
      className={`relative inline-flex h-[88%] w-[88%] items-center justify-center rounded-full ${
        locked ? "animate-ball-lock" : ""
      } ${spinning ? "animate-reel-spin" : ""}`}
      aria-label={label}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full drop-shadow-[0_0_7px_rgba(250,204,21,0.65)]"
      >
        <defs>
          <radialGradient id="topSphereGlowGrad" cx="38%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#FFFDE7" />
            <stop offset="28%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#FACC15" />
            <stop offset="84%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <linearGradient id="topSphereOrangeBottom" x1="0%" y1="45%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
            <stop offset="65%" stopColor="#F97316" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.82" />
          </linearGradient>
        </defs>
        {/* Main yellow glowing sphere */}
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="url(#topSphereGlowGrad)"
          stroke="#FEF08A"
          strokeWidth="2.2"
        />
        {/* Warm orange bottom tinge */}
        <circle cx="32" cy="32" r="28" fill="url(#topSphereOrangeBottom)" />
        {/* Specular upper glow */}
        <ellipse
          cx="23"
          cy="17"
          rx="11"
          ry="5.5"
          transform="rotate(-22 23 17)"
          fill="#FFFFFF"
          opacity="0.65"
        />
        {/* Embossed black-bordered text with horizontal scaleX squish & constant font height */}
        <g transform={`translate(32, 40) scale(${scaleX}, 1)`}>
          <text
            x="0"
            y="1.5"
            textAnchor="middle"
            fontSize="22"
            fontWeight="900"
            fill="#000000"
            stroke="#000000"
            strokeWidth="5.2"
            strokeLinejoin="round"
            paintOrder="stroke"
            opacity="0.65"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            {label}
          </text>
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fontSize="22"
            fontWeight="900"
            fill={textFill}
            stroke="#000000"
            strokeWidth="4.4"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            {label}
          </text>
        </g>
      </svg>
    </span>
  );
}

export function GoldBallBadge({
  size = "md",
  locked = false,
}: {
  size?: "sm" | "md" | "lg";
  locked?: boolean;
}) {
  const dims =
    size === "sm"
      ? "h-5 w-5"
      : size === "lg"
        ? "h-12 w-12 sm:h-14 sm:w-14"
        : "h-6 w-6 sm:h-7 sm:w-7";

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full ${dims} ${
        locked ? "animate-ball-lock ring-2 ring-amber-200/90" : ""
      }`}
      aria-label="Bonus Sphere"
    >
      <svg
        viewBox="0 0 48 48"
        className="h-full w-full drop-shadow-[0_0_5px_rgba(250,204,21,0.75)]"
      >
        <defs>
          <radialGradient id="sphereBadgeGrad" cx="38%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#FFFDE7" />
            <stop offset="30%" stopColor="#FEF08A" />
            <stop offset="62%" stopColor="#FACC15" />
            <stop offset="86%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
        </defs>
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="url(#sphereBadgeGrad)"
          stroke="#FEF08A"
          strokeWidth="2.2"
        />
        <ellipse
          cx="17"
          cy="14"
          rx="7.5"
          ry="4"
          transform="rotate(-22 17 14)"
          fill="#FFFFFF"
          opacity="0.68"
        />
      </svg>
    </span>
  );
}

export function SlotSymbolArt({
  symbol,
  className = "h-full w-full",
}: {
  symbol: SymbolId;
  className?: string;
}) {
  switch (symbol) {
    case "WILD":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="WILD FREE GAMES">
          <defs>
            <linearGradient id="wildGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="wildEmerald" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>
          <rect
            x="6"
            y="5"
            width="88"
            height="74"
            rx="12"
            fill="url(#wildEmerald)"
            stroke="url(#wildGold)"
            strokeWidth="4.5"
          />
          <rect
            x="11"
            y="10"
            width="78"
            height="64"
            rx="8"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.2"
            opacity="0.65"
          />
          {/* Stacked text, one word per line: WILD / FREE / GAMES */}
          <text
            x="50"
            y="30"
            textAnchor="middle"
            fontSize="21"
            fontWeight="900"
            letterSpacing="1"
            fill="#FEF08A"
            stroke="#000000"
            strokeWidth="3.2"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            WILD
          </text>
          <text
            x="50"
            y="51"
            textAnchor="middle"
            fontSize="18"
            fontWeight="900"
            letterSpacing="1"
            fill="#FFFFFF"
            stroke="#000000"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            FREE
          </text>
          <text
            x="50"
            y="69"
            textAnchor="middle"
            fontSize="17"
            fontWeight="900"
            letterSpacing="0.8"
            fill="#FBBF24"
            stroke="#000000"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            GAMES
          </text>
        </svg>
      );

    case "GOLD_COIN":
      return (
        <svg
          viewBox="0 0 100 84"
          className={`${className} drop-shadow-[0_0_8px_rgba(250,204,21,0.7)]`}
          aria-label="Bonus Sphere"
        >
          <defs>
            <radialGradient id="reelSphereGlowGrad" cx="38%" cy="24%" r="74%">
              <stop offset="0%" stopColor="#FFFDE7" />
              <stop offset="28%" stopColor="#FEF08A" />
              <stop offset="60%" stopColor="#FACC15" />
              <stop offset="84%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#C2410C" />
            </radialGradient>
            <linearGradient id="reelSphereOrangeBottom" x1="0%" y1="45%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
              <stop offset="65%" stopColor="#F97316" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          {/* Yellow glowing sphere with warm orange bottom tinge */}
          <circle
            cx="50"
            cy="42"
            r="34"
            fill="url(#reelSphereGlowGrad)"
            stroke="#FEF08A"
            strokeWidth="2.8"
          />
          <circle cx="50" cy="42" r="33" fill="url(#reelSphereOrangeBottom)" />
          {/* Specular gloss highlight */}
          <ellipse
            cx="39"
            cy="25"
            rx="13"
            ry="6.5"
            transform="rotate(-22 39 25)"
            fill="#FFFFFF"
            opacity="0.68"
          />
          <circle cx="62" cy="56" r="4" fill="#FDBA74" opacity="0.35" />
        </svg>
      );

    case "RED7":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Red 7">
          <defs>
            <linearGradient id="red7Grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="30%" stopColor="#EF4444" />
              <stop offset="75%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <path
            d="M22 14 H78 L78 27 L47 74 H29 L59 27 H22 Z"
            fill="url(#red7Grad)"
            stroke="#FDE047"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path d="M27 19 H71" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case "BLUE7BAR":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Blue 7 with Bar">
          <defs>
            <linearGradient id="blue7Grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <path
            d="M26 8 H76 L76 20 L49 62 H33 L58 20 H26 Z"
            fill="url(#blue7Grad)"
            stroke="#FDE047"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="14"
            y="50"
            width="72"
            height="24"
            rx="5"
            fill="#0F172A"
            stroke="#FBBF24"
            strokeWidth="3.2"
          />
          <text
            x="50"
            y="67"
            textAnchor="middle"
            fontSize="16"
            fontWeight="900"
            letterSpacing="2"
            fill="#FDE047"
          >
            BAR
          </text>
        </svg>
      );

    case "BAR3":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Triple Bar">
          {[10, 32, 54].map((y, idx) => (
            <g key={y}>
              <rect
                x="12"
                y={y}
                width="76"
                height="19"
                rx="4"
                fill={idx === 1 ? "#065F46" : "#111827"}
                stroke="#FBBF24"
                strokeWidth="2.6"
              />
              <text
                x="50"
                y={y + 14}
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="900"
                letterSpacing="2.5"
                fill="#FEF08A"
              >
                BAR
              </text>
            </g>
          ))}
        </svg>
      );

    case "BAR2":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Double Bar">
          {[18, 45].map((y) => (
            <g key={y}>
              <rect
                x="12"
                y={y}
                width="76"
                height="22"
                rx="5"
                fill="#0F172A"
                stroke="#F59E0B"
                strokeWidth="2.8"
              />
              <text
                x="50"
                y={y + 16}
                textAnchor="middle"
                fontSize="15.5"
                fontWeight="900"
                letterSpacing="2.5"
                fill="#FDE68A"
              >
                BAR
              </text>
            </g>
          ))}
        </svg>
      );

    case "BAR1":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Single Bar">
          <rect
            x="10"
            y="26"
            width="80"
            height="32"
            rx="6"
            fill="#111827"
            stroke="#D97706"
            strokeWidth="3.4"
          />
          <rect
            x="14"
            y="30"
            width="72"
            height="24"
            rx="3.5"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1"
            opacity="0.55"
          />
          <text
            x="50"
            y="49"
            textAnchor="middle"
            fontSize="20"
            fontWeight="900"
            letterSpacing="3"
            fill="#FDE047"
          >
            BAR
          </text>
        </svg>
      );

    case "WATERMELON":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Watermelon">
          <path d="M14 50 A36 36 0 0 0 86 50 Z" fill="#059669" stroke="#064E3B" strokeWidth="3" />
          <path d="M20 50 A30 30 0 0 0 80 50 Z" fill="#ECFDF5" />
          <path d="M24 50 A26 26 0 0 0 76 50 Z" fill="#F43F5E" />
          <path d="M24 50 L76 50" stroke="#FDA4AF" strokeWidth="2.5" />
          <circle cx="38" cy="58" r="2.2" fill="#1F2937" />
          <circle cx="50" cy="63" r="2.2" fill="#1F2937" />
          <circle cx="62" cy="58" r="2.2" fill="#1F2937" />
          <circle cx="44" cy="53" r="1.9" fill="#1F2937" />
          <circle cx="56" cy="53" r="1.9" fill="#1F2937" />
          <path d="M16 46 Q50 18 84 46" fill="none" stroke="#34D399" strokeWidth="3" opacity="0.5" />
        </svg>
      );

    case "PLUM":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Plum">
          <path d="M50 12 Q52 20 50 26" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="61" cy="18" rx="10" ry="5" transform="rotate(-25 61 18)" fill="#22C55E" />
          <ellipse cx="50" cy="49" rx="24" ry="26" fill="#6D28D9" stroke="#C4B5FD" strokeWidth="2.4" />
          <path d="M50 24 Q44 48 50 74" stroke="#4C1D95" strokeWidth="2.5" fill="none" opacity="0.65" />
          <ellipse cx="39" cy="39" rx="5" ry="9" transform="rotate(-18 39 39)" fill="#EDE9FE" opacity="0.45" />
        </svg>
      );

    case "ORANGE":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Orange">
          <path d="M50 12 L52 22" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="62" cy="18" rx="11" ry="5.5" transform="rotate(-20 62 18)" fill="#16A34A" />
          <circle cx="50" cy="48" r="26" fill="#F97316" stroke="#FDBA74" strokeWidth="2.5" />
          <ellipse cx="39" cy="38" rx="6" ry="9" transform="rotate(-25 39 38)" fill="#FFEDD5" opacity="0.55" />
          <circle cx="62" cy="54" r="1.5" fill="#C2410C" opacity="0.6" />
          <circle cx="56" cy="60" r="1.5" fill="#C2410C" opacity="0.6" />
          <circle cx="65" cy="45" r="1.5" fill="#C2410C" opacity="0.6" />
        </svg>
      );

    case "LEMON":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Lemon">
          <path
            d="M22 48 C22 28 38 22 54 22 C70 22 82 32 82 44 C82 60 66 68 48 68 C32 68 22 60 22 48 Z"
            fill="#FACC15"
            stroke="#FEF08A"
            strokeWidth="2.8"
          />
          <circle cx="20" cy="48" r="5" fill="#EAB308" />
          <circle cx="83" cy="44" r="5" fill="#EAB308" />
          <ellipse cx="46" cy="36" rx="12" ry="5" transform="rotate(-12 46 36)" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );
  }
}
