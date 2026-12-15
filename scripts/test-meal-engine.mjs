#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(process.argv[2] || 'index.html', 'utf8');
const scriptStart = html.lastIndexOf('<script>');
const scriptEnd = html.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'Inline application script missing');
const source = html.slice(scriptStart + 8, scriptEnd);
new Function(source);

const catalogMatch = source.match(/const nutritionCatalog=(\\[[\\s\\S]*?\\]);\\nfunction allNutritionFoods/);
assert.ok(catalogMatch, 'Nutrition catalog not found');
const catalog = new Function('return ' + catalogMatch[1])();

function extract(name) {
  const start = source.indexOf('function ' + name + '(');
  assert.ok(start >= 0, 'Missing function: ' + name);
  const end = source.indexOf('\\nfunction ', start + 10);
  return source.slice(start, end < 0 ? source.length : end);
}
const names = [
  'normalizePreferenceText', 'assessmentProteinRules', 'proteinFoodFamily',
  'foodPreferenceScore', 'assessmentFoodConstraints', 'foodIsExcluded',
  'mealComponent', 'sumMealComponents', 'buildMenuDay', 'phaseTargets'
];
const definitions = names.map(extract).join('\\n');
const nutritionForPortion = (food, grams) => {
  const k = grams / 100;
  return { kcal: food.kcal*k, protein: food.protein*k, carbs: food.carbs*k, fat: food.fat*k, fiber: food.fiber*k };
};
const db = {
  baseline: { sugar: 40, refined: 80, carbsTotal: 250, protein: 90 },
  foodAssessment: {
    proteinPreferences: 'Prefiro carne bovina e frango; não aceito peixe',
    foodsLiked: 'banana, brócolis e patinho',
    allergies: 'nenhuma conhecida',
    intolerances: 'nenhuma conhecida'
  }
};
const api = new Function('db', 'allNutritionFoods', 'nutritionForPortion',
  definitions + '; return {assessmentFoodConstraints, foodIsExcluded, buildMenuDay, phaseTargets, proteinFoodFamily};'
)(db, () => catalog, nutritionForPortion);

const rules = api.assessmentFoodConstraints();
const days = Array.from({ length: 7 }, (_, i) =>
  api.buildMenuDay(i, { meals: 3 }, 110, rules, ['07:00', '12:00', '19:00'])
);
assert.equal(days.length, 7);
assert.ok(days.every(d => d.meals.length === 3));
assert.ok(days.every(d => Object.values(d.totals).every(Number.isFinite)));
assert.ok(days.every(d => d.meals.flatMap(m => m.components)
  .filter(x => catalog.find(f => f.id === x.foodId)?.group === 'fruit')
  .reduce((sum, x) => sum + x.portionGrams, 0) <= 200));
assert.ok(days.every(d => d.meals.flatMap(m => m.components)
  .some(x => catalog.find(f => f.id === x.foodId)?.group === 'vegetable')));
assert.ok(days.every(d => d.meals.flatMap(m => m.components)
  .some(x => catalog.find(f => f.id === x.foodId)?.group === 'legume')));

const p1 = api.phaseTargets(1), p3 = api.phaseTargets(3), p5 = api.phaseTargets(5);
assert.deepEqual([p1.sugarG, p1.refinedG], [20, 40]);
assert.deepEqual([p3.sugarG, p3.refinedG], [10, 20]);
assert.deepEqual([p5.sugarG, p5.refinedG], [4, 8]);
assert.equal(p1.carbsG, undefined, 'Total carbs must not be capped by the phase engine');

const allergyDb = { ...db, foodAssessment: { ...db.foodAssessment, allergies: 'Alergia a ovo' } };
const allergyApi = new Function('db', 'allNutritionFoods', 'nutritionForPortion',
  definitions + '; return {assessmentFoodConstraints, foodIsExcluded};'
)(allergyDb, () => catalog, nutritionForPortion);
const allergyRules = allergyApi.assessmentFoodConstraints();
assert.equal(allergyRules.allergiesDeclared, true);
assert.equal(allergyApi.foodIsExcluded(catalog.find(x => x.id === 'taco-488'), allergyRules), true);
assert.equal(api.proteinFoodFamily(catalog.find(x => x.id === 'taco-301')), 'fish');

console.log('PASS: 7-day menu, macros, fruit cap, vegetables, legumes, carbohydrate taper and allergy exclusion.');
