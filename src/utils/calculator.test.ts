import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGHTHOUND_BREEDS, getBreedById } from '../data/breeds';
import {
  calculateFeeding,
  calculateRER,
  computeGrowthCurve,
  evaluateLeanIndex,
  kgToLbs,
  lbsToKg,
} from './calculator';

test('breed database includes all 32 requested sighthound breeds with valid ranges', () => {
  assert.equal(SIGHTHOUND_BREEDS.length, 32);

  const requiredIds = [
    'rampur-hound',
    'mudhol-hound',
    'chippiparai',
    'rajapalayam',
    'kanni',
    'kombai',
    'bakharwal',
    'tazy',
    'taigan',
    'afghan-hound',
    'saluki',
    'sloughi',
    'khalag-tazi',
    'banjara-hound',
    'pashmi-hound',
    'english-greyhound',
    'whippet',
    'italian-greyhound',
    'scottish-deerhound',
    'irish-wolfhound',
    'borzoi',
    'spanish-galgo',
    'polish-greyhound',
    'hungarian-greyhound',
    'azawakh',
    'cirneco-dell-etna',
    'pharaoh-hound',
    'ibizan-hound',
    'portuguese-podengo',
    'podenco-canario',
    'silken-windhound',
    'longhaired-whippet',
  ];

  const actualIds = new Set(SIGHTHOUND_BREEDS.map((b) => b.id));
  for (const id of requiredIds) {
    assert.equal(actualIds.has(id), true, `Missing required breed: ${id}`);
  }

  for (const breed of SIGHTHOUND_BREEDS) {
    assert.ok(breed.maleWeightKg[0] > 0 && breed.maleWeightKg[1] > breed.maleWeightKg[0]);
    assert.ok(breed.femaleWeightKg[0] > 0 && breed.femaleWeightKg[1] > breed.femaleWeightKg[0]);
    assert.ok(breed.heightCm[0] > 20 && breed.heightCm[1] > breed.heightCm[0]);
    assert.ok(breed.maturityMonths >= 12 && breed.maturityMonths <= 24);
    assert.ok(typeof breed.wikiTitle === 'string' && breed.wikiTitle.trim().length > 0);
  }
});

test('unit conversions round-trip accurately', () => {
  const original = 28.5;
  assert.ok(Math.abs(lbsToKg(kgToLbs(original)) - original) < 1e-6);
});

test('calculateRER implements 70 * (weight_kg ^ 0.75)', () => {
  // For 16 kg: 16^0.75 = 8 => 70 * 8 = 560 kcal
  assert.ok(Math.abs(calculateRER(16) - 560) < 0.001);
  // For 30 kg: 70 * 30^0.75 ≈ 897.27
  assert.ok(Math.abs(calculateRER(30) - 70 * Math.pow(30, 0.75)) < 0.001);
});

test('calculateFeeding scales calories, portions, and meals properly for puppy vs adult vs racing', () => {
  const rampur = getBreedById('rampur-hound');

  const youngPuppy = calculateFeeding({
    breed: rampur,
    sex: 'male',
    ageMode: 'puppy',
    puppyMonths: 3,
    weightKg: 9,
    activity: 'sprint',
    fuelType: 'kibble',
    kcalPer100g: 370,
  });

  assert.equal(youngPuppy.mealsPerDay, 4);
  assert.ok(youngPuppy.multiplier >= 2.7);
  assert.ok(youngPuppy.dailyGrams > 0);
  assert.equal(Math.round((youngPuppy.dailyKcal / 370) * 100), youngPuppy.dailyGrams);

  const recoveryAdult = calculateFeeding({
    breed: rampur,
    sex: 'male',
    ageMode: 'adult',
    puppyMonths: 18,
    weightKg: 30,
    activity: 'recovery',
    fuelType: 'kibble',
    kcalPer100g: 370,
  });

  const racingAdult = calculateFeeding({
    breed: rampur,
    sex: 'male',
    ageMode: 'adult',
    puppyMonths: 18,
    weightKg: 30,
    activity: 'racing',
    fuelType: 'kibble',
    kcalPer100g: 370,
  });

  assert.equal(recoveryAdult.mealsPerDay, 2);
  assert.ok(racingAdult.dailyKcal > recoveryAdult.dailyKcal * 1.5);
  assert.ok(racingAdult.dailyCups > recoveryAdult.dailyCups);
});

test('evaluateLeanIndex classifies underweight, ideal, and overweight correctly', () => {
  const whippet = getBreedById('whippet'); // male 11-16 kg

  assert.equal(evaluateLeanIndex(whippet, 'male', 'adult', 18, 9.0).status, 'Underweight');
  assert.equal(
    evaluateLeanIndex(whippet, 'male', 'adult', 18, 13.5).status,
    'Ideal Sighthound Lean'
  );
  assert.equal(evaluateLeanIndex(whippet, 'male', 'adult', 18, 19.5).status, 'Overweight');
});

test('growth curve increases monotonically from month 2 to 24', () => {
  const wolfhound = getBreedById('irish-wolfhound');
  const curve = computeGrowthCurve(wolfhound, 'male');

  assert.equal(curve[0].month, 2);
  assert.equal(curve[curve.length - 1].month, 24);
  for (let i = 1; i < curve.length; i++) {
    assert.ok(curve[i].midKg >= curve[i - 1].midKg);
    assert.ok(curve[i].maxKg >= curve[i].midKg);
    assert.ok(curve[i].midKg >= curve[i].minKg);
  }
});
