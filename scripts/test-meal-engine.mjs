#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(process.argv[2] || 'index.html', 'utf8');
const scriptStart = html.lastIndexOf('<script>');
const scriptEnd = html.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, 'Inline application script missing');
const source = html.slice(scriptStart + 8, scriptEnd);
new Function(source);

const catalogMatch = source.match(/const nutritionCatalog=(\[[\s\S]*?\]);\nfunction allNutritionFoods/);
assert.ok(catalogMatch, 'Nutrition catalog not found');
const catalog = new Function('return ' + catalogMatch[1])();

function extract(name) {
  const start = source.indexOf('function ' + name + '(');
  assert.ok(start >= 0, 'Missing function: ' + name);
  const end = source.indexOf('\nfunction ', start + 10);
  return source.slice(start, end < 0 ? source.length : end);
}
const names = [
  'weeklyMenuMetrics', 'weeklyMenuObjective', 'optimizeWeeklyMenu', 'trainingLoadTrend', 'adaptiveRecalibrationDecision', 'normalizePreferenceText', 'assessmentProteinRules', 'proteinFoodFamily', 'calculateClinicalTargets', 'findEquivalentFood', 'foodSubstitutionWeekUse', 'scoreFoodSubstitution', 'findEquivalentFoods', 'applyFoodSubstitution', 'substituteMealComponent',
  'foodPreferenceScore', 'assessmentFoodConstraints', 'foodIsExcluded',
  'mealComponent', 'sumMealComponents', 'parseMealClock', 'resolveMealTimes', 'mealAppetiteSignals', 'distributeMealTargets', 'buildMenuDay', 'trainingDayAllocation', 'optimizeMenuDayPortions', 'progressiveProteinTarget', 'phaseTargets', 'fatTarget', 'recalculateMealPlanTotals', 'adjustMealPortion'
];
const definitions = names.map(extract).join('\n');
const nutritionForPortion = (food, grams) => {
  const k = grams / 100;
  return { kcal: food.kcal*k, protein: food.protein*k, carbs: food.carbs*k, fat: food.fat*k, fiber: food.fiber*k };
};
const db = {
  baseline: { sugar: 40, refined: 80, carbsTotal: 250, protein: 90 },
  bodyProfile: { heightCm: 153, targetWeightKg: 75 },
  foodAssessment: {
    proteinPreferences: 'Prefiro carne bovina e frango; não aceito peixe',
    foodsLiked: 'banana, brócolis e patinho',
    allergies: 'nenhuma conhecida',
    intolerances: 'nenhuma conhecida'
  }
};
const getNutritionFood = id => catalog.find(food => food.id === id);
const api = new Function('db', 'allNutritionFoods', 'getNutritionFood', 'nutritionForPortion', 'day',
  definitions + '; return {assessmentFoodConstraints, foodIsExcluded, buildMenuDay, trainingDayAllocation, optimizeMenuDayPortions, progressiveProteinTarget, phaseTargets, proteinFoodFamily, calculateClinicalTargets, findEquivalentFood, findEquivalentFoods, scoreFoodSubstitution, foodSubstitutionWeekUse, adaptiveRecalibrationDecision, trainingLoadTrend, parseMealClock, resolveMealTimes, mealAppetiteSignals, distributeMealTargets};'
) (db, () => catalog, getNutritionFood, nutritionForPortion, '2026-12-15');

const clinicalSettings = { weightKg: 96, goalMode: 'fat_loss', trainingType: 'resistance', clinicalProfile: { age: 37, sex: 'female', activity: 'active', pace: 0.5, specialCase: false } };
const clinical = api.calculateClinicalTargets(clinicalSettings);
assert.equal(clinical.method, 'Mifflin–St Jeor');
assert.equal(clinical.reeKcal, 1570);
assert.equal(clinical.tdeeKcal, 2512);
assert.equal(clinical.appliedDeficitKcal, 500, 'Requested deficit must be capped at 20% TDEE or 500 kcal');
assert.equal(clinical.energyTargetKcal, 2000);
assert.equal(clinical.proteinTargetG, 128);
assert.deepEqual(clinical.proteinRangeG, { min: 120, max: 150 });
assert.match(api.calculateClinicalTargets({ ...clinicalSettings, clinicalProfile: { ...clinicalSettings.clinicalProfile, specialCase: true } }).error, /Condição clínica especial/);
const gainDb = { ...db, bodyProfile: { ...db.bodyProfile, targetWeightKg: 100 } };
const gainApi = new Function('db', 'allNutritionFoods', 'getNutritionFood', 'nutritionForPortion',
  definitions + '; return calculateClinicalTargets;'
)(gainDb, () => catalog, getNutritionFood, nutritionForPortion);
const gain = gainApi({ ...clinicalSettings, goalMode: 'muscle_gain', clinicalProfile: { ...clinicalSettings.clinicalProfile, pace: 0 } });
assert.equal(gain.appliedSurplusKcal, Math.round(gain.tdeeKcal * 0.05));
assert.equal(gain.energyTargetKcal, 2650);
assert.equal(gain.proteinTargetG, 173);
const maintenance = api.calculateClinicalTargets({ ...clinicalSettings, goalMode: 'maintenance', clinicalProfile: { ...clinicalSettings.clinicalProfile, pace: 0 } });
assert.equal(maintenance.appliedDeficitKcal, 0);
assert.equal(maintenance.appliedSurplusKcal, 0);
assert.ok(Math.abs(maintenance.energyTargetKcal - maintenance.tdeeKcal) <= 12.5, 'Maintenance target must remain at estimated TDEE after 25 kcal rounding');
assert.equal(api.calculateClinicalTargets({ ...clinicalSettings, goalMode: 'fat_loss', weightKg: 96 }).goalMode, 'fat_loss');
assert.ok(catalog.length >= 39, 'Expanded TACO catalog is missing');
const weeklyDb = { ...db, foodAssessment: { ...db.foodAssessment, proteinPreferences: '', foodsLiked: '', allergies: '', intolerances: '' } };
const weeklyApi = new Function('db', 'allNutritionFoods', 'getNutritionFood', 'nutritionForPortion', 'day',
  definitions + '; return {assessmentFoodConstraints, optimizeWeeklyMenu, weeklyMenuMetrics, weeklyMenuObjective, mealComponent, recalculateMealPlanTotals};'
)(weeklyDb, () => catalog, getNutritionFood, nutritionForPortion, '2026-12-15');
const repeatedProtein = catalog.find(food => food.group === 'animal_protein' && Number(food.protein) > 0);
assert.ok(repeatedProtein, 'Protein fixture missing');
const weeklyPlan = {
  settings: { energyTargetKcal: 1800, goalMode: 'maintenance' },
  progressiveProteinTargetG: 40,
  days: Array.from({ length: 7 }, (_, index) => {
    const component = weeklyApi.mealComponent(repeatedProtein, 100);
    const totals = { kcal: component.kcal, proteinG: component.proteinG, carbsG: component.carbsG, fatG: component.fatG, fiberG: component.fiberG };
    return { day: 'Dia ' + index, energyTargetKcal: 1800, meals: [{ name: 'Almoço', targets: { kcalTarget: 1800 }, proteinTargetG: 40, components: [component], totals }], totals };
  })
};
const weeklyBefore = weeklyApi.weeklyMenuMetrics(weeklyPlan);
const optimized = weeklyApi.optimizeWeeklyMenu(weeklyPlan, weeklyApi.assessmentFoodConstraints());
assert.equal(optimized.status, 'optimized');
assert.equal(weeklyPlan.days.length, 7);
assert.ok(optimized.objectiveAfter <= optimized.objectiveBefore, 'Weekly objective must not deteriorate');
assert.ok(optimized.after.uniqueFoods > optimized.before.uniqueFoods, 'Weekly optimizer must improve ingredient variety in a repeated-food fixture');
assert.ok(optimized.after.proteinFamilies >= optimized.before.proteinFamilies, 'Protein-family diversity must not deteriorate');
assert.equal(weeklyPlan.weeklyTotals.kcal, weeklyPlan.days.reduce((sum, d) => sum + d.totals.kcal, 0), 'Weekly totals must reconcile');
assert.equal(optimized.version, 'REV-0.9');
const previousAvailability = repeatedProtein.available;
repeatedProtein.available = false;
const unavailablePlan = {
  settings: { energyTargetKcal: 1800 },
  progressiveProteinTargetG: 40,
  days: Array.from({ length: 7 }, (_, index) => {
    const component = weeklyApi.mealComponent(repeatedProtein, 100);
    const totals = { kcal: component.kcal, proteinG: component.proteinG, carbsG: component.carbsG, fatG: component.fatG, fiberG: component.fiberG };
    return { day: 'Indisponível ' + index, energyTargetKcal: 1800, meals: [{ name: 'Almoço', targets: { kcalTarget: 1800 }, proteinTargetG: 40, components: [component], totals }], totals };
  })
};
weeklyApi.optimizeWeeklyMenu(unavailablePlan, weeklyApi.assessmentFoodConstraints());
assert.ok(unavailablePlan.days.every(d => d.meals.every(m => m.components.every(c => c.foodId !== repeatedProtein.id))), 'Unavailable foods already in a menu must be replaced when eligible alternatives exist');
if (previousAvailability === undefined) delete repeatedProtein.available;
else repeatedProtein.available = previousAvailability;


assert.ok(catalog.some(food => food.id === 'taco-260' && food.group === 'added_fat'), 'Olive oil entry missing');

db.bodyProfile.targetWeightKg = 35;
assert.match(api.calculateClinicalTargets({ weightKg: 40, goalMode: 'fat_loss', clinicalProfile: { age: 78, sex: 'female', activity: 'sedentary', pace: 0.5, specialCase: false } }).error, /abaixo de 800 kcal/);
db.bodyProfile.targetWeightKg = 75;
const chickenForSwap = catalog.find(x => /frango/i.test(x.name));
const equivalent = api.findEquivalentFood(chickenForSwap, 120, api.assessmentFoodConstraints(), new Set(), { days: [] }, 0, 0, 0);
assert.ok(equivalent && equivalent.food.id !== chickenForSwap.id, 'Equivalent substitution must select another catalog item');
assert.ok(equivalent.grams >= 5 && equivalent.grams <= 500);
assert.equal(equivalent.grams % 5, 0, 'Substitute portions must use 5 g increments');
assert.ok(Number.isFinite(equivalent.metrics.score), 'Candidate ranking score must be finite');
const repeatedCandidate = { ...chickenForSwap, id: 'test-repeat', costPer100g: 2 };
const freshScore = api.scoreFoodSubstitution(chickenForSwap, 100, repeatedCandidate, 100, { days: [] }, 0, 0, 0);
const repeatScore = api.scoreFoodSubstitution(chickenForSwap, 100, repeatedCandidate, 100, {
  days: [{ meals: [{ components: [] }, { components: [{ foodId: 'test-repeat' }] }] }]
}, 0, 0, 0);
assert.ok(repeatScore.score > freshScore.score, 'Weekly repetition must be penalized');
assert.equal(repeatScore.repeatCount, 1);
const savedCatalog = catalog.slice();
const unavailableFood = { ...chickenForSwap, id: 'test-unavailable', available: false };
const stockLimitedFood = { ...chickenForSwap, id: 'test-stock-limited', available: true, stockGrams: 10 };
catalog.splice(0, catalog.length, chickenForSwap, unavailableFood, stockLimitedFood);
const blockedCandidates = api.findEquivalentFoods(chickenForSwap, 100, api.assessmentFoodConstraints(), new Set(), { days: [] }, 0, 0, 0);
assert.equal(blockedCandidates.length, 0, 'Unavailable and insufficient-stock candidates must be filtered');
catalog.splice(0, catalog.length, ...savedCatalog);



const substitutionPlan = {
  status: 'approved',
  days: [{ day: 'Segunda-feira', meals: [{ name: 'Almoço', components: [{
    foodId: chickenForSwap.id, name: chickenForSwap.name, portionGrams: 100,
    ...nutritionForPortion(chickenForSwap, 100)
  }] }] }]
};
const substitutionDb = { ...db, mealPlans: { 1: substitutionPlan }, mealPlanHistory: [] };
const substitute = new Function(
  'db', 'allNutritionFoods', 'getNutritionFood', 'nutritionForPortion', 'localStorage', 'KEY',
  'persist', 'renderMealPlanUI', 'renderDailyMenuTab', 'alert',
  definitions + '; return applyFoodSubstitution;'
)(
  substitutionDb, () => catalog, getNutritionFood, nutritionForPortion,
  { getItem: () => null }, 'test-key', () => {}, () => {}, () => {},
  message => { throw new Error(message); }
);
substitute(1, 0, 0, 0, equivalent.food.id);
assert.equal(substitutionPlan.status, 'draft');
assert.equal(substitutionDb.mealPlanHistory.length, 1);
assert.equal(substitutionPlan.substitutionHistory.length, 1);
assert.equal(substitutionPlan.substitutionHistory[0].engine, 'REV-0.8');
assert.notEqual(substitutionPlan.substitutionHistory[0].fromFoodId, substitutionPlan.substitutionHistory[0].toFoodId);
assert.ok(substitutionPlan.substitutionHistory[0].nutrientErrors.energy >= 0);
assert.ok(substitutionPlan.weeklyTotals.kcal > 0);



const rules = api.assessmentFoodConstraints();
const settings = { meals: 3, trainingType: 'resistance', trainingDaysPerWeek: 4, energyTargetKcal: clinical.energyTargetKcal, proteinTargetG: clinical.proteinTargetG, clinicalCalculation: clinical, week: 1 };
const progressiveTarget = api.progressiveProteinTarget(settings);
assert.ok(progressiveTarget > db.baseline.protein && progressiveTarget < clinical.proteinTargetG, 'Six-week protein progression must ramp from baseline');

const schedule = api.resolveMealTimes({ meals: 3, mealSchedule: '07:30, 12:30, 19:00' }, []);
assert.deepEqual(schedule, ['07:30', '12:30', '19:00']);
assert.equal(api.parseMealClock('24:00'), null);
assert.equal(api.parseMealClock('19:30'), 1170);
const distributionDay = api.buildMenuDay(0, settings, progressiveTarget, rules, ['07:00', '15:00', '19:00']);
const appetiteRecords = {
  '2026-12-10': { hungerBefore: '8', satietyAfter: '3', appetiteTiming: 'jantar' },
  '2026-12-11': { hungerBefore: '7', satietyAfter: '4', appetiteTiming: 'jantar' }
};
db.dailyFoodCheckins = appetiteRecords;
const mealTargets = api.distributeMealTargets(distributionDay, clinical.energyTargetKcal, progressiveTarget, { ...settings, trainingType: 'resistance', trainingTime: '17:00', mealDistribution: 'balanced' }, ['07:00', '15:00', '19:00']);
assert.equal(mealTargets.length, 3);
assert.equal(mealTargets.reduce((sum, x) => sum + x.kcalTarget, 0), clinical.energyTargetKcal);
assert.ok(Math.abs(mealTargets.reduce((sum, x) => sum + x.proteinTargetG, 0) - progressiveTarget) < .2);
assert.ok(mealTargets[2].kcalTarget > mealTargets[0].kcalTarget, 'Post-workout meal and repeated low-satiety signal should increase its share');
db.dailyFoodCheckins = {};

const days = Array.from({ length: 7 }, (_, i) => {
  const allocation = api.trainingDayAllocation(settings, i, clinical.energyTargetKcal);
  const menuDay = api.buildMenuDay(i, settings, progressiveTarget, rules, ['07:00', '12:00', '19:00']);
  const mealTargets = api.distributeMealTargets(menuDay, allocation.targetKcal, progressiveTarget, settings, ['07:00', '12:00', '19:00']);
  return api.optimizeMenuDayPortions(menuDay, allocation.targetKcal, progressiveTarget, settings, i, mealTargets);
});
assert.equal(days.length, 7);
assert.ok(days.every(d => d.meals.length === 3));
assert.ok(days.every(d => d.meals.every(m => m.targets && Number.isFinite(m.targets.kcalTarget) && Number.isFinite(m.targets.proteinTargetG) && Number.isFinite(m.targets.carbsTargetG) && Number.isFinite(m.targets.fatTargetG))), 'Every meal must have energy and macro targets');
assert.ok(days.every(d => d.meals.reduce((sum,m)=>sum+m.targets.kcalTarget,0)===d.energyTargetKcal), 'Per-meal energy targets must reconcile exactly to the daily target');
assert.ok(days.every(d => Math.abs(d.meals.reduce((sum,m)=>sum+m.targets.proteinTargetG,0)-progressiveTarget)<0.2), 'Per-meal protein targets must reconcile to daily protein');
assert.ok(days.every(d => d.optimization && d.optimization.status === 'within_5_percent'), 'Daily energy optimizer must reach ±5% when catalog capacity permits');
assert.equal(days.filter(d => d.training.isTrainingDay).length, 4);
assert.ok(days.every(d => d.totals.proteinG >= progressiveTarget * 0.9 && d.totals.proteinG <= progressiveTarget * 1.15 + 1));
assert.ok(Math.abs(days.reduce((sum, d) => sum + d.energyTargetKcal, 0) / 7 - clinical.energyTargetKcal) <= 25, 'Training/rest allocation must preserve weekly energy average');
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


const chicken = catalog.find(x => /frango/i.test(x.name));
assert.ok(chicken, 'Chicken item is required for portion adjustment test');
const rawChicken = nutritionForPortion(chicken, 100);
const editablePlan = {
  status: 'approved',
  days: [{ day: 'Segunda-feira', meals: [{
    name: 'Almoço', proteinTargetG: 30, components: [{
      foodId: chicken.id, name: chicken.name, portionGrams: 100, qty: '100 g',
      proteinG: rawChicken.protein, carbsG: rawChicken.carbs, fatG: rawChicken.fat,
      fiberG: rawChicken.fiber, kcal: rawChicken.kcal
    }], totals: {}
  }], totals: {} }],
  weeklyTotals: {}, settings: { energyTargetKcal: 1800 }
};
const portionDb = { mealPlans: { 1: editablePlan }, mealPlanHistory: [] };
// Execute against a separate closure so archive and status transitions are verified.
const adjust = new Function(
  'db', 'allNutritionFoods', 'nutritionForPortion', 'localStorage', 'KEY', 'persist', 'renderMealPlanUI', 'alert',
  definitions + '; return (w,d,m,c,delta)=>adjustMealPortion(w,d,m,c,delta);'
)(
  portionDb, () => catalog, nutritionForPortion, { getItem: () => null }, 'test-key',
  () => {}, () => {}, message => { throw new Error(message); }
);
const beforeKcal = editablePlan.days[0].meals[0].components[0].kcal;
adjust(1, 0, 0, 0, 5);
const after = portionDb.mealPlans[1];
assert.equal(after.days[0].meals[0].components[0].portionGrams, 105);
assert.ok(after.days[0].meals[0].components[0].kcal > beforeKcal);
assert.equal(after.status, 'draft', 'An edited approved plan must return to draft');
assert.equal(portionDb.mealPlanHistory.length, 1, 'The approved version must be archived before editing');
assert.equal(after.portionAdjustments.length, 1, 'Portion change must be auditable');
assert.equal(after.weeklyTotals.kcal, after.days[0].totals.kcal);


// REV 0.6: recalibração baseada em duas avaliações semanais, adesão, medidas e recuperação.
const adaptive = [
  {date:'2026-12-01',weightKg:96,waistCm:105,adherencePct:90,performance:3,recovery:4},
  {date:'2026-12-08',weightKg:96.1,waistCm:105.2,adherencePct:92,performance:3,recovery:4}
];
const slowLoss = api.adaptiveRecalibrationDecision(adaptive,'fat_loss',0.5);
assert.equal(slowLoss.status,'ready');
assert.equal(slowLoss.adjustmentPct,-3);
assert.equal(slowLoss.waistDeltaCm,0.2);
const goodWaistTrend = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],waistCm:103.8}
],'fat_loss',0.5);
assert.equal(goodWaistTrend.adjustmentPct,0,'Waist reduction prevents unnecessary energy reduction');
const lowAdherence = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],adherencePct:65}
],'fat_loss',0.5);
assert.equal(lowAdherence.adjustmentPct,0,'Low adherence must not trigger calorie restriction');
const poorRecovery = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],performance:2}
],'fat_loss',0.5);
assert.equal(poorRecovery.adjustmentPct,0,'Poor performance/recovery must block restriction');
assert.equal(api.adaptiveRecalibrationDecision([adaptive[0]],'fat_loss',0.5).status,'insufficient_data');
assert.equal(api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],date:'2026-12-04'}
],'fat_loss',0.5).status,'insufficient_data');

const decliningLoads = {
 '2026-11-12':[{exercise:'Leg press',load:100},{exercise:'Supino',load:60}],
 '2026-11-13':[{exercise:'Remada',load:50}],
 '2026-12-02':[{exercise:'Leg press',load:85},{exercise:'Supino',load:51}],
 '2026-12-03':[{exercise:'Remada',load:42}]
};
const loadTrend = api.trainingLoadTrend(decliningLoads,'2026-12-08');
assert.equal(loadTrend.matchedExercises,3);
assert.equal(loadTrend.changePct,-15.3);
const loadDropBlocksRestriction = api.adaptiveRecalibrationDecision(adaptive,'fat_loss',0.5,decliningLoads);
assert.equal(loadDropBlocksRestriction.adjustmentPct,0,'A decline of at least 10% in matched exercise loads must block energy restriction');

const rapidLoss = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],weightKg:94}
],'fat_loss',0.5);
assert.equal(rapidLoss.adjustmentPct,5,'Rapid loss should propose a conservative energy increase');
const gainSlow = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],weightKg:96.05}
],'muscle_gain',0.5);
assert.equal(gainSlow.adjustmentPct,3);
const maintenanceDrift = api.adaptiveRecalibrationDecision([
  adaptive[0],{...adaptive[1],weightKg:96.4}
],'maintenance',0);
assert.equal(maintenanceDrift.adjustmentPct,-3);

console.log('PASS: weekly adaptive recalibration; adaptive fat-loss, maintenance and muscle-gain targets; 7-day menus; training/rest energy allocation; beam-search portion optimization; macros; fruit cap; vegetables; legumes; carbohydrate taper; allergy exclusion; audited substitution and portion adjustment.');
