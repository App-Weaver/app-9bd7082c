"use client";

import React from "react";
import {
  formatCredits,
  getMiniCredits,
  getMinorCredits,
  type DenomCents,
  type SymbolId,
  type TopPrizeCell,
} from "@/lib/slot-engine";

export function GoldBallPrizeIcon({
  cell,
  denomCents,
  majorCents,
  locked = false,
  spinning = false,
}: {
  cell: TopPrizeCell;
  denomCents: DenomCents;
  majorCents: number;
  locked?: boolean;
  spinning?: boolean;
}) {
  const isJackpot = cell.kind === "MINI" || cell.kind === "MINOR" || cell.kind === "MAJOR";
  const creditsNum =
    cell.kind === "MAJOR"
      ? Math.round(majorCents / denomCents)
      : cell.kind === "MINOR"
        ? getMinorCredits()
        : cell.kind === "MINI"
          ? getMiniCredits()
          : cell.credits;

  const creditsText = formatCredits(creditsNum);
  const rimStroke =
    cell.kind === "MAJOR"
      ? "#60A5FA"
      : cell.kind === "MINOR"
        ? "#34D399"
        : cell.kind === "MINI"
          ? "#FDE047"
          : "#FEF08A";

  const mainFontSize =
    creditsText.length >= 6 ? 11.5 : creditsText.length >= 5 ? 13 : creditsText.length >= 4 ? 15 : 18;

  return (
    <span
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full sm:h-12 sm:w-12 ${
        locked ? "animate-ball-lock" : ""
      } ${spinning ? "animate-reel-spin" : ""}`}
      aria-label={isJackpot ? `${cell.kind} ${creditsText} credits` : `${creditsText} credits`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_2px_5px_rgba(0,0,0,0.75)]">
        <defs>
          <radialGradient id="topGoldBallGrad" cx="32%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="28%" stopColor="#FDE047" />
            <stop offset="70%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="url(#topGoldBallGrad)"
          stroke={rimStroke}
          strokeWidth={isJackpot ? "3.4" : "2.4"}
        />
        <ellipse
          cx="23"
          cy="18"
          rx="10"
          ry="5"
          transform="rotate(-24 23 18)"
          fill="#FFFFFF"
          opacity="0.55"
        />
        {isJackpot ? (
          <>
            <text
              x="32"
              y="28"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="900"
              fill={cell.kind === "MAJOR" ? "#1E3A8A" : cell.kind === "MINOR" ? "#064E3B" : "#451A03"}
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {cell.kind}
            </text>
            <text
              x="32"
              y="43"
              textAnchor="middle"
              fontSize={creditsText.length >= 6 ? "9.5" : "11"}
              fontWeight="900"
              fill="#451A03"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {creditsText}
            </text>
          </>
        ) : (
          <>
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fontSize={mainFontSize}
              fontWeight="900"
              fill="#451A03"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {creditsText}
            </text>
            <text
              x="32"
              y="48"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="900"
              fill="#78350F"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              CR
            </text>
          </>
        )}
      </svg>
    </span>
  );
}

export function GoldBallBadge({
  size = "md",
  locked = false,
  isWildBonus = false,
}: {
  size?: "sm" | "md" | "lg";
  locked?: boolean;
  isWildBonus?: boolean;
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
      aria-label={isWildBonus ? "Wild Gold Ball" : "Gold Ball"}
    >
      <svg viewBox="0 0 48 48" className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]">
        <defs>
          <radialGradient id="goldBallGrad" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="28%" stopColor="#FDE047" />
            <stop offset="68%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="url(#goldBallGrad)" stroke="#FEF08A" strokeWidth="2.4" />
        <ellipse cx="17" cy="15" rx="7" ry="4" transform="rotate(-24 17 15)" fill="#FFFFFF" opacity="0.65" />
        <circle cx="32" cy="33" r="2.2" fill="#FEF08A" opacity="0.6" />
        <text
          x="24"
          y="29"
          textAnchor="middle"
          fontSize={isWildBonus ? "12" : "18"}
          fontWeight="900"
          fill="#451A03"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          {isWildBonus ? "W$" : "$"}
        </text>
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
        <svg viewBox="0 0 100 84" className={className} aria-label="WILD">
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
          <polygon
            points="50,4 94,42 50,80 6,42"
            fill="url(#wildEmerald)"
            stroke="url(#wildGold)"
            strokeWidth="5"
          />
          <polygon
            points="50,12 84,42 50,72 16,42"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.5"
            opacity="0.7"
          />
          <text
            x="50"
            y="49"
            textAnchor="middle"
            fontSize="24"
            fontWeight="900"
            letterSpacing="1"
            fill="url(#wildGold)"
            stroke="#291502"
            strokeWidth="1.2"
          >
            WILD
          </text>
          <circle cx="50" cy="18" r="2.8" fill="#FEF08A" />
          <circle cx="50" cy="66" r="2.8" fill="#FEF08A" />
        </svg>
      );

    case "GOLD_COIN":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Golden Coin">
          <defs>
            <radialGradient id="coinFaceGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="28%" stopColor="#FDE047" />
              <stop offset="68%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
            <linearGradient id="coinRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          {/* Outer milled gold coin rim */}
          <circle
            cx="50"
            cy="42"
            r="34"
            fill="url(#coinRimGrad)"
            stroke="#FEF08A"
            strokeWidth="3"
          />
          {/* Inner embossed face */}
          <circle
            cx="50"
            cy="42"
            r="27"
            fill="url(#coinFaceGrad)"
            stroke="#92400E"
            strokeWidth="2"
          />
          <circle
            cx="50"
            cy="42"
            r="23"
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
            opacity="0.75"
          />
          {/* Specular gloss highlight */}
          <ellipse
            cx="39"
            cy="28"
            rx="11"
            ry="5.5"
            transform="rotate(-24 39 28)"
            fill="#FFFFFF"
            opacity="0.55"
          />
          {/* Embossed Dollar Emblem */}
          <text
            x="50"
            y="53"
            textAnchor="middle"
            fontSize="32"
            fontWeight="900"
            fill="#451A03"
            stroke="#FEF08A"
            strokeWidth="0.9"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            $
          </text>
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

    case "GRAPES":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Grapes">
          <path d="M50 10 Q56 18 50 24" stroke="#65A30D" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="60" cy="17" rx="10" ry="5" transform="rotate(-22 60 17)" fill="#22C55E" />
          {[
            [36, 30],
            [50, 29],
            [64, 30],
            [42, 43],
            [58, 43],
            [50, 56],
            [50, 68],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="10.5" fill="#7E22CE" stroke="#D8B4FE" strokeWidth="1.5" />
              <circle cx={cx - 3} cy={cy - 3} r="2.8" fill="#F3E8FF" opacity="0.65" />
            </g>
          ))}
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

    case "CHERRIES":
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Cherries">
          <path d="M36 46 Q46 22 56 14" stroke="#65A30D" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M64 52 Q62 28 56 14" stroke="#65A30D" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <ellipse cx="67" cy="18" rx="10" ry="5" transform="rotate(18 67 18)" fill="#22C55E" />
          <circle cx="35" cy="54" r="16" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.2" />
          <circle cx="64" cy="58" r="16" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="2.2" />
          <ellipse cx="29" cy="48" rx="4" ry="6" transform="rotate(-20 29 48)" fill="#FFFFFF" opacity="0.55" />
          <ellipse cx="58" cy="52" rx="4" ry="6" transform="rotate(-20 58 52)" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );
  }
}
