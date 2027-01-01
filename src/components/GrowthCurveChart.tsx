import { useMemo, useState } from 'react';
import {
  kgToLbs,
  roundTo,
  type GrowthPoint,
  type WeightUnit,
} from '../utils/calculator';

interface GrowthCurveChartProps {
  points: GrowthPoint[];
  markerMonth: number;
  currentWeightKg: number;
  maturityMonths: number;
  breedName: string;
  unit: WeightUnit;
  isAdultMode: boolean;
}

export function GrowthCurveChart({
  points,
  markerMonth,
  currentWeightKg,
  maturityMonths,
  breedName,
  unit,
  isAdultMode,
}: GrowthCurveChartProps) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const width = 680;
  const height = 264;
  const pad = { top: 24, right: 26, bottom: 38, left: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const displayVal = (kg: number) => (unit === 'lbs' ? roundTo(kgToLbs(kg), 1) : roundTo(kg, 1));
  const unitLabel = unit === 'lbs' ? 'lbs' : 'kg';

  const { maxVal, yTicks } = useMemo(() => {
    const rawMax = Math.max(
      ...points.map((p) => p.maxKg),
      currentWeightKg
    );
    const converted = unit === 'lbs' ? kgToLbs(rawMax) : rawMax;
    const ceiling = Math.ceil((converted * 1.12) / 5) * 5;
    const safeMax = Math.max(10, ceiling);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(safeMax * t));
    return { maxVal: safeMax, yTicks: ticks };
  }, [points, currentWeightKg, unit]);

  const xScale = (month: number) => pad.left + ((month - 2) / 22) * plotW;
  const yScale = (val: number) => pad.top + plotH - (val / maxVal) * plotH;

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const upper = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(p.month).toFixed(1)},${yScale(displayVal(p.maxKg)).toFixed(1)}`)
      .join(' ');
    const lower = [...points]
      .reverse()
      .map((p) => `L${xScale(p.month).toFixed(1)},${yScale(displayVal(p.minKg)).toFixed(1)}`)
      .join(' ');
    return `${upper} ${lower} Z`;
  }, [points, unit, maxVal]);

  const midLinePath = useMemo(() => {
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(p.month).toFixed(1)},${yScale(displayVal(p.midKg)).toFixed(1)}`)
      .join(' ');
  }, [points, unit, maxVal]);

  const xTicks = [2, 6, 10, 14, 18, 22, 24];

  const userX = xScale(markerMonth);
  const userY = yScale(displayVal(currentWeightKg));

  const maturityX = xScale(Math.max(2, Math.min(24, maturityMonths)));

  const activePoint = useMemo(() => {
    if (hoveredMonth === null) return null;
    return points.reduce((best, curr) =>
      Math.abs(curr.month - hoveredMonth) < Math.abs(best.month - hoveredMonth)
        ? curr
        : best
    );
  }, [hoveredMonth, points]);

  return (
    <section
      id="growth-curve"
      aria-labelledby="growth-curve-heading"
      className="bg-[#121216] border border-[#232329] rounded-[4px] p-5 sm:p-6 scroll-mt-20"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#FF8A00] border border-[#FF8A00]/40 px-1.5 py-0.5 rounded-[2px]">
              SPEC
            </span>
            <h2
              id="growth-curve-heading"
              className="font-display text-base sm:text-lg font-semibold tracking-wide text-[#F5F5F7]"
            >
              Projected Growth Curve (2–24 Months)
            </h2>
          </div>
          <p className="text-xs text-[#71717A] mt-1">
            {breedName} expected healthy lean corridor · Mature frame ~{maturityMonths} mo
          </p>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono text-[#A1A1AA]">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="inline-block w-3 h-2 bg-[#FF8A00]/20 border border-[#FF8A00]/60" aria-hidden="true" />
            Range
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="inline-block w-3 border-t-2 border-dashed border-[#A1A1AA]" aria-hidden="true" />
            Median
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="inline-block w-2.5 h-2.5 rotate-45 bg-[#FF8A00]" aria-hidden="true" />
            Your Dog
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Projected growth curve for ${breedName} from 2 to 24 months, showing your dog at ${displayVal(currentWeightKg)} ${unitLabel} at ${markerMonth} months`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoveredMonth(null)}
        >
          {/* Horizontal gridlines & Y ticks */}
          {yTicks.map((tick) => {
            const y = yScale(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#1E1E24"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#71717A] text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Y axis unit label */}
          <text
            x={pad.left - 10}
            y={pad.top - 10}
            textAnchor="end"
            className="fill-[#A1A1AA] text-[10px] font-mono uppercase"
          >
            {unitLabel}
          </text>

          {/* Maturity vertical reference */}
          <line
            x1={maturityX}
            y1={pad.top}
            x2={maturityX}
            y2={pad.top + plotH}
            stroke="#32323B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={Math.min(width - pad.right - 2, maturityX - 4)}
            y={pad.top + 10}
            textAnchor="end"
            className="fill-[#71717A] text-[9.5px] font-mono uppercase"
          >
            Maturity {maturityMonths}m
          </text>

          {/* Healthy band corridor */}
          <path d={areaPath} fill="#FF8A00" fillOpacity="0.14" stroke="#FF8A00" strokeOpacity="0.45" strokeWidth="1" />

          {/* Median growth curve */}
          <path
            d={midLinePath}
            fill="none"
            stroke="#D4D4D8"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />

          {/* X axis baseline & ticks */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={width - pad.right}
            y2={pad.top + plotH}
            stroke="#2E2E36"
            strokeWidth="1"
          />
          {xTicks.map((m) => (
            <g key={m}>
              <line
                x1={xScale(m)}
                y1={pad.top + plotH}
                x2={xScale(m)}
                y2={pad.top + plotH + 5}
                stroke="#32323B"
                strokeWidth="1"
              />
              <text
                x={xScale(m)}
                y={pad.top + plotH + 19}
                textAnchor="middle"
                className="fill-[#71717A] text-[10px] font-mono"
              >
                {m}m
              </text>
            </g>
          ))}
          <text
            x={pad.left + plotW / 2}
            y={height - 4}
            textAnchor="middle"
            className="fill-[#71717A] text-[10px] font-mono uppercase tracking-wider"
          >
            Age (Months)
          </text>

          {/* Hover crosshair */}
          {activePoint && (
            <g>
              <line
                x1={xScale(activePoint.month)}
                y1={pad.top}
                x2={xScale(activePoint.month)}
                y2={pad.top + plotH}
                stroke="#FF8A00"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
              <circle
                cx={xScale(activePoint.month)}
                cy={yScale(displayVal(activePoint.midKg))}
                r="4"
                fill="#121216"
                stroke="#F5F5F7"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Interactive hit targets for every month point */}
          {points.map((p) => (
            <rect
              key={p.month}
              x={xScale(p.month) - 16}
              y={pad.top}
              width="32"
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoveredMonth(p.month)}
              onFocus={() => setHoveredMonth(p.month)}
              onClick={() => setHoveredMonth(p.month)}
            />
          ))}

          {/* User's dog crosshair marker */}
          <g>
            <line
              x1={userX}
              y1={userY}
              x2={userX}
              y2={pad.top + plotH}
              stroke="#FF8A00"
              strokeWidth="1"
              strokeOpacity="0.45"
              strokeDasharray="2 3"
            />
            <circle
              cx={userX}
              cy={userY}
              r="10"
              fill="#FF8A00"
              fillOpacity="0.2"
            />
            <rect
              x={userX - 5}
              y={userY - 5}
              width="10"
              height="10"
              fill="#FF8A00"
              stroke="#08080A"
              strokeWidth="1.5"
              transform={`rotate(45 ${userX} ${userY})`}
            />
            {(() => {
              const labelText = `${displayVal(currentWeightKg)} ${unitLabel}${
                isAdultMode ? ' (Adult)' : ` @ ${markerMonth}m`
              }`;
              const boxW = Math.max(84, labelText.length * 6.8 + 14);
              const boxH = 20;
              const placeLeft = userX > width - 140;
              const placeBelow = userY < pad.top + 36;
              const boxX = placeLeft ? userX - boxW - 10 : userX + 10;
              const boxY = placeBelow ? userY + 10 : userY - boxH - 8;
              return (
                <g>
                  <rect
                    x={boxX}
                    y={boxY}
                    width={boxW}
                    height={boxH}
                    rx="2"
                    fill="#0C0C10"
                    fillOpacity="0.96"
                    stroke="#FF8A00"
                    strokeOpacity="0.7"
                    strokeWidth="1"
                  />
                  <text
                    x={boxX + boxW / 2}
                    y={boxY + 13.5}
                    textAnchor="middle"
                    className="fill-[#F5F5F7] text-[10px] font-mono font-semibold"
                  >
                    {labelText}
                  </text>
                </g>
              );
            })()}
          </g>
        </svg>

        {/* Compact inline telemetry readout strip under chart */}
        <div className="mt-3 pt-3 border-t border-[#1E1E24] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          {activePoint ? (
            <>
              <span className="text-[#A1A1AA]">
                Probe: <strong className="text-[#F5F5F7]">Month {activePoint.month}</strong>
              </span>
              <span className="text-[#A1A1AA] tabular-nums">
                Target Range:{' '}
                <strong className="text-[#FF8A00]">
                  {displayVal(activePoint.minKg)}–{displayVal(activePoint.maxKg)} {unitLabel}
                </strong>{' '}
                · Median {displayVal(activePoint.midKg)} {unitLabel}
              </span>
            </>
          ) : (
            <>
              <span className="text-[#71717A]">
                Hover or tap any month along the curve to inspect target weights.
              </span>
              <span className="text-[#A1A1AA] tabular-nums">
                6m Est:{' '}
                <strong className="text-[#F5F5F7]">
                  {displayVal(points.find((p) => p.month === 6)?.midKg ?? 0)} {unitLabel}
                </strong>{' '}
                · 24m:{' '}
                <strong className="text-[#F5F5F7]">
                  {displayVal(points[points.length - 1]?.midKg ?? 0)} {unitLabel}
                </strong>
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
