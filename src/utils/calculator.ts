import { type SighthoundBreed } from '../data/breeds';

export type Sex = 'male' | 'female';
export type AgeMode = 'puppy' | 'adult' | 'senior';
export type WeightUnit = 'kg' | 'lbs';
export type ActivityMode = 'recovery' | 'sprint' | 'racing';
export type FuelType = 'kibble' | 'raw' | 'wet';

export interface FuelSpec {
  id: FuelType;
  label: string;
  shortLabel: string;
  defaultKcalPer100g: number;
  gramsPerCup: number;
  description: string;
}

export const FUEL_SPECS: Record<FuelType, FuelSpec> = {
  kibble: {
    id: 'kibble',
    label: 'Dry Kibble',
    shortLabel: 'Kibble',
    defaultKcalPer100g: 370,
    gramsPerCup: 105,
    description: 'High-digestibility complete dry kibble formula',
  },
  raw: {
    id: 'raw',
    label: 'Raw / BARF',
    shortLabel: 'Raw / BARF',
    defaultKcalPer100g: 175,
    gramsPerCup: 225,
    description: 'Balanced muscle meat, edible bone, and organ blend',
  },
  wet: {
    id: 'wet',
    label: 'Wet Food',
    shortLabel: 'Wet',
    defaultKcalPer100g: 105,
    gramsPerCup: 240,
    description: 'High-moisture canned or pouched complete diet',
  },
};

export interface ActivitySpec {
  id: ActivityMode;
  label: string;
  shortLabel: string;
  subtitle: string;
  adultFactor: number;
  seniorFactor: number;
  puppyBonus: number;
}

export const ACTIVITY_SPECS: Record<ActivityMode, ActivitySpec> = {
  recovery: {
    id: 'recovery',
    label: 'Recovery / Couch Potato',
    shortLabel: 'Recovery',
    subtitle: 'Retired pet, light walks, post-rest day',
    adultFactor: 1.45,
    seniorFactor: 1.25,
    puppyBonus: -0.1,
  },
  sprint: {
    id: 'sprint',
    label: 'Daily Sprint & Walk',
    shortLabel: 'Daily Sprint',
    subtitle: '45–60 min walks + enclosed sprinting',
    adultFactor: 1.75,
    seniorFactor: 1.45,
    puppyBonus: 0,
  },
  racing: {
    id: 'racing',
    label: 'Pro Racing / Working',
    shortLabel: 'Pro Racing',
    subtitle: 'Lure coursing, track training, field work',
    adultFactor: 2.35,
    seniorFactor: 1.8,
    puppyBonus: 0.25,
  },
};

export interface CalculatorInput {
  breed: SighthoundBreed;
  sex: Sex;
  ageMode: AgeMode;
  puppyMonths: number; // 1–24
  weightKg: number;
  activity: ActivityMode;
  fuelType: FuelType;
  kcalPer100g: number;
}

export type LeanStatus =
  | 'Underweight'
  | 'Ideal Sighthound Lean'
  | 'Ideal Lean'
  | 'Overweight';

export interface LeanEvaluation {
  status: LeanStatus;
  /** 0 to 100 position along the gauge; ideal zone sits between 33 and 67 */
  gaugePercent: number;
  targetMinKg: number;
  targetMaxKg: number;
  targetMidKg: number;
  deltaPercent: number;
  summary: string;
}

export interface GrowthPoint {
  month: number;
  minKg: number;
  midKg: number;
  maxKg: number;
}

export interface FeedingResult {
  rerKcal: number;
  multiplier: number;
  dailyKcal: number;
  dailyGrams: number;
  dailyCups: number;
  mealsPerDay: number;
  gramsPerMeal: number;
  kcalPerMeal: number;
  stageLabel: string;
  lean: LeanEvaluation;
  growthCurve: GrowthPoint[];
  markerMonth: number;
  waterMlRange: [number, number];
}

export function kgToLbs(kg: number): number {
  return kg * 2.2046226218;
}

export function lbsToKg(lbs: number): number {
  return lbs / 2.2046226218;
}

export function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Veterinary Resting Energy Requirement:
 * RER = 70 * (weight_kg ^ 0.75)
 */
export function calculateRER(weightKg: number): number {
  const safeWeight = Math.max(0.5, weightKg);
  return 70 * Math.pow(safeWeight, 0.75);
}

/**
 * Normalized Gompertz-style sighthound growth fraction from 0–24 months.
 * Accounts for faster maturation in small/medium hounds vs. giant hounds.
 */
export function growthFractionAtMonth(month: number, maturityMonths: number): number {
  const clamped = Math.max(1, Math.min(24, month));
  // Sighthounds reach ~9–12% adult weight by month 1, ~96%+ at maturityMonths
  const progress = clamped / Math.max(10, maturityMonths);
  // Smooth Gompertz growth curve scaled so month 2 ≈ 14–22% and maturityMonths ≈ 97%
  const raw = Math.exp(-Math.exp(1.15 - 3.65 * progress));
  // Normalize so progress=1.0 -> ~0.975 and never exceeds 1.0
  const maxRaw = Math.exp(-Math.exp(1.15 - 3.65 * 1.4));
  return Math.min(1, Math.max(0.06, raw / maxRaw));
}

export function computeGrowthCurve(breed: SighthoundBreed, sex: Sex): GrowthPoint[] {
  const [adultMin, adultMax] = sex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
  const adultMid = (adultMin + adultMax) / 2;
  const months = [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];

  return months.map((month) => {
    const fraction = growthFractionAtMonth(month, breed.maturityMonths);
    return {
      month,
      minKg: roundTo(adultMin * fraction, 1),
      midKg: roundTo(adultMid * fraction, 1),
      maxKg: roundTo(adultMax * fraction, 1),
    };
  });
}

export function getLifeStageMultiplier(
  ageMode: AgeMode,
  puppyMonths: number,
  activity: ActivityMode,
  maturityMonths: number
): { multiplier: number; label: string; mealsPerDay: number } {
  const spec = ACTIVITY_SPECS[activity];

  if (ageMode === 'adult') {
    return {
      multiplier: spec.adultFactor,
      label: `Adult · ${spec.shortLabel}`,
      mealsPerDay: activity === 'racing' ? 2 : 2,
    };
  }

  if (ageMode === 'senior') {
    return {
      multiplier: spec.seniorFactor,
      label: `Senior · ${spec.shortLabel}`,
      mealsPerDay: 2,
    };
  }

  // Puppy / adolescent ramp tuned by breed maturity speed
  const m = Math.max(1, Math.min(24, puppyMonths));
  const halfMaturity = maturityMonths * 0.5;
  let base: number;
  let mealsPerDay: number;
  let label: string;

  if (m <= 4) {
    base = 2.85;
    mealsPerDay = 4;
    label = `Puppy (${m} mo · Rapid Growth)`;
  } else if (m <= 6) {
    base = 2.45;
    mealsPerDay = 3;
    label = `Puppy (${m} mo · Growth Phase)`;
  } else if (m <= Math.round(halfMaturity + 2)) {
    base = 2.1;
    mealsPerDay = 3;
    label = `Junior (${m} mo · Skeletal Build)`;
  } else if (m < maturityMonths) {
    // Linearly taper from 1.95 down to adultFactor
    const t = (m - (halfMaturity + 2)) / Math.max(1, maturityMonths - (halfMaturity + 2));
    base = 1.95 - t * (1.95 - spec.adultFactor);
    mealsPerDay = 2;
    label = `Adolescent (${m} mo · Lean Finish)`;
  } else {
    base = spec.adultFactor;
    mealsPerDay = 2;
    label = `Mature (${m} mo · Adult Spec)`;
  }

  const adjusted = Math.max(1.35, base + (m < maturityMonths ? spec.puppyBonus : 0));
  return {
    multiplier: roundTo(adjusted, 2),
    label,
    mealsPerDay,
  };
}

export function evaluateLeanIndex(
  breed: SighthoundBreed,
  sex: Sex,
  ageMode: AgeMode,
  puppyMonths: number,
  weightKg: number
): LeanEvaluation {
  const [adultMin, adultMax] = sex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
  const fraction =
    ageMode === 'puppy' ? growthFractionAtMonth(puppyMonths, breed.maturityMonths) : 1;

  const targetMinKg = roundTo(adultMin * fraction, 1);
  const targetMaxKg = roundTo(adultMax * fraction, 1);
  const targetMidKg = roundTo((targetMinKg + targetMaxKg) / 2, 1);

  const safeWeight = Math.max(0.5, weightKg);
  const span = Math.max(0.5, targetMaxKg - targetMinKg);

  // Map: [targetMinKg - 0.8*span .. targetMinKg] => 0..33
  //      [targetMinKg .. targetMaxKg] => 33..67 (Ideal Sighthound Lean)
  //      [targetMaxKg .. targetMaxKg + 0.8*span] => 67..100
  let gaugePercent: number;
  let status: LeanStatus;
  let summary: string;

  const isSighthoundLean = Boolean(breed.leanRibNote);

  if (safeWeight < targetMinKg) {
    const deficitRatio = (targetMinKg - safeWeight) / Math.max(0.5, targetMinKg * 0.25);
    gaugePercent = Math.max(4, Math.min(32, 33 - deficitRatio * 29));
    status = 'Underweight';
    summary = isSighthoundLean
      ? 'Below expected sighthound frame range. Increase calorie density gradually and consult a vet if sudden.'
      : 'Below expected breed weight range. Increase calories gradually and consult a veterinarian if weight loss is sudden.';
  } else if (safeWeight > targetMaxKg) {
    const excessRatio = (safeWeight - targetMaxKg) / Math.max(0.5, targetMaxKg * 0.25);
    gaugePercent = Math.min(96, Math.max(68, 67 + excessRatio * 29));
    status = 'Overweight';
    summary = isSighthoundLean
      ? 'Above typical lean frame. Trim portions slightly so 1–2 ribs stay faintly visible.'
      : 'Above typical healthy breed range. Consider trimming portions gradually so ribs remain easily felt under a light cover.';
  } else {
    const inRange = (safeWeight - targetMinKg) / span;
    gaugePercent = 33 + inRange * 34;
    status = isSighthoundLean ? 'Ideal Sighthound Lean' : 'Ideal Lean';
    summary = isSighthoundLean
      ? 'Optimal athletic window. 1–2 faintly visible ribs and a deep tucked waist are healthy for this sighthound.'
      : 'Healthy weight range. Ribs should be easily felt beneath a light cover with a visible waist from above.';
  }

  const deltaPercent = roundTo(((safeWeight - targetMidKg) / targetMidKg) * 100, 1);

  return {
    status,
    gaugePercent: roundTo(gaugePercent, 1),
    targetMinKg,
    targetMaxKg,
    targetMidKg,
    deltaPercent,
    summary,
  };
}

export function calculateFeeding(input: CalculatorInput): FeedingResult {
  const safeWeightKg = Math.max(0.5, input.weightKg);
  const safeKcalPer100g = Math.max(50, Math.min(650, input.kcalPer100g));

  const rerKcal = calculateRER(safeWeightKg);
  const stage = getLifeStageMultiplier(
    input.ageMode,
    input.puppyMonths,
    input.activity,
    input.breed.maturityMonths
  );

  const dailyKcal = Math.round(rerKcal * stage.multiplier);
  const dailyGrams = Math.round((dailyKcal / safeKcalPer100g) * 100);
  const fuelSpec = FUEL_SPECS[input.fuelType];
  const dailyCups = roundTo(dailyGrams / fuelSpec.gramsPerCup, 2);

  const gramsPerMeal = Math.round(dailyGrams / stage.mealsPerDay);
  const kcalPerMeal = Math.round(dailyKcal / stage.mealsPerDay);

  const lean = evaluateLeanIndex(
    input.breed,
    input.sex,
    input.ageMode,
    input.puppyMonths,
    safeWeightKg
  );

  const growthCurve = computeGrowthCurve(input.breed, input.sex);
  const markerMonth =
    input.ageMode === 'puppy' ? Math.max(2, Math.min(24, input.puppyMonths)) : 24;

  // Approximate daily hydration target: 50–70 ml/kg
  const waterMlRange: [number, number] = [
    Math.round(safeWeightKg * 50),
    Math.round(safeWeightKg * 70),
  ];

  return {
    rerKcal: Math.round(rerKcal),
    multiplier: stage.multiplier,
    dailyKcal,
    dailyGrams,
    dailyCups,
    mealsPerDay: stage.mealsPerDay,
    gramsPerMeal,
    kcalPerMeal,
    stageLabel: stage.label,
    lean,
    growthCurve,
    markerMonth,
    waterMlRange,
  };
}
