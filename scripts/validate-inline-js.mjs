#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const file = process.argv[2] || 'index.html';
const html = readFileSync(file, 'utf8');
const start = html.lastIndexOf('<script>');
const end = html.indexOf('</script>', start);
assert.notEqual(start, -1, 'Inline application <script> was not found');
assert.notEqual(end, -1, 'Inline application </script> was not found');

const source = html.slice(start + '<script>'.length, end);
assert.ok(source.trim().length > 0, 'Inline application script is empty');
new Function(source);

assert.match(source, /function\s+wireTabs\s*\(/, 'Tab wiring function is missing');
assert.match(source, /function\s+activateAppTab\s*\(/, 'Tab activation function is missing');
assert.match(source, /function\s+buildMenuDay\s*\(/, 'Seven-day menu builder is missing');
assert.match(source, /function\s+weeklyFoodEvolutionSnapshot\s*\(/, 'Weekly food evolution snapshot is missing');
assert.match(source, /function\s+assessmentFoodConstraints\s*\(/, 'Assessment constraints are missing');
assert.match(source, /refinedG:refinedBase\*factor/, 'Refined-carbohydrate taper is missing');
assert.doesNotMatch(source, /phase\.carbsG|targets\.carbsG/, 'Total carbohydrates must not receive an automatic taper');
assert.match(source, /function\s+adjustMealPortion\s*\(/, 'Interactive portion adjustment is missing');
assert.match(source, /function\s+recalculateMealPlanTotals\s*\(/, 'Meal macro recalculation is missing');
assert.match(html, /id="planEnergy"/, 'Professional energy target input is missing');
assert.match(source, /function\s+calculateClinicalTargets\s*\(/, 'Clinical target calculation is missing');
assert.match(source, /function\s+findEquivalentFood\s*\(/, 'Macro-equivalent substitution is missing');
assert.match(source, /function\s+substituteMealComponent\s*\(/, 'Audited substitution action is missing');
assert.match(html, /id="clinicalAge"/, 'Clinical age input is missing');
assert.match(html, /id="clinicalCalculationReviewed"/, 'Clinical calculation review gate is missing');
assert.match(html, /data-tab="cardapios"/, 'Daily menus tab is missing from navigation');
assert.match(html, /id="cardapios"/, 'Daily menus panel is missing');
assert.match(html, /id="menuDayPicker"/, 'Day selector is missing');
assert.match(html, /id="dailyMenuOutput"/, 'Daily menu output is missing');
assert.match(source, /function\s+renderDailyMenuTab\s*\(/, 'Daily menu renderer is missing');
assert.match(source, /function\s+optimizeMenuDayPortions\s*\(/, 'Adaptive portion optimizer is missing');
assert.match(source, /beam_search_120_states_5g/, 'Beam-search optimizer is missing');
assert.match(html, /id="planGoalMode"/, 'Goal mode selector is missing');
assert.match(html, /id="planTrainingType"/, 'Training type selector is missing');
assert.match(html, /id="planTrainingDays"/, 'Training frequency selector is missing');
assert.match(html, /id="planMealSchedule"/, 'Meal schedule input is missing');
assert.match(html, /id="planTrainingTime"/, 'Training time input is missing');
assert.match(html, /id="planMealDistribution"/, 'Meal energy distribution selector is missing');
assert.match(html, /appetiteTiming/, 'Meal-specific appetite feedback is missing');
assert.match(source, /function\\s+distributeMealTargets\\s*\\(/, 'Per-meal target distributor is missing');
assert.match(source, /TACO-4e-curated-3/, 'Expanded nutrition catalog version is missing');
assert.match(html, /Substituir equivalente/, 'Substitution control is missing');
console.log('PASS: complete inline script compiles; tabs, meal engine, energy comparison, portion controls and Nível 2 carbohydrate rules are present.');
