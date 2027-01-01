import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  kgToLbs,
  roundTo,
  type LeanEvaluation,
  type WeightUnit,
} from '../utils/calculator';

interface LeanIndexGaugeProps {
  lean: LeanEvaluation;
  currentWeightKg: number;
  unit: WeightUnit;
}

export function LeanIndexGauge({
  lean,
  currentWeightKg,
  unit,
}: LeanIndexGaugeProps) {
  const fmt = (kg: number) =>
    unit === 'lbs'
      ? `${roundTo(kgToLbs(kg), 1)} lbs`
      : `${roundTo(kg, 1)} kg`;

  const isIdeal =
    lean.status === 'Ideal Sighthound Lean' || lean.status === 'Ideal Lean';
  const isUnder = lean.status === 'Underweight';

  const statusTone = isIdeal
    ? 'text-[#FF8A00]'
    : isUnder
    ? 'text-[#60A5FA]'
    : 'text-[#F87171]';

  const StatusIcon = isIdeal
    ? CheckCircle2
    : isUnder
    ? Info
    : AlertTriangle;

  const deltaSign = lean.deltaPercent > 0 ? '+' : '';

  return (
    <section
      aria-labelledby="lean-index-heading"
      className="bg-[#121216] border border-[#232329] rounded-[4px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <h2
            id="lean-index-heading"
            className="font-display text-base font-semibold tracking-wide text-[#F5F5F7]"
          >
            Lean Index Gauge
          </h2>
          <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
            Target {fmt(lean.targetMinKg)}–{fmt(lean.targetMaxKg)}
          </span>
        </div>

        <div className={`flex items-center gap-1.5 text-xs font-mono font-semibold ${statusTone}`}>
          <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{lean.status}</span>
        </div>
      </div>

      {/* Telemetry gauge rail */}
      <div className="relative pt-2 pb-6">
        <div className="h-3 w-full rounded-[2px] overflow-hidden grid grid-cols-3 border border-[#232329]">
          <div className="bg-[#1D3557]/70 border-r border-[#08080A]" />
          <div className="bg-[#FF8A00]/35 border-r border-[#08080A]" />
          <div className="bg-[#5C1E1E]/70" />
        </div>

        {/* Needle indicator */}
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-transform duration-200 ease-out"
          style={{ left: `${lean.gaugePercent}%` }}
        >
          <div className="w-1 h-7 bg-[#F5F5F7] rounded-[1px] shadow-[0_0_10px_rgba(255,138,0,0.65)]" />
        </div>

        {/* Zone labels */}
        <div className="grid grid-cols-3 text-[11px] font-mono mt-2.5">
          <span className="text-[#93C5FD] text-left">Underweight</span>
          <span className="text-[#FF8A00] text-center font-medium">Ideal Lean</span>
          <span className="text-[#FCA5A5] text-right">Overweight</span>
        </div>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-4 gap-y-1.5 pt-3 border-t border-[#1E1E24] text-xs">
        <p className="text-[#A1A1AA] leading-relaxed">
          {lean.summary}
        </p>
        <div className="font-mono text-[#D4D4D8] tabular-nums whitespace-nowrap shrink-0">
          {fmt(currentWeightKg)}{' '}
          <span className="text-[#71717A]">
            ({deltaSign}
            {lean.deltaPercent}% vs mid)
          </span>
        </div>
      </div>
    </section>
  );
}
