#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(process.argv[2] || 'index.html', 'utf8');
const start = html.lastIndexOf('<script>');
const end = html.indexOf('</script>', start);
assert.ok(start >= 0 && end > start, 'Inline application script must exist');
const source = html.slice(start + 8, end);
new Function(source);

const helperStart = source.indexOf('function measuredBaselineFromFoodLogs(){');
const helperEnd = source.indexOf('function generateMealPlan(){', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'Context hydration functions must exist');
const progressiveStart = source.indexOf('function progressiveProteinTarget(settings){');
const progressiveEnd = source.indexOf('function fatTarget(', progressiveStart);
const phaseStart = source.indexOf('function phaseTargets(week){');
const phaseEnd = source.indexOf('function fastingHours(', phaseStart);
assert.ok(progressiveStart >= 0 && progressiveEnd > progressiveStart, 'Protein progression must exist');
assert.ok(phaseStart >= 0 && phaseEnd > phaseStart, 'Baseline phase targets must exist');

const nodes = {};
const $ = id => nodes[id] ||= { value: '', checked: false };
const db = {
  bodyProfile: { heightCm: 165, startingWeightKg: 80, targetWeightKg: 70 },
  mealPlanSettings: {},
  foodAssessment: { meals: '4 refeições', addedSugar: '15 g por dia' },
  foods: {
    '2026-12-13': [{ protein: 70, sugar: 15, refined: 30 }],
    '2026-12-14': [{ protein: 80, sugar: 12, refined: 25 }],
    '2026-12-15': [{ protein: 75, sugar: 14, refined: 28 }]
  }
};
const helpers = source.slice(helperStart, helperEnd);
const api = new Function(
  'db', '$', 'latestRecordedWeight', 'assessmentMealCount',
  'assessmentMealTimes', 'calculateClinicalTargets', 'resolveMealTimes',
  helpers + source.slice(progressiveStart, progressiveEnd) +
  source.slice(phaseStart, phaseEnd) +
  '; return { hydrateMealEngineContext, measuredBaselineFromFoodLogs, progressiveProteinTarget, phaseTargets };'
)(
  db, $, () => null, () => 4, () => [],
  () => ({ error: 'clinical inputs not saved' }),
  settings => ['07:00', '12:00', '16:00', '19:00']
);

const hydrated = api.hydrateMealEngineContext();
assert.equal(hydrated.settings.weightKg, 80, 'Reuse saved body weight');
assert.equal(hydrated.settings.energyTargetKcal, 1750, 'Derive energy target from saved weight/goal');
assert.equal(hydrated.settings.proteinTargetG, 98, 'Derive protein target from saved weight/goal');
assert.equal(hydrated.settings.meals, 4, 'Reuse meal count from assessment');
assert.equal(hydrated.settings.mealSchedule, '07:00,12:00,16:00,19:00', 'Resolve meal times without asking again');
assert.equal(db.baseline.sugar, 15, 'Use explicit grams from the saved assessment');
assert.equal(db.baseline.refined, 27.7, 'Derive refined baseline only from complete measured logs');
assert.equal(db.baseline.protein, 75, 'Derive protein baseline only from complete measured logs');
const zeroEvidenceDb = { foods: {
  '2026-12-13': [{ protein: 0, sugar: 0, refined: 0, baselineEvidence: { protein: true, sugar: true, refined: true } }],
  '2026-12-14': [{ protein: 0, sugar: 0, refined: 0, baselineEvidence: { protein: true, sugar: true, refined: true } }],
  '2026-12-15': [{ protein: 0, sugar: 0, refined: 0, baselineEvidence: { protein: true, sugar: true, refined: true } }]
}};
const zeroEvidenceApi = new Function('db', source.slice(helperStart, helperEnd) + '; return measuredBaselineFromFoodLogs;')(zeroEvidenceDb);
assert.equal(zeroEvidenceApi().sugar, 0, 'Explicitly entered zero sugar is valid evidence');
assert.equal(zeroEvidenceApi().refined, 0, 'Explicitly entered zero refined intake is valid evidence');

const emptyDb = { baseline: { sugar: null, refined: null, protein: null } };
const noBaseline = new Function('db',
  source.slice(progressiveStart, progressiveEnd) +
  source.slice(phaseStart, phaseEnd) +
  '; return { progressiveProteinTarget, phaseTargets };'
)(emptyDb);
assert.equal(noBaseline.progressiveProteinTarget({ week: 1, proteinTargetG: 110 }), 110,
  'Generate from target when measured protein baseline is unavailable');
assert.equal(noBaseline.phaseTargets(1).sugarG, null,
  'Never turn unknown added-sugar baseline into a zero-gram cap');
assert.equal(noBaseline.phaseTargets(1).refinedG, null,
  'Never turn unknown refined-carb baseline into a zero-gram cap');

assert.ok(source.includes('plan.contextEstimate?.requiresMentorReview'),
  'Automatically estimated targets must remain behind mentor approval');
assert.ok(!source.includes('Informe e salve as duas linhas de base'),
  'Generator must not ask the same baseline questions again');
console.log('PASS: saved assessment/profile context feeds the menu engine; measured baselines are reused; unknown baselines are not fabricated; mentor approval remains required.');
