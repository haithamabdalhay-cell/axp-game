import { useEffect, useMemo, useRef, useState } from 'react';
import type { Participant } from '../types';
import { BrandLogo } from './BrandLogo';
import { playTickSound } from '../utils/sound';

interface NamesWheelProps {
  participants: Participant[];
  targetParticipantId: string | null;
  spinTrigger: number;
  isSpinning: boolean;
  muted: boolean;
  logoUrl: string | null;
  hoverHint: string;
  previewLabel: string;
  onSpinClick?: () => void;
  onComplete: () => void;
}

const SLICE_PALETTE = [
  { fill: '#101829', text: '#FFFFFF' },
  { fill: '#182C4B', text: '#F8DF8E' },
  { fill: '#1B2438', text: '#F1F5F9' },
  { fill: '#2B2312', text: '#F8DF8E' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function formatSliceLabel(name: string, maxChars: number): string {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function formatSliceTwoLines(name: string, maxPerLine: number): string[] {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxPerLine) return [clean];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word.length > maxPerLine ? `${word.slice(0, maxPerLine - 1)}…` : word;
    } else if (`${current} ${word}`.length <= maxPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      if (lines.length === 1) {
        current = word.length > maxPerLine ? `${word.slice(0, maxPerLine - 1)}…` : word;
      } else {
        current = '';
        break;
      }
    }
  }
  if (current && lines.length < 2) {
    lines.push(current);
  }
  return lines;
}

export function NamesWheel({
  participants,
  targetParticipantId,
  spinTrigger,
  isSpinning,
  muted,
  logoUrl,
  hoverHint,
  previewLabel,
  onSpinClick,
  onComplete,
}: NamesWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [inspectedName, setInspectedName] = useState<string | null>(null);
  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastCompletedTriggerRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const slices = useMemo(() => {
    if (participants.length === 0) {
      return [{ id: 'empty', name: 'AXP Group' }];
    }
    if (participants.length === 1) {
      // Duplicate slice visually so SVG arc draws two clean halves
      return [
        { id: `${participants[0].id}-a`, rawId: participants[0].id, name: participants[0].name },
        { id: `${participants[0].id}-b`, rawId: participants[0].id, name: participants[0].name },
      ];
    }
    if (participants.length <= 4) {
      // Repeat pool to 6 slices for balanced visual wheel symmetry
      const expanded: { id: string; rawId: string; name: string }[] = [];
      for (let i = 0; i < 6; i++) {
        const p = participants[i % participants.length];
        expanded.push({ id: `${p.id}-${i}`, rawId: p.id, name: p.name });
      }
      return expanded;
    }
    return participants.map((p) => ({ id: p.id, rawId: p.id, name: p.name }));
  }, [participants]);

  const sliceCount = slices.length;
  const sliceAngle = 360 / sliceCount;

  useEffect(() => {
    if (
      spinTrigger === 0 ||
      spinTrigger === lastCompletedTriggerRef.current ||
      !targetParticipantId ||
      participants.length === 0
    ) {
      return;
    }

    setInspectedName(null);

    const matchingIndices = slices
      .map((s, idx) => ((s as { rawId?: string }).rawId === targetParticipantId || s.id === targetParticipantId ? idx : -1))
      .filter((idx) => idx !== -1);

    const targetIndex =
      matchingIndices.length > 0
        ? matchingIndices[Math.floor(Math.random() * matchingIndices.length)]
        : 0;

    const sliceCenterDeg = targetIndex * sliceAngle + sliceAngle / 2;
    const subtleOffset = (Math.random() - 0.5) * sliceAngle * 0.34;
    const desiredMod = (((360 - (sliceCenterDeg + subtleOffset)) % 360) + 360) % 360;

    const startRot = rotationRef.current;
    const currentMod = ((startRot % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;
    const fullSpins = 10 * 360;
    const endRot = startRot + fullSpins + deltaToTarget;

    const duration = 5600;
    const startTime = performance.now();
    let lastSliceTick = Math.floor(startRot / sliceAngle);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4.2);
      const current = startRot + (endRot - startRot) * eased;

      rotationRef.current = current;
      setRotation(current);

      const currentSliceTick = Math.floor(current / sliceAngle);
      if (currentSliceTick !== lastSliceTick) {
        lastSliceTick = currentSliceTick;
        playTickSound(muted, 0.9 + (1 - t) * 0.25);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        lastCompletedTriggerRef.current = spinTrigger;
        onCompleteRef.current();
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [spinTrigger, targetParticipantId, participants.length, slices, sliceAngle, muted]);

  const cx = 300;
  const cy = 300;
  const radius = 266;
  const useSingleLine = sliceCount > 12;
  const fontSize = sliceCount > 18 ? '11.5' : sliceCount > 12 ? '12.5' : '14.5';
  const maxChars = sliceCount > 18 ? 19 : sliceCount > 12 ? 17 : 15;

  return (
    <div className="relative mx-auto flex w-full max-w-[640px] flex-col items-center justify-center select-none">
      {/* Wheel geometry stays strictly LTR so RTL language mode never mirrors rotation or labels */}
      <div dir="ltr" className="flex w-full flex-col items-center">
        {/* Bold Top Gold Pointer */}
        <div className="relative z-20 -mb-5 flex flex-col items-center">
          <svg width="46" height="50" viewBox="0 0 36 40" fill="none" aria-hidden="true">
            <path
              d="M18 39L3.5 9.5C2.2 6.8 4.1 3.5 7.2 3.5H28.8C31.9 3.5 33.8 6.8 32.5 9.5L18 39Z"
              fill="url(#pointerGoldLg)"
              stroke="#080B12"
              strokeWidth="2.5"
            />
            <circle cx="18" cy="12" r="3.2" fill="#080B12" />
            <defs>
              <linearGradient id="pointerGoldLg" x1="18" y1="3" x2="18" y2="39" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFF0B8" />
                <stop offset="0.5" stopColor="#D4AF37" />
                <stop offset="1" stopColor="#9A7516" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Giant Stage-Scale Wheel Frame */}
        <div className="relative aspect-square w-full max-w-[min(580px,56vh)]">
          <div
            className="pointer-events-none absolute -inset-4 rounded-full opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(212, 175, 55, 0.24) 0%, rgba(212, 175, 55, 0) 70%)',
            }}
          />

          <svg
            viewBox="0 0 600 600"
            className="h-full w-full will-change-transform"
            style={{ transform: `rotate(${rotation}deg)` }}
            onMouseLeave={() => setInspectedName(null)}
          >
            {/* Outer Metallic Gold Rim */}
            <circle cx={cx} cy={cy} r="291" fill="#0C111C" stroke="url(#wheelRimGoldLg)" strokeWidth="9" />
            <circle cx={cx} cy={cy} r="271" fill="none" stroke="rgba(212,175,55,0.45)" strokeWidth="1.8" />

            {/* 32 Brass Rim Studs */}
            {Array.from({ length: 32 }, (_, i) => {
              const pt = polarToCartesian(cx, cy, 281, i * 11.25);
              return (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={i % 2 === 0 ? 3.6 : 2.1}
                  fill={i % 2 === 0 ? '#F3D37A' : 'rgba(212,175,55,0.55)'}
                />
              );
            })}

            {/* Participant Name Slices */}
            {slices.map((slice, idx) => {
              const startAngle = idx * sliceAngle;
              const endAngle = startAngle + sliceAngle;
              const midAngle = startAngle + sliceAngle / 2;
              const theme = SLICE_PALETTE[idx % SLICE_PALETTE.length];
              const pathD = buildSlicePath(cx, cy, radius, startAngle, endAngle);
              const isInspected = !isSpinning && inspectedName === slice.name;

              const textRadius = useSingleLine ? radius * 0.66 : radius * 0.63;
              const textPos = polarToCartesian(cx, cy, textRadius, midAngle);
              const textRotation = midAngle - 90;

              return (
                <g
                  key={slice.id}
                  className={isSpinning ? '' : 'cursor-pointer'}
                  onMouseEnter={() => {
                    if (!isSpinning) setInspectedName(slice.name);
                  }}
                  onClick={() => {
                    if (!isSpinning) {
                      setInspectedName((prev) => (prev === slice.name ? null : slice.name));
                    }
                  }}
                >
                  <title>{slice.name}</title>
                  <path
                    d={pathD}
                    fill={isInspected ? '#263858' : theme.fill}
                    stroke={isInspected ? '#F3D37A' : 'rgba(212, 175, 55, 0.42)'}
                    strokeWidth={isInspected ? '2.5' : '1.4'}
                  />
                  {useSingleLine ? (
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      fill={theme.text}
                      fontSize={fontSize}
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
                    >
                      {formatSliceLabel(slice.name, maxChars)}
                    </text>
                  ) : (
                    (() => {
                      const lines = formatSliceTwoLines(slice.name, maxChars);
                      return (
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          fill={theme.text}
                          fontSize={fontSize}
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
                        >
                          {lines.length === 1 ? (
                            <tspan x={textPos.x} dy="0">
                              {lines[0]}
                            </tspan>
                          ) : (
                            <>
                              <tspan x={textPos.x} dy="-0.58em">
                                {lines[0]}
                              </tspan>
                              <tspan x={textPos.x} dy="1.2em">
                                {lines[1]}
                              </tspan>
                            </>
                          )}
                        </text>
                      );
                    })()
                  )}
                </g>
              );
            })}

            {/* Inner Gold Medallion Ring */}
            <circle cx={cx} cy={cy} r="56" fill="#080B12" stroke="url(#wheelRimGoldLg)" strokeWidth="4.5" />

            <defs>
              <linearGradient id="wheelRimGoldLg" x1="20" y1="20" x2="580" y2="580" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F8E29D" />
                <stop offset="0.45" stopColor="#D4AF37" />
                <stop offset="1" stopColor="#8A6714" />
              </linearGradient>
            </defs>
          </svg>

          {/* Center Brand Medallion (Clickable to spin) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              disabled={isSpinning || participants.length === 0 || !onSpinClick}
              onClick={onSpinClick}
              aria-label="Spin"
              className="pointer-events-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-[#D4AF37]/90 bg-[#080B12] shadow-2xl p-2.5 transition-transform hover:scale-105 active:scale-95 disabled:pointer-events-none"
            >
              <BrandLogo logoUrl={logoUrl} size="hub" className="h-auto w-full max-w-[68px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Clear Full Name Preview Bar on Slice Hover/Tap */}
      <div className="mt-3 min-h-[34px] flex items-center justify-center px-3 text-center">
        {inspectedName && !isSpinning ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#080B12] px-4 py-1.5 text-sm shadow-lg">
            <span className="text-xs font-medium text-[#CBD5E1]">{previewLabel}:</span>
            <span className="font-display font-bold text-[#F3D37A]">{inspectedName}</span>
          </div>
        ) : (
          <p className="text-xs sm:text-[13px] text-[#CBD5E1]/90">{hoverHint}</p>
        )}
      </div>
    </div>
  );
}
