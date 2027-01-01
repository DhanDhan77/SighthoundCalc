import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BREED_GROUP_SUMMARIES,
  DOG_BREEDS,
  deriveBreedGroups,
  getBreedById,
} from '../data/breeds';
import {
  calculateFeeding,
  calculateRER,
  computeGrowthCurve,
  evaluateLeanIndex,
  kgToLbs,
  lbsToKg,
} from './calculator';

test('breed database keeps all 32 sighthounds and adds valid breeds across all major groups', () => {
  const requiredSighthoundIds = [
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

  const actualIds = new Set(DOG_BREEDS.map((b) => b.id));
  for (const id of requiredSighthoundIds) {
    assert.equal(actualIds.has(id), true, `Missing required sighthound breed: ${id}`);
  }

  const sighthoundsGroup = BREED_GROUP_SUMMARIES.find((g) => g.group === 'Sighthounds');
  assert.equal(sighthoundsGroup?.count, 32);

  // Confirm broad dog breed groups exist
  const groupNames = new Set(BREED_GROUP_SUMMARIES.map((g) => g.group));
  for (const requiredGroup of [
    'Sighthounds',
    'Scent Hounds',
    'Herding',
    'Sporting & Retrievers',
    'Working & Guardians',
    'Terriers',
    'Dachshunds',
    'Spitz & Primitive',
    'Toy & Companion',
    'Native Indian',
  ]) {
    assert.equal(groupNames.has(requiredGroup), true, `Missing group: ${requiredGroup}`);
  }

  for (const breed of DOG_BREEDS) {
    assert.ok(breed.group.trim().length > 0);
    assert.ok(breed.maleWeightKg[0] > 0 && breed.maleWeightKg[1] >= breed.maleWeightKg[0]);
    assert.ok(breed.femaleWeightKg[0] > 0 && breed.femaleWeightKg[1] >= breed.femaleWeightKg[0]);
    assert.ok(breed.heightCm[0] >= 12 && breed.heightCm[1] > breed.heightCm[0]);
    assert.ok(breed.maturityMonths >= 12 && breed.maturityMonths <= 24);
    assert.ok(typeof breed.wikiTitle === 'string' && breed.wikiTitle.trim().length > 0);
  }
});

test('deriveBreedGroups creates a pill entry for every unique group even with 1 breed', () => {
  const sample = [
    ...DOG_BREEDS.slice(0, 2),
    { ...DOG_BREEDS[0], id: 'solo-test', name: 'Solo Test Dog', group: 'Unique Solo Group' },
  ];
  const derived = deriveBreedGroups(sample);
  const solo = derived.find((g) => g.group === 'Unique Solo Group');
  assert.deepEqual(solo, { group: 'Unique Solo Group', count: 1 });
  assert.equal(derived.reduce((sum, g) => sum + g.count, 0), sample.length);
});

test('unit conversions round-trip accurately', () => {
  const original = 28.5;
  assert.ok(Math.abs(lbsToKg(kgToLbs(original)) - original) < 1e-6);
});

test('calculateRER implements 70 * (weight_kg ^ 0.75) across toy, medium, and giant dogs', () => {
  // Toy (2 kg)
  assert.ok(Math.abs(calculateRER(2) - 70 * Math.pow(2, 0.75)) < 0.001);
  // Medium (16 kg: 16^0.75 = 8 => 560 kcal)
  assert.ok(Math.abs(calculateRER(16) - 560) < 0.001);
  // Giant (65 kg)
  assert.ok(Math.abs(calculateRER(65) - 70 * Math.pow(65, 0.75)) < 0.001);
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

test('evaluateLeanIndex distinguishes sighthound rib guidance from non-sighthound guidance', () => {
  const whippet = getBreedById('whippet'); // male 11-16 kg, leanRibNote: true
  const golden = getBreedById('golden-retriever'); // male 29-34 kg, leanRibNote: false

  const whippetIdeal = evaluateLeanIndex(whippet, 'male', 'adult', 18, 13.5);
  assert.equal(whippetIdeal.status, 'Ideal Sighthound Lean');
  assert.ok(whippetIdeal.summary.includes('1–2 faintly visible ribs'));

  assert.equal(evaluateLeanIndex(whippet, 'male', 'adult', 18, 9.0).status, 'Underweight');
  assert.equal(evaluateLeanIndex(whippet, 'male', 'adult', 18, 19.5).status, 'Overweight');

  const goldenIdeal = evaluateLeanIndex(golden, 'male', 'adult', 18, 31.5);
  assert.equal(goldenIdeal.status, 'Ideal Lean');
  assert.equal(goldenIdeal.summary.includes('visible ribs'), false);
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
