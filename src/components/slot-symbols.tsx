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
  // Jackpot spheres: tier name only ("MINI", "MINOR", "MAJOR")
  const label = isJackpot ? cell.kind : String(Math.round(cell.credits));

  // Tiered sphere palette: Orange = MINI, Blue = MINOR, Green = MAJOR, Yellow-Orange = Credits
  const sphereGradId =
    cell.kind === "MINI"
      ? "topSphereMiniGrad"
      : cell.kind === "MINOR"
        ? "topSphereMinorGrad"
        : cell.kind === "MAJOR"
          ? "topSphereMajorGrad"
          : "topSphereCreditGrad";

  const sphereStroke =
    cell.kind === "MINI"
      ? "#FDBA74"
      : cell.kind === "MINOR"
        ? "#93C5FD"
        : cell.kind === "MAJOR"
          ? "#6EE7B7"
          : "#FEF08A";

  const textFill =
    cell.kind === "MINI"
      ? "url(#textMiniGrad)"
      : cell.kind === "MINOR"
        ? "url(#textMinorGrad)"
        : cell.kind === "MAJOR"
          ? "url(#textMajorGrad)"
          : "#FFFFFF";

  // Horizontal squish (scaleX) keeping font height fixed at 60% of cell height (fontSize=38.5 in 64x64)
  const len = label.length;
  const scaleX = isJackpot
    ? len <= 4
      ? 0.56
      : 0.45
    : len <= 2
      ? 0.84
      : len === 3
        ? 0.65
        : len === 4
          ? 0.5
          : len === 5
            ? 0.4
            : 0.34;

  return (
    <span
      className={`relative inline-flex h-[94%] w-[94%] items-center justify-center rounded-full ${
        locked ? "animate-ball-lock" : ""
      } ${spinning ? "animate-reel-spin" : ""}`}
      aria-label={label}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          {/* Credit Sphere: Yellow glowing sphere with orange bottom tinge */}
          <radialGradient id="topSphereCreditGrad" cx="38%" cy="24%" r="74%">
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

          {/* MINI Sphere: Orange */}
          <radialGradient id="topSphereMiniGrad" cx="36%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#FFF7ED" />
            <stop offset="26%" stopColor="#FDBA74" />
            <stop offset="58%" stopColor="#F97316" />
            <stop offset="85%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </radialGradient>

          {/* MINOR Sphere: Blue */}
          <radialGradient id="topSphereMinorGrad" cx="36%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="26%" stopColor="#93C5FD" />
            <stop offset="58%" stopColor="#3B82F6" />
            <stop offset="85%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>

          {/* MAJOR Sphere: Green */}
          <radialGradient id="topSphereMajorGrad" cx="36%" cy="24%" r="74%">
            <stop offset="0%" stopColor="#ECFDF5" />
            <stop offset="26%" stopColor="#6EE7B7" />
            <stop offset="58%" stopColor="#10B981" />
            <stop offset="85%" stopColor="#047857" />
            <stop offset="100%" stopColor="#064E3B" />
          </radialGradient>

          {/* Jackpot Text Vertical Gradients (userSpaceOnUse for uniform color across all letters) */}
          <linearGradient id="textMiniGrad" gradientUnits="userSpaceOnUse" x1="0" y1="-19" x2="0" y2="19">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="44%" stopColor="#FFEDD5" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <linearGradient id="textMinorGrad" gradientUnits="userSpaceOnUse" x1="0" y1="-19" x2="0" y2="19">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="44%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="textMajorGrad" gradientUnits="userSpaceOnUse" x1="0" y1="-19" x2="0" y2="19">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="44%" stopColor="#D1FAE5" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
          {/* Maroon Metallic 3D Embossed Border Gradient for Numeric Credit Values */}
          <linearGradient id="maroonMetallicBorder" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="20">
            <stop offset="0%" stopColor="#9B1433" />
            <stop offset="35%" stopColor="#801028" />
            <stop offset="72%" stopColor="#5A0A1E" />
            <stop offset="100%" stopColor="#3B0512" />
          </linearGradient>
        </defs>

        {/* Sphere behind text with tiny margin to all 4 cell edges */}
        <circle
          cx="32"
          cy="32"
          r="30"
          fill={`url(#${sphereGradId})`}
          stroke={sphereStroke}
          strokeWidth="2"
        />
        {!isJackpot && (
          <circle cx="32" cy="32" r="29" fill="url(#topSphereOrangeBottom)" />
        )}
        {/* Specular upper gloss */}
        <ellipse
          cx="22.5"
          cy="16.5"
          rx="11.5"
          ry="5.5"
          transform="rotate(-22 22.5 16.5)"
          fill="#FFFFFF"
          opacity="0.62"
        />

        {/* Centered text at 60% of cell height (fontSize=38.5 in 64x64) with scaleX squish */}
        {isJackpot ? (
          /* Jackpot Labels (MINI, MINOR, MAJOR): raised 3D bevel + crisp solid black outer stroke (#000000) */
          <g transform={`translate(32, 33) scale(${scaleX}, 1)`}>
            {/* Deep 3D extrusion bevel */}
            <text
              x="0"
              y="2.8"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill="#000000"
              stroke="#000000"
              strokeWidth="7.8"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
            {/* Mid raised 3D bevel */}
            <text
              x="0"
              y="1.4"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill="#1E293B"
              stroke="#000000"
              strokeWidth="6.6"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
            {/* Front white-to-tier-color gradient face + crisp solid black outer stroke */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill={textFill}
              stroke="#000000"
              strokeWidth="5.4"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
          </g>
        ) : (
          /* Numeric Credit Values: maroon metallic 3D embossed border (#5A0A1E / #801028) around solid white letters */
          <g transform={`translate(32, 33) scale(${scaleX}, 1)`}>
            {/* Deep maroon 3D extrusion layer */}
            <text
              x="0"
              y="2.9"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill="#3B0512"
              stroke="#3B0512"
              strokeWidth="8.2"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
            {/* Mid maroon bevel extrusion layer */}
            <text
              x="0"
              y="1.5"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill="#5A0A1E"
              stroke="#5A0A1E"
              strokeWidth="6.9"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
            {/* Solid white front face + maroon metallic embossed outer stroke */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="38.5"
              fontWeight="900"
              fill="#FFFFFF"
              stroke="url(#maroonMetallicBorder)"
              strokeWidth="5.6"
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ textShadow: "none", WebkitTextStroke: "0px transparent" }}
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              {label}
            </text>
          </g>
        )}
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
            {/* userSpaceOnUse gradients so outer letters (W/D, F/S) match inner letters identically */}
            <linearGradient id="wild3dGold" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="41">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="30%" stopColor="#FDE047" />
              <stop offset="68%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="wild3dSub" gradientUnits="userSpaceOnUse" x1="0" y1="53" x2="0" y2="68">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="32%" stopColor="#FDE047" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            {/* Ground contact shadow rendered strictly behind all lettering */}
            <radialGradient id="wildGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
              <stop offset="62%" stopColor="#000000" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground contact & drop shadow strictly BEHIND all lettering */}
          <g aria-hidden="true">
            <ellipse cx="50" cy="74.5" rx="43" ry="5" fill="url(#wildGroundShadow)" />
            <text
              x="50"
              y="45.5"
              textAnchor="middle"
              textLength="86"
              lengthAdjust="spacingAndGlyphs"
              fontSize="36"
              fontWeight="900"
              fill="#000000"
              stroke="#000000"
              strokeWidth="5"
              strokeLinejoin="round"
              paintOrder="stroke"
              opacity="0.24"
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              WILD
            </text>
            <text
              x="50"
              y="71.2"
              textAnchor="middle"
              textLength="86"
              lengthAdjust="spacingAndGlyphs"
              fontSize="16.5"
              fontWeight="900"
              fill="#000000"
              stroke="#000000"
              strokeWidth="4.2"
              strokeLinejoin="round"
              paintOrder="stroke"
              opacity="0.24"
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              FREE GAMES
            </text>
          </g>

          {/* WILD: 3D beveled extrusion + bright front face (86px width) */}
          <text
            x="50"
            y="43.5"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="36"
            fontWeight="900"
            fill="#451A03"
            stroke="#1C1917"
            strokeWidth="4.2"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            WILD
          </text>
          <text
            x="50"
            y="41"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="36"
            fontWeight="900"
            fill="#92400E"
            stroke="#292524"
            strokeWidth="3.4"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            WILD
          </text>
          <text
            x="50"
            y="38.5"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="36"
            fontWeight="900"
            fill="url(#wild3dGold)"
            stroke="#451A03"
            strokeWidth="2.2"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            WILD
          </text>

          {/* FREE GAMES: 3D beveled extrusion + uniform-color front face (exact same 86px width) */}
          <text
            x="50"
            y="69.5"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="16.5"
            fontWeight="900"
            fill="#451A03"
            stroke="#1C1917"
            strokeWidth="3.4"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            FREE GAMES
          </text>
          <text
            x="50"
            y="67.5"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="16.5"
            fontWeight="900"
            fill="#92400E"
            stroke="#292524"
            strokeWidth="2.8"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            FREE GAMES
          </text>
          <text
            x="50"
            y="65.8"
            textAnchor="middle"
            textLength="86"
            lengthAdjust="spacingAndGlyphs"
            fontSize="16.5"
            fontWeight="900"
            fill="url(#wild3dSub)"
            stroke="#451A03"
            strokeWidth="1.6"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            FREE GAMES
          </text>
        </svg>
      );

    case "GOLD_COIN":
      // Single full-row Bonus Sphere (3 consecutive entries on reel strips form a 3-row stack)
      return (
        <svg
          viewBox="0 0 100 84"
          className={`${className} drop-shadow-[0_2px_4px_rgba(180,83,9,0.42)]`}
          aria-label="Bonus Sphere"
        >
          <defs>
            <radialGradient id="reelSingleSphereGrad" cx="38%" cy="24%" r="74%">
              <stop offset="0%" stopColor="#FFFDE7" />
              <stop offset="28%" stopColor="#FEF08A" />
              <stop offset="60%" stopColor="#FACC15" />
              <stop offset="84%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#C2410C" />
            </radialGradient>
            <linearGradient id="reelSingleSphereOrange" x1="0%" y1="45%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
              <stop offset="65%" stopColor="#F97316" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="42"
            r="39"
            fill="url(#reelSingleSphereGrad)"
            stroke="#FEF08A"
            strokeWidth="2.2"
          />
          <circle cx="50" cy="42" r="37.8" fill="url(#reelSingleSphereOrange)" />
          <ellipse
            cx="37.5"
            cy="24.5"
            rx="14.5"
            ry="7"
            transform="rotate(-22 37.5 24.5)"
            fill="#FFFFFF"
            opacity="0.68"
          />
        </svg>
      );

    case "RED7":
      // Widened/fattened Red 7 interior body + 55% slimmer silver embossed outer border
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Red 7">
          <defs>
            <linearGradient id="red7Grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="30%" stopColor="#EF4444" />
              <stop offset="75%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <linearGradient id="red7SilverBorder" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="28%" stopColor="#E2E8F0" />
              <stop offset="56%" stopColor="#94A3B8" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          {/* Subtle drop shadow behind */}
          <path
            d="M17 12 H86 L86 29 L55 78 H29 L59 29 H17 Z"
            fill="#000000"
            opacity="0.22"
          />
          {/* Slim silver embossed outer border (~55% thinner) around fattened Red 7 body */}
          <path
            d="M15 9 H85 L85 26 L53 76 H27 L58 26 H15 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M15 9 H85 L85 26 L53 76 H27 L58 26 H15 Z"
            fill="url(#red7Grad)"
            stroke="url(#red7SilverBorder)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M15 9 H85 L85 26 L53 76 H27 L58 26 H15 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            strokeLinejoin="round"
            opacity="0.82"
          />
          <path d="M21 15 H78" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.72" />
        </svg>
      );

    case "BLUE7BAR":
      // Standalone Single Bar (thick silver border unchanged) centered BEHIND fattened Blue 7 with 55% slimmer silver border
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Blue 7 with Bar">
          <defs>
            <linearGradient id="blue7Grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="78%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id="blue7SilverBorder" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="28%" stopColor="#E2E8F0" />
              <stop offset="56%" stopColor="#94A3B8" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>

          {/* Identical standalone Single Bar (thick 4px silver border unchanged) BEHIND Blue 7 */}
          <rect
            x="8"
            y="28"
            width="84"
            height="28"
            rx="5"
            fill="url(#blue7SilverBorder)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <rect x="12" y="32" width="76" height="20" rx="2" fill="#000000" />
          <line x1="11.5" y1="29.3" x2="88.5" y2="29.3" stroke="#FFFFFF" strokeWidth="1" opacity="0.88" />
          <text
            x="50"
            y="42.5"
            textAnchor="middle"
            dominantBaseline="central"
            textLength="70"
            lengthAdjust="spacingAndGlyphs"
            fontSize="21.5"
            fontWeight="900"
            fill="#FFFFFF"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            BAR
          </text>

          {/* Fattened Blue 7 IN FRONT covering middle of Bar, with 55% slimmer silver embossed border */}
          <path
            d="M18 10 H85 L85 27 L54 78 H28 L58 27 H18 Z"
            fill="#000000"
            opacity="0.28"
          />
          <path
            d="M16 7 H84 L84 24 L52 76 H26 L57 24 H16 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M16 7 H84 L84 24 L52 76 H26 L57 24 H16 Z"
            fill="url(#blue7Grad)"
            stroke="url(#blue7SilverBorder)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M16 7 H84 L84 24 L52 76 H26 L57 24 H16 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            strokeLinejoin="round"
            opacity="0.82"
          />
          <path d="M22 13 H77" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case "BAR3":
      // 3 identical Single Bars (cavity 76x20) stacked vertically with consolidated 4px silver dividers
      // Total height: 4 + 20 + 4 + 20 + 4 + 20 + 4 = 76 (y=4..80)
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Triple Bar">
          <defs>
            <linearGradient id="silverBevel3" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#E2E8F0" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <rect
            x="8"
            y="4"
            width="84"
            height="76"
            rx="5"
            fill="url(#silverBevel3)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {[8, 32, 56].map((y) => (
            <g key={y}>
              <rect x="12" y={y} width="76" height="20" rx="1.6" fill="#000000" />
              <text
                x="50"
                y={y + 10.5}
                textAnchor="middle"
                dominantBaseline="central"
                textLength="70"
                lengthAdjust="spacingAndGlyphs"
                fontSize="21.5"
                fontWeight="900"
                fill="#FFFFFF"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
              >
                BAR
              </text>
            </g>
          ))}
          {/* Emboss specular highlights on outer top & consolidated 4px shared dividers */}
          <line x1="11.5" y1="5.3" x2="88.5" y2="5.3" stroke="#FFFFFF" strokeWidth="1" opacity="0.88" />
          <line x1="12" y1="29.3" x2="88" y2="29.3" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.8" />
          <line x1="12" y1="53.3" x2="88" y2="53.3" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.8" />
        </svg>
      );

    case "BAR2":
      // 2 identical Single Bars (cavity 76x20) stacked vertically with 1 consolidated 4px silver divider
      // Total height: 4 + 20 + 4 + 20 + 4 = 52 (y=16..68)
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Double Bar">
          <defs>
            <linearGradient id="silverBevel2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#E2E8F0" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <rect
            x="8"
            y="16"
            width="84"
            height="52"
            rx="5"
            fill="url(#silverBevel2)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {[20, 44].map((y) => (
            <g key={y}>
              <rect x="12" y={y} width="76" height="20" rx="1.6" fill="#000000" />
              <text
                x="50"
                y={y + 10.5}
                textAnchor="middle"
                dominantBaseline="central"
                textLength="70"
                lengthAdjust="spacingAndGlyphs"
                fontSize="21.5"
                fontWeight="900"
                fill="#FFFFFF"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
              >
                BAR
              </text>
            </g>
          ))}
          <line x1="11.5" y1="17.3" x2="88.5" y2="17.3" stroke="#FFFFFF" strokeWidth="1" opacity="0.88" />
          <line x1="12" y1="41.3" x2="88" y2="41.3" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.8" />
        </svg>
      );

    case "BAR1":
      // Canonical Single Bar: 4px silver embossed border, 76x20 black cavity, full-interior white BAR lettering
      // Total height: 4 + 20 + 4 = 28 (y=28..56)
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Single Bar">
          <defs>
            <linearGradient id="silverBevel1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#E2E8F0" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <rect
            x="8"
            y="28"
            width="84"
            height="28"
            rx="5"
            fill="url(#silverBevel1)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <rect x="12" y="32" width="76" height="20" rx="2" fill="#000000" />
          <line x1="11.5" y1="29.3" x2="88.5" y2="29.3" stroke="#FFFFFF" strokeWidth="1" opacity="0.88" />
          <text
            x="50"
            y="42.5"
            textAnchor="middle"
            dominantBaseline="central"
            textLength="70"
            lengthAdjust="spacingAndGlyphs"
            fontSize="21.5"
            fontWeight="900"
            fill="#FFFFFF"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            BAR
          </text>
        </svg>
      );

    case "WATERMELON":
      // Half of a watermelon turned at a 45-degree angle from its profile view
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Watermelon">
          <defs>
            <linearGradient id="melonRindGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="55%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
            <radialGradient id="melonFleshGrad" cx="46%" cy="44%" r="60%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          {/* Half watermelon rotated 45 deg in 3/4 profile showing dome rind + angled cut face */}
          <g transform="rotate(-22 50 44)">
            {/* Curved green outer dome (profile back/bottom) */}
            <path
              d="M14 48 C14 70 32 76 54 74 C76 72 88 58 88 38 C88 26 78 18 64 18 L14 48 Z"
              fill="url(#melonRindGrad)"
              stroke="#052E16"
              strokeWidth="2.2"
            />
            {/* Dark green rind stripes */}
            <path d="M26 66 Q38 62 46 72" stroke="#052E16" strokeWidth="3.2" fill="none" opacity="0.55" strokeLinecap="round" />
            <path d="M52 72 Q64 62 74 63" stroke="#052E16" strokeWidth="3.2" fill="none" opacity="0.55" strokeLinecap="round" />
            <path d="M72 58 Q81 48 86 44" stroke="#052E16" strokeWidth="2.8" fill="none" opacity="0.5" strokeLinecap="round" />

            {/* White inner rind lip (elliptical cut face turned 45 degrees from profile) */}
            <ellipse
              cx="48"
              cy="39"
              rx="35"
              ry="20"
              fill="#ECFDF5"
              stroke="#15803D"
              strokeWidth="2.4"
            />
            {/* Juicy red interior flesh */}
            <ellipse cx="48" cy="39" rx="30.5" ry="16.2" fill="url(#melonFleshGrad)" />
            {/* Subtle glossy flesh highlight */}
            <ellipse cx="38" cy="33" rx="13" ry="4.5" fill="#FDA4AF" opacity="0.38" />
            {/* Black teardrop seeds arranged inside the red flesh */}
            <ellipse cx="32" cy="36" rx="2.4" ry="1.4" transform="rotate(-20 32 36)" fill="#111827" />
            <ellipse cx="42" cy="31" rx="2.4" ry="1.4" transform="rotate(8 42 31)" fill="#111827" />
            <ellipse cx="55" cy="31" rx="2.4" ry="1.4" transform="rotate(24 55 31)" fill="#111827" />
            <ellipse cx="66" cy="37" rx="2.4" ry="1.4" transform="rotate(35 66 37)" fill="#111827" />
            <ellipse cx="37" cy="45" rx="2.4" ry="1.4" transform="rotate(18 37 45)" fill="#111827" />
            <ellipse cx="50" cy="47" rx="2.4" ry="1.4" transform="rotate(-5 50 47)" fill="#111827" />
            <ellipse cx="61" cy="44" rx="2.4" ry="1.4" transform="rotate(-28 61 44)" fill="#111827" />
            <ellipse cx="48" cy="39" rx="2.2" ry="1.3" fill="#111827" />
          </g>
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
      // Replaced Lemon with a lush bunch of Blue Grapes (3x=5, 4x=15, 5x=50)
      return (
        <svg viewBox="0 0 100 84" className={className} aria-label="Blue Grapes">
          <defs>
            <radialGradient id="blueGrapeGrad" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="35%" stopColor="#3B82F6" />
              <stop offset="75%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
          </defs>
          {/* Vine stem & green leaf */}
          <path
            d="M50 8 Q51 16 50 24"
            stroke="#78350F"
            strokeWidth="3.6"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M50 15 Q63 8 71 15 Q64 24 50 19 Z"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="1.4"
          />
          <path
            d="M50 17 Q37 11 31 18 Q38 24 50 20 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="1.2"
          />
          {/* Layered triangular cluster of glossy blue grapes */}
          {[
            // Top row (4 grapes)
            [33, 30], [44.5, 29], [55.5, 29], [67, 30],
            // Second row (3 grapes)
            [38.5, 41], [50, 40.5], [61.5, 41],
            // Third row (3 grapes)
            [40, 52.5], [50, 53], [60, 52.5],
            // Fourth row (2 grapes)
            [45, 63], [55, 63],
            // Tip grape (1 grape)
            [50, 72],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r="8.4"
                fill="url(#blueGrapeGrad)"
                stroke="#172554"
                strokeWidth="1.3"
              />
              <ellipse
                cx={cx - 2.6}
                cy={cy - 3}
                rx="2.6"
                ry="1.6"
                transform={`rotate(-25 ${cx - 2.6} ${cy - 3})`}
                fill="#EFF6FF"
                opacity="0.7"
              />
            </g>
          ))}
        </svg>
      );
  }
}
