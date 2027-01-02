import { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { AdBanner } from './components/AdBanner';
import { BreedPhotoCard } from './components/BreedPhotoCard';
import { BreedSelector } from './components/BreedSelector';
import { CareMatrix } from './components/CareMatrix';
import { FaqAccordion } from './components/FaqAccordion';
import { GrowthCurveChart } from './components/GrowthCurveChart';
import { LeanIndexGauge } from './components/LeanIndexGauge';
import {
  BREED_GROUP_SUMMARIES,
  SIGHTHOUND_BREEDS,
  type SighthoundBreed,
} from './data/breeds';
import {
  ACTIVITY_SPECS,
  FUEL_SPECS,
  calculateFeeding,
  growthFractionAtMonth,
  kgToLbs,
  lbsToKg,
  roundTo,
  type ActivityMode,
  type AgeMode,
  type FuelType,
  type Sex,
  type WeightUnit,
} from './utils/calculator';

const HERO_IMAGE = '/src/assets/images/sighthound_hero_royal_1798793133748.jpg';

const DEFAULT_BREED = SIGHTHOUND_BREEDS[0]; // Rampur Hound
const DEFAULT_WEIGHT_KG = 29;

export default function App() {
  const [selectedBreed, setSelectedBreed] = useState<SighthoundBreed>(DEFAULT_BREED);
  const [sex, setSex] = useState<Sex>('male');
  const [ageMode, setAgeMode] = useState<AgeMode>('adult');
  const [puppyMonths, setPuppyMonths] = useState<number>(6);
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [weightKg, setWeightKg] = useState<number>(DEFAULT_WEIGHT_KG);
  const [weightInput, setWeightInput] = useState<string>(String(DEFAULT_WEIGHT_KG));
  const [activity, setActivity] = useState<ActivityMode>('sprint');
  const [fuelType, setFuelType] = useState<FuelType>('kibble');
  const [kcalPer100g, setKcalPer100g] = useState<number>(
    FUEL_SPECS.kibble.defaultKcalPer100g
  );
  const [kcalInput, setKcalInput] = useState<string>(
    String(FUEL_SPECS.kibble.defaultKcalPer100g)
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const syncWeightFromKg = (nextKg: number, targetUnit: WeightUnit = unit) => {
    const safeKg = Math.max(0.5, Math.min(120, nextKg));
    setWeightKg(safeKg);
    const display = targetUnit === 'lbs' ? roundTo(kgToLbs(safeKg), 1) : roundTo(safeKg, 1);
    setWeightInput(String(display));
  };

  const getSuggestedWeightKg = (
    breed: SighthoundBreed,
    nextSex: Sex,
    nextAgeMode: AgeMode,
    nextPuppyMonths: number
  ) => {
    const [minKg, maxKg] = nextSex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
    const adultMid = (minKg + maxKg) / 2;
    if (nextAgeMode === 'puppy') {
      return roundTo(adultMid * growthFractionAtMonth(nextPuppyMonths, breed.maturityMonths), 1);
    }
    return roundTo(adultMid, 1);
  };

  const handleSelectBreed = (breed: SighthoundBreed) => {
    setSelectedBreed(breed);
    syncWeightFromKg(getSuggestedWeightKg(breed, sex, ageMode, puppyMonths));
  };

  const handleSexChange = (nextSex: Sex) => {
    setSex(nextSex);
    syncWeightFromKg(getSuggestedWeightKg(selectedBreed, nextSex, ageMode, puppyMonths));
  };

  const handleAgeModeChange = (nextMode: AgeMode) => {
    setAgeMode(nextMode);
    syncWeightFromKg(getSuggestedWeightKg(selectedBreed, sex, nextMode, puppyMonths));
  };

  const handlePuppyMonthChange = (months: number) => {
    setPuppyMonths(months);
    syncWeightFromKg(getSuggestedWeightKg(selectedBreed, sex, 'puppy', months));
  };

  const handleUnitChange = (nextUnit: WeightUnit) => {
    if (nextUnit === unit) return;
    setUnit(nextUnit);
    const display = nextUnit === 'lbs' ? roundTo(kgToLbs(weightKg), 1) : roundTo(weightKg, 1);
    setWeightInput(String(display));
  };

  const handleWeightInputChange = (raw: string) => {
    setWeightInput(raw);
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      const nextKg = unit === 'lbs' ? lbsToKg(parsed) : parsed;
      setWeightKg(Math.max(0.5, Math.min(120, nextKg)));
    }
  };

  const handleFuelTypeChange = (nextFuel: FuelType) => {
    setFuelType(nextFuel);
    const defaultKcal = FUEL_SPECS[nextFuel].defaultKcalPer100g;
    setKcalPer100g(defaultKcal);
    setKcalInput(String(defaultKcal));
  };

  const handleKcalInputChange = (raw: string) => {
    setKcalInput(raw);
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed >= 50 && parsed <= 650) {
      setKcalPer100g(parsed);
    }
  };

  const handleReset = () => {
    setSelectedBreed(DEFAULT_BREED);
    setSex('male');
    setAgeMode('adult');
    setPuppyMonths(6);
    setUnit('kg');
    setWeightKg(DEFAULT_WEIGHT_KG);
    setWeightInput(String(DEFAULT_WEIGHT_KG));
    setActivity('sprint');
    setFuelType('kibble');
    setKcalPer100g(FUEL_SPECS.kibble.defaultKcalPer100g);
    setKcalInput(String(FUEL_SPECS.kibble.defaultKcalPer100g));
  };

  const result = useMemo(
    () =>
      calculateFeeding({
        breed: selectedBreed,
        sex,
        ageMode,
        puppyMonths,
        weightKg,
        activity,
        fuelType,
        kcalPer100g,
      }),
    [selectedBreed, sex, ageMode, puppyMonths, weightKg, activity, fuelType, kcalPer100g]
  );

  const weightIsInvalid = weightInput.trim() === '' || Number.isNaN(parseFloat(weightInput)) || parseFloat(weightInput) <= 0;
  const kcalIsInvalid = kcalInput.trim() === '' || Number.isNaN(parseFloat(kcalInput)) || parseFloat(kcalInput) < 50 || parseFloat(kcalInput) > 650;

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F5F5F7] flex flex-col">
      {/* Top Navigation Bar — strict 3-zone contract */}
      <header className="sticky top-0 z-50 h-14 sm:h-16 bg-[#08080A]/90 backdrop-blur-md border-b border-[#1E1E24]">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-bold tracking-[0.04em] text-[#F5F5F7] whitespace-nowrap shrink-0"
          >
            Dogs<span className="text-[#FF8A00]">Calc</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
          >
            <a
              href="#calculator"
              className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#growth-curve"
              className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0"
            >
              Growth Curve
            </a>
            <a
              href="#care-matrix"
              className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0"
            >
              Care Matrix
            </a>
            <a
              href="#faq"
              className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[38px] px-3.5 sm:px-4 py-2 text-xs font-mono font-medium uppercase tracking-[0.08em] text-[#F5F5F7] bg-[#17171C] hover:bg-[#232329] border border-[#32323B] rounded-[3px] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
            <span>Reset Specs</span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 space-y-12 sm:space-y-16">
        {/* Compact Flagship Hero Header */}
        <section className="relative overflow-hidden bg-[#0D0D11] border border-[#232329] rounded-[4px] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-center relative z-10">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] sm:text-[11px] font-mono tracking-[0.14em] uppercase text-[#A1A1AA] mb-3">
              <span className="text-[#FF8A00] whitespace-nowrap">Precision Nutrition</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#32323B]">·</span>
              <span className="whitespace-nowrap">{SIGHTHOUND_BREEDS.length} Breeds · {BREED_GROUP_SUMMARIES.length} Groups</span>
              <span aria-hidden="true" className="text-[#32323B]">·</span>
              <span className="whitespace-nowrap">100% Local</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.08] text-[#F5F5F7] [text-wrap:balance]">
              Sighthound Feeding &amp; Growth Calculator
            </h1>

            <p className="mt-3 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed max-w-2xl">
              Veterinary RER calorie targets, daily gram and cup portions, lean body calibration, and 2–24 month growth curves for all 32 global sighthounds plus major dog breed groups worldwide.
            </p>
          </div>

          <div className="lg:col-span-5 relative min-h-[175px] sm:min-h-[210px] lg:min-h-full bg-[#08080A] overflow-hidden">
            {!heroImgFailed ? (
              <>
                <img
                  src={HERO_IMAGE}
                  alt="Regal black sighthound portrait on dark marble floor under warm antique gold rim lighting"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-[50%_24%] brightness-[0.98] contrast-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0D0D11] via-[#0D0D11]/20 to-transparent hidden lg:block"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0D0D11] via-transparent to-transparent lg:hidden"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(8,8,10,0.55)_100%)]"
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#08080A] border-l border-[#1E1E24] p-6">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717A]">
                  Aerodynamic Lean Anatomy
                </span>
              </div>
            )}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4A24C]/55 to-transparent"
          />
        </section>

        {/* Primary Interactive Calculator & Telemetry Split Console */}
        <div className="space-y-5">
        <section
          id="calculator"
          aria-label="Sighthound feeding calculator and results dashboard"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start scroll-mt-20"
        >
          {/* Left Column: Precision Parameter Controls */}
          <div className="lg:col-span-5 bg-[#121216] border border-[#232329] rounded-[4px] p-5 sm:p-6 space-y-6">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#1E1E24]">
              <h2 className="font-display text-base font-semibold tracking-wide text-[#F5F5F7]">
                Subject Parameters
              </h2>
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#A1A1AA] border border-[#32323B] px-1.5 py-0.5 rounded-[2px]">
                SPEC
              </span>
            </div>

            {/* 1. Searchable Breed Selector */}
            <BreedSelector
              selectedBreed={selectedBreed}
              onSelect={handleSelectBreed}
              sex={sex}
              unit={unit}
            />

            {/* 2. Sex Toggle */}
            <div>
              <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA] mb-2">
                Sex
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0E0E12] border border-[#232329] rounded-[4px]">
                {(['male', 'female'] as Sex[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={sex === opt}
                    onClick={() => handleSexChange(opt)}
                    className={`min-h-[40px] rounded-[2px] text-xs font-mono uppercase tracking-[0.1em] transition-colors whitespace-nowrap ${
                      sex === opt
                        ? 'bg-[#FF8A00] text-[#08080A] font-semibold'
                        : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#17171C]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Age Mode + Puppy Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA]">
                  Life Stage
                </span>
                {ageMode === 'puppy' && (
                  <span className="text-xs font-mono font-semibold text-[#FF8A00] tabular-nums">
                    {puppyMonths} {puppyMonths === 1 ? 'month' : 'months'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0E0E12] border border-[#232329] rounded-[4px]">
                {(
                  [
                    { id: 'puppy', label: 'Puppy' },
                    { id: 'adult', label: 'Adult' },
                    { id: 'senior', label: 'Senior' },
                  ] as { id: AgeMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={ageMode === mode.id}
                    onClick={() => handleAgeModeChange(mode.id)}
                    className={`min-h-[40px] rounded-[2px] text-xs font-mono uppercase tracking-[0.08em] transition-colors whitespace-nowrap ${
                      ageMode === mode.id
                        ? 'bg-[#F5F5F7] text-[#08080A] font-semibold'
                        : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#17171C]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {ageMode === 'puppy' && (
                <div className="mt-4 px-1">
                  <label htmlFor="puppy-age-slider" className="sr-only">
                    Puppy age in months (1 to 24)
                  </label>
                  <input
                    id="puppy-age-slider"
                    type="range"
                    min={1}
                    max={24}
                    step={1}
                    value={puppyMonths}
                    onChange={(e) => handlePuppyMonthChange(Number(e.target.value))}
                    className="telemetry-slider"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#71717A] mt-2 tabular-nums">
                    <span>1m</span>
                    <span>6m</span>
                    <span>12m</span>
                    <span>18m</span>
                    <span>24m</span>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Current Weight with kg/lbs switcher */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="current-weight-input"
                  className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA]"
                >
                  Current Weight
                </label>
                <div
                  role="group"
                  aria-label="Weight unit"
                  className="inline-flex bg-[#0E0E12] border border-[#232329] rounded-[3px] p-0.5"
                >
                  {(['kg', 'lbs'] as WeightUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => handleUnitChange(u)}
                      className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-[2px] transition-colors whitespace-nowrap ${
                        unit === u
                          ? 'bg-[#FF8A00] text-[#08080A] font-semibold'
                          : 'text-[#A1A1AA] hover:text-[#F5F5F7]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  id="current-weight-input"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min={0.5}
                  max={unit === 'lbs' ? 260 : 120}
                  value={weightInput}
                  onChange={(e) => handleWeightInputChange(e.target.value)}
                  className={`w-full min-h-[48px] pl-4 pr-14 bg-[#0E0E12] border rounded-[4px] font-mono text-lg font-semibold text-[#F5F5F7] tabular-nums focus:outline-none transition-colors ${
                    weightIsInvalid
                      ? 'border-[#F87171] focus:border-[#F87171]'
                      : 'border-[#232329] focus:border-[#FF8A00]'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs uppercase text-[#71717A]">
                  {unit}
                </span>
              </div>
              {weightIsInvalid && (
                <p className="mt-1.5 text-xs text-[#F87171]">
                  Enter a valid positive weight in {unit}.
                </p>
              )}
            </div>

            {/* 5. Activity Mode Selector */}
            <div>
              <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA] mb-2">
                Activity Mode
              </div>
              <div className="space-y-1.5">
                {(['recovery', 'sprint', 'racing'] as ActivityMode[]).map((mode) => {
                  const spec = ACTIVITY_SPECS[mode];
                  const active = activity === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActivity(mode)}
                      className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-[4px] border text-left flex items-center justify-between gap-3 transition-colors ${
                        active
                          ? 'bg-[#FF8A00]/10 border-[#FF8A00] text-[#F5F5F7]'
                          : 'bg-[#0E0E12] border-[#232329] hover:border-[#3A3A44] text-[#D4D4D8]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{spec.label}</div>
                        <div className="text-[11px] text-[#71717A] truncate mt-0.5">
                          {spec.subtitle}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          active ? 'text-[#FF8A00] font-semibold' : 'text-[#71717A]'
                        }`}
                      >
                        {ageMode === 'puppy'
                          ? spec.puppyBonus === 0
                            ? 'Base'
                            : `${spec.puppyBonus > 0 ? '+' : ''}${spec.puppyBonus}×`
                          : `${ageMode === 'senior' ? spec.seniorFactor : spec.adultFactor}×`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Fuel Type & Editable kcal/100g */}
            <div>
              <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA] mb-2">
                Fuel Type
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0E0E12] border border-[#232329] rounded-[4px]">
                {(['kibble', 'raw', 'wet'] as FuelType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={fuelType === type}
                    onClick={() => handleFuelTypeChange(type)}
                    className={`min-h-[40px] rounded-[2px] text-xs font-mono uppercase tracking-[0.06em] transition-colors whitespace-nowrap ${
                      fuelType === type
                        ? 'bg-[#F5F5F7] text-[#08080A] font-semibold'
                        : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#17171C]'
                    }`}
                  >
                    {FUEL_SPECS[type].shortLabel}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <label
                  htmlFor="kcal-density-input"
                  className="text-xs text-[#A1A1AA]"
                >
                  Energy Density <span className="text-[#71717A]">(editable)</span>
                </label>
                <div className="relative w-36 shrink-0">
                  <input
                    id="kcal-density-input"
                    type="number"
                    inputMode="numeric"
                    min={50}
                    max={650}
                    step={5}
                    value={kcalInput}
                    onChange={(e) => handleKcalInputChange(e.target.value)}
                    className={`w-full min-h-[38px] pl-3 pr-16 bg-[#0E0E12] border rounded-[3px] font-mono text-sm font-semibold text-[#F5F5F7] tabular-nums focus:outline-none ${
                      kcalIsInvalid
                        ? 'border-[#F87171]'
                        : 'border-[#232329] focus:border-[#FF8A00]'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#71717A]">
                    kcal/100g
                  </span>
                </div>
              </div>
              {kcalIsInvalid && (
                <p className="mt-1 text-xs text-[#F87171]">
                  Enter a density between 50 and 650 kcal/100g.
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-[#71717A]">
                {FUEL_SPECS[fuelType].description}
              </p>
            </div>
          </div>

          {/* Right Column: Telemetry Results Dashboard */}
          <div className="lg:col-span-7 space-y-5">
            {/* Dynamic Real Breed Photo Showcase Card */}
            <BreedPhotoCard breed={selectedBreed} sex={sex} unit={unit} />

            {/* Hero Energy Target Card */}
            <section
              aria-label="Daily energy and portion readout"
              className="bg-[#121216] border border-[#232329] border-t-[#FF8A00]/70 rounded-[4px] p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#08080A] bg-[#FF8A00] font-bold px-1.5 py-0.5 rounded-[2px]">
                    LIVE
                  </span>
                  <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Daily Energy Target · {result.stageLabel}
                  </span>
                </div>
                <span className="text-xs font-mono text-[#71717A] tabular-nums">
                  RER {result.rerKcal} × {result.multiplier}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-3 sm:gap-4">
                <div
                  data-testid="daily-kcal"
                  className="font-display text-5xl sm:text-6xl lg:text-[68px] font-bold tracking-tight leading-none text-[#F5F5F7] tabular-nums"
                >
                  {result.dailyKcal.toLocaleString()}
                </div>
                <div className="pb-1">
                  <div className="font-mono text-sm uppercase tracking-[0.14em] text-[#FF8A00] font-semibold">
                    kcal / day
                  </div>
                  <div className="text-xs font-mono text-[#71717A] tabular-nums mt-0.5">
                    70 × ({roundTo(weightKg, 1)} kg)<sup>0.75</sup> × {result.multiplier}
                  </div>
                </div>
              </div>

              {/* 4-column Portion & Split Strip */}
              <div className="mt-7 pt-6 border-t border-[#1E1E24] grid grid-cols-2 sm:grid-cols-4 gap-5">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#71717A]">
                    Daily Portion
                  </div>
                  <div
                    data-testid="daily-grams"
                    className="font-mono text-2xl sm:text-[26px] font-semibold text-[#F5F5F7] tabular-nums mt-1"
                  >
                    {result.dailyGrams.toLocaleString()}
                    <span className="text-xs text-[#A1A1AA] ml-1 font-normal">g</span>
                  </div>
                  <div className="text-[11px] text-[#71717A] mt-0.5 truncate">
                    {FUEL_SPECS[fuelType].label}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#71717A]">
                    Est. Cups
                  </div>
                  <div className="font-mono text-2xl sm:text-[26px] font-semibold text-[#F5F5F7] tabular-nums mt-1">
                    {result.dailyCups}
                    <span className="text-xs text-[#A1A1AA] ml-1 font-normal">cups</span>
                  </div>
                  <div className="text-[11px] text-[#71717A] mt-0.5">
                    ~{FUEL_SPECS[fuelType].gramsPerCup} g / cup
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#71717A]">
                    Meal Split
                  </div>
                  <div
                    data-testid="meals-per-day"
                    className="font-mono text-2xl sm:text-[26px] font-semibold text-[#FF8A00] tabular-nums mt-1"
                  >
                    {result.mealsPerDay}
                    <span className="text-xs text-[#A1A1AA] ml-1 font-normal">/ day</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#A1A1AA] tabular-nums mt-0.5">
                    {result.gramsPerMeal} g · {result.kcalPerMeal} kcal
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#71717A]">
                    Hydration
                  </div>
                  <div className="font-mono text-2xl sm:text-[26px] font-semibold text-[#F5F5F7] tabular-nums mt-1">
                    {roundTo(result.waterMlRange[0] / 1000, 1)}–{roundTo(result.waterMlRange[1] / 1000, 1)}
                    <span className="text-xs text-[#A1A1AA] ml-1 font-normal">L</span>
                  </div>
                  <div className="text-[11px] text-[#71717A] mt-0.5">
                    Fresh water / day
                  </div>
                </div>
              </div>
            </section>

            <AdBanner />

            {/* Lean Index Gauge */}
            <LeanIndexGauge
              lean={result.lean}
              currentWeightKg={weightKg}
              unit={unit}
            />

            {/* Interactive Growth Curve SVG Chart */}
            <GrowthCurveChart
              points={result.growthCurve}
              markerMonth={result.markerMonth}
              currentWeightKg={weightKg}
              maturityMonths={selectedBreed.maturityMonths}
              breedName={selectedBreed.name}
              unit={unit}
              isAdultMode={ageMode !== 'puppy'}
            />
          </div>
        </section>

        {/* Non-intrusive Nutritional Disclaimer Banner */}
        <aside
          aria-label="Nutritional disclaimer"
          className="bg-[#121216] border border-[#232329] rounded-[4px] px-4 sm:px-5 py-3.5 sm:py-4 flex items-start gap-3"
        >
          <Info
            className="w-4 h-4 text-[#FF8A00]/85 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#A1A1AA]">
            <strong className="font-medium text-[#D4D4D8]">Disclaimer:</strong>{' '}
            DogsCalc provides general estimates for checking and informational purposes only. Every dog is unique, and these numbers are not intended for every dog or as veterinary medical advice. Always consult a qualified veterinarian for personalized feeding plans, especially for puppies, seniors, or dogs with health conditions.
          </p>
        </aside>
        </div>

        {/* Breed Spec & Care Matrix */}
        <CareMatrix breed={selectedBreed} mealsPerDay={result.mealsPerDay} />

        {/* SEO FAQ Accordion */}
        <FaqAccordion />
      </main>

      <footer className="border-t border-[#1E1E24] bg-[#08080A]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>
            © 2027 DogsCalc · Sighthound Feeding &amp; Growth Calculator · Runs 100% locally in your browser · Educational estimate—confirm medical diets with your veterinarian.
          </p>
          <a
            href="#top"
            className="font-mono uppercase tracking-[0.1em] text-[#A1A1AA] hover:text-[#FF8A00] transition-colors whitespace-nowrap"
          >
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
