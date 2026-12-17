const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const migration = fs.readFileSync(path.join(__dirname, '..', 'supabase/migrations/20261207000100_session_membership_guard.sql'), 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const next = html.indexOf('\nfunction ', start + 1);
  const asyncNext = html.indexOf('\nasync function ', start + 1);
  const ends = [next, asyncNext].filter(x => x >= 0);
  const end = ends.length ? Math.min(...ends) : html.indexOf('</script>', start);
  return html.slice(start, end);
}

const mergeSource = extractFunction('mergeParticipantState');
const mergeParticipantState = new Function(mergeSource + '; return mergeParticipantState;')();

test('merges remote and local object keys without dropping either side', () => {
  const merged = mergeParticipantState(
    { days: { '2026-12-05': { water: true } }, baseline: { carbs: 120 } },
    { days: { '2026-12-06': { cardio: true } }, foodAssessment: { meals: '3' } }
  );
  assert.deepEqual(merged.days['2026-12-05'], { water: true });
  assert.deepEqual(merged.days['2026-12-06'], { cardio: true });
  assert.deepEqual(merged.baseline, { carbs: 120 });
  assert.deepEqual(merged.foodAssessment, { meals: '3' });
});

test('local non-empty edits win while blank local values do not erase remote values', () => {
  const merged = mergeParticipantState(
    { foodAssessment: { meals: '4', breakfast: 'eggs' }, note: 'remote' },
    { foodAssessment: { meals: '3', breakfast: '' }, note: '' }
  );
  assert.equal(merged.foodAssessment.meals, '3');
  assert.equal(merged.foodAssessment.breakfast, 'eggs');
  assert.equal(merged.note, 'remote');
});

test('array merge preserves remote records and local multiplicity without repeated reconnect duplication', () => {
  const remote = { foods: { day: [{ name: 'egg' }, { name: 'rice' }, { name: 'egg' }] } };
  const local = { foods: { day: [{ name: 'egg' }, { name: 'rice' }, { name: 'meat' }] } };
  const once = mergeParticipantState(remote, local);
  const twice = mergeParticipantState(once, local);
  assert.equal(once.foods.day.length, 4);
  assert.deepEqual(twice, once);
});

test('only explicit invite reconnection may create a new anonymous identity', () => {
  const invite = extractFunction('ensureInviteSession');
  assert.match(invite, /signInAnonymously/);
  assert.match(invite, /signOut\(\{scope:'local'\}\)/);
  const resume = extractFunction('resumeConnection');
  const sync = extractFunction('syncToCloud');
  assert.doesNotMatch(resume, /signInAnonymously/);
  assert.doesNotMatch(sync, /signInAnonymously/);
  assert.match(resume, /getSession/);
  assert.match(resume, /dados.*preservados/i);
  assert.match(sync, /getSession/);
});

test('join_program rejects cross-role session reuse and returns participant display name', () => {
  assert.match(migration, /user_id\s*=\s*auth\.uid\(\)\s+and role\s*=\s*'mentor'/i);
  assert.match(migration, /user_id\s*=\s*auth\.uid\(\)\s+and role\s*=\s*'mentee'/i);
  assert.match(migration, /'name',\s*v_display_name/i);
});


test('participant sync uses atomic RPC and verifies the persisted state', () => {
  const sync = extractFunction('syncToCloud');
  assert.match(sync, /rpc\('sync_program_state_delta'/);
  assert.match(sync, /select\('data,updated_at'\)/);
  assert.match(sync, /stableJsonStringify/);
  assert.match(sync, /p_base_data:baseSnapshot/);
  assert.match(sync, /mergeParticipantDelta/);
  assert.doesNotMatch(sync, /from\('program_state'\)\.upsert/);
});

test('automatic refresh merges remote updates instead of replacing local state', () => {
  const refresh = extractFunction('refreshRemoteParticipantState');
  assert.match(refresh, /hasUnsyncedLocalState\(activeParticipant,db\)/);
  assert.match(refresh, /const synced=await syncToCloud\(\)/);
  assert.match(refresh, /syncToCloud\(\)/);
  assert.match(html, /setInterval\(\(\)=>\{if\(!document\.hidden\).*refreshRemoteParticipantState/s);
});

test('nutrition portions expose individual macros and plate interaction', () => {
  assert.match(html, /class="evo-food-detail"/);
  assert.match(html, /Proteínas/);
  assert.match(html, /Carboidratos/);
  assert.match(html, /Gorduras/);
  const addFood = extractFunction('addFoodWithEngine');
  assert.match(addFood, /provided\.length<2/);
});

test('weekly awards only close on Sunday and use five completed planned days', () => {
  const awards = extractFunction('evoEnsureAwards');
  assert.match(awards, /if\(dayOfWeek!==0\)monday\.setDate/);
  assert.match(awards, /weekFinished=dayOfWeek!==0/);
  assert.match(awards, /weekDone>=5/);
  assert.match(awards, /monthDays>=20/);
});


test('sync checkpoints distinguish pending local edits from stale cached copies', () => {
  const checkpoint = extractFunction('hasUnsyncedLocalState');
  const marker = extractFunction('markStateSynced');
  const refresh = extractFunction('refreshRemoteParticipantState');
  assert.match(checkpoint, /checkpoint\.participantId!==id/);
  assert.match(checkpoint, /stateFingerprint\(value\)/);
  assert.match(marker, /baseData:value/);
  assert.match(html, /function getSyncBase\(id\)/);
  assert.match(marker, /fingerprint:stateFingerprint\(value\)/);
  assert.match(refresh, /localPending\?mergeParticipantState\(remoteData,db\):remoteData/);
});

test('initial state load uses remote state when the local checkpoint is current', () => {
  const load = extractFunction('loadParticipantState');
  assert.match(load, /hasUnsyncedLocalState\(id,localSnapshot\)/);
  assert.match(load, /if\(localPending\)/);
  assert.match(load, /nextState=localSnapshot/);
  assert.match(load, /markStateSynced\(id,db\)/);
});


test('rest days are neutral and achievement progress is visible', () => {
  const day = extractFunction('evoDayCompleted');
  const progress = extractFunction('evoPeriodProgress');
  const render = extractFunction('renderMyEvolution');
  assert.match(day, /goals\.length>0/);
  assert.match(progress, /weekDone/);
  assert.match(progress, /monthDone/);
  assert.match(render, /evoAchievementProgress/);
  assert.match(html, /Próxima medalha semanal/);
  assert.match(html, /Próximo troféu mensal/);
});


test('three-way sync applies only local deltas and retains unrelated remote scalar edits', () => {
  const deltaSource = extractFunction('mergeParticipantDelta');
  const mergeParticipantDelta = new Function(
    'mergeParticipantState',
    'stableJsonStringify',
    deltaSource + '; return mergeParticipantDelta;'
  )(
    new Function(extractFunction('mergeParticipantState') + '; return mergeParticipantState;')(),
    new Function(extractFunction('stableJsonStringify') + '; return stableJsonStringify;')()
  );
  const base = {
    days: { '2026-12-10': { weight: '93', note: 'base' } },
    foods: { day: [{ id: 'a' }, { id: 'a' }] }
  };
  const remote = {
    days: { '2026-12-10': { weight: '92', note: 'base', cardio: true } },
    foods: { day: [{ id: 'a' }, { id: 'a' }, { id: 'b' }] },
    remoteOnly: true
  };
  const local = {
    days: { '2026-12-10': { weight: '93', note: 'local edit' } },
    foods: { day: [{ id: 'a' }, { id: 'a' }, { id: 'c' }] },
    localOnly: true
  };
  const merged = mergeParticipantDelta(remote, base, local);
  assert.equal(merged.days['2026-12-10'].weight, '92');
  assert.equal(merged.days['2026-12-10'].note, 'local edit');
  assert.equal(merged.days['2026-12-10'].cardio, true);
  assert.deepEqual(merged.foods.day, [{id:'a'},{id:'a'},{id:'b'},{id:'c'}]);
  assert.equal(merged.remoteOnly, true);
  assert.equal(merged.localOnly, true);
});


test('assessment writes retry the newest snapshot when responses change mid-request', () => {
  const assessmentSync = extractFunction('syncFoodAssessmentToCloud');
  assert.match(assessmentSync, /A avaliação mudou durante o envio/);
  assert.match(assessmentSync, /setTimeout\(\(\)=>syncFoodAssessmentToCloud\(options\),0\)/);
});


test('explicit participant deletion flushes sync and clears local checkpoint data', () => {
  const remove = extractFunction('removeMentee');
  assert.ok(remove.indexOf('await syncToCloud()') < remove.indexOf("rpc('delete_mentee'"));
  assert.match(remove, /removeItem\(KEY\+'_syncmeta'\)/);
  assert.match(remove, /removeItem\(KEY\+'_recovery_'\+id\)/);
});


test('nutrition is scheduled every day and training days remain participant-specific', () => {
  const planned = extractFunction('evoPlannedGoals');
  const saveSchedule = extractFunction('saveEvolutionSchedule');
  const renderSchedule = extractFunction('renderEvolutionSchedule');
  assert.match(planned, /new Set\(\['nutrition'/);
  assert.match(saveSchedule, /\['nutrition',\.\.\./);
  assert.match(renderSchedule, /g\[0\]==='nutrition'\?'disabled'/);
  assert.match(html, /todos os dias/);
});


test('exercise-specific muscle mapping overrides inconsistent legacy group labels', () => {
  const bodyGroup = new Function(extractFunction('evoBodyGroup') + '; return evoBodyGroup;')();
  const supino = bodyGroup([{group:'Inferior',exercise:'Supino inclinado'}]);
  assert.ok(supino.includes('muscle-chest'));
  assert.ok(!supino.includes('muscle-quads-left'));
  const legPress = bodyGroup([{group:'Inferior',exercise:'Leg press'}]);
  assert.ok(legPress.includes('muscle-quads-left'));
  assert.ok(legPress.includes('muscle-glutes'));
  const flexora = bodyGroup([{group:'Inferior',exercise:'Mesa flexora'}]);
  assert.ok(flexora.includes('muscle-hamstrings-left'));
  const calf = bodyGroup([{group:'Inferior',exercise:'Panturrilha em pé'}]);
  assert.ok(calf.includes('muscle-calves-left'));
});


test('optional cardio calories remain unknown when the field is blank', () => {
  const cardio = extractFunction('addCardio');
  assert.match(cardio, /calories===''\?null:num\('cardioCalories'\)/);
});

test('the participant weekly schedule always includes nutrition on every day', () => {
  const planned = extractFunction('evoPlannedGoals');
  const schedule = extractFunction('saveEvolutionSchedule');
  assert.match(planned, /new Set\(\['nutrition'/);
  assert.match(schedule, /\['nutrition',\.\.\./);
});


test('evolution summary includes cumulative stars, weekly progress and award totals', () => {
  const render = extractFunction('renderMyEvolution');
  assert.match(render, /evoTotalStars/);
  assert.match(render, /evoWeekStars/);
  assert.match(render, /evoMedals/);
  assert.match(render, /evoTrophies/);
  assert.match(html, /estrelas acumuladas/);
});

test('remote meal-plan refresh replaces stale cached menu when local menu is unchanged from checkpoint', () => {
  const stable = new Function(extractFunction('stableJsonStringify') + '; return stableJsonStringify;')();
  const helper = new Function('stableJsonStringify', extractFunction('reconcileRemoteMealState') + '; return reconcileRemoteMealState;')(stable);
  const base = {
    mealPlans: { 1: { days: [{ meals: [{ name: 'legacy', components: [] }] }] } },
    mealPlanSettings: { meals: 4 },
    currentPlanWeek: 3,
    customNutritionFoods: []
  };
  const remote = {
    mealPlans: { 1: { status: 'approved', days: [{ meals: [{ name: 'updated', components: [] }] }] }, 2: { status: 'approved' } },
    mealPlanSettings: { meals: 6 },
    currentPlanWeek: 1,
    customNutritionFoods: [{ id: 'remote-food' }]
  };
  const local = JSON.parse(JSON.stringify(base));
  const merged = helper(mergeParticipantState(remote, local), remote, local, base);
  assert.deepEqual(merged.mealPlans, remote.mealPlans);
  assert.deepEqual(merged.mealPlanSettings, remote.mealPlanSettings);
  assert.equal(merged.currentPlanWeek, 1);
  assert.deepEqual(merged.customNutritionFoods, remote.customNutritionFoods);
});

test('remote meal-plan reconciliation preserves a genuine local edit when remote has not changed', () => {
  const stable = new Function(extractFunction('stableJsonStringify') + '; return stableJsonStringify;')();
  const helper = new Function('stableJsonStringify', extractFunction('reconcileRemoteMealState') + '; return reconcileRemoteMealState;')(stable);
  const base = { mealPlans: { 1: { status: 'draft' } }, currentPlanWeek: 1 };
  const remote = JSON.parse(JSON.stringify(base));
  const local = { mealPlans: { 1: { status: 'approved' } }, currentPlanWeek: 2 };
  const merged = helper(mergeParticipantState(remote, local), remote, local, base);
  assert.deepEqual(merged.mealPlans, local.mealPlans);
  assert.equal(merged.currentPlanWeek, 2);
});

test('participant hydration invokes three-way remote menu reconciliation after stale-cache merge', () => {
  const load = extractFunction('loadParticipantState');
  assert.match(load, /reconcileRemoteMealState\(nextState,remoteData,localSnapshot,baseData\)/);
  assert.match(html, /array-union[\\s\\S]*merging mealPlans/i);
});


test('participant menu renders immediately after remote hydration and assessment lookup is non-blocking', () => {
  const load = extractFunction('loadParticipantState');
  assert.match(load, /renderMealPlanUI\(\);\s*if\(typeof renderDailyMenuTab==='function'\)renderDailyMenuTab\(\)/);
  assert.match(load, /if\(assessmentError\)setStatus/);
  assert.doesNotMatch(load, /if\(assessmentError\)throw assessmentError/);
});


test('meal generation has non-blocking defaults when body metrics and clinical inputs are absent', () => {
  const hydrate = extractFunction('hydrateMealEngineContext');
  const generate = extractFunction('generateMealPlan');
  assert.match(hydrate, /generic_non_individualized_fallback/);
  assert.match(hydrate, /:1800/);
  assert.match(hydrate, /:90/);
  assert.doesNotMatch(generate, /if\(!settings\.weightKg\|\|!settings\.energyTargetKcal\|\|!settings\.proteinTargetG\)return alert/);
  assert.doesNotMatch(generate, /if\(!proteins\.length\)return alert/);
});

test('daily and weekly menu renderers tolerate legacy meals without component arrays', () => {
  const weekly = extractFunction('renderMealPlanUI');
  const daily = extractFunction('renderDailyMenuTab');
  assert.match(weekly, /if\(!Array\.isArray\(m\.components\)\)m\.components=\[\]/);
  assert.match(daily, /if\(!Array\.isArray\(m\.components\)\)m\.components=\[\]/);
  assert.doesNotMatch(daily, /d\.meals\.every\(m=>Array\.isArray\(m\.components\)\)/);
});


test('shared menu normalizer repairs incomplete legacy plan fields without discarding meals', () => {
  const source = extractFunction('normalizeMealPlanForDisplay');
  const normalize = new Function('sumMealComponents', source + '; return normalizeMealPlanForDisplay;')(
    new Function(extractFunction('sumMealComponents') + '; return sumMealComponents;')()
  );
  const plan = { days: [{ meals: [{ name: 'Refeição antiga', components: [{ name: 'Ovo', proteinG: 6, kcal: 70 }] }] }] };
  assert.equal(normalize(plan), true);
  assert.equal(plan.days[0].meals[0].components[0].portionGrams, 0);
  assert.equal(plan.days[0].totals.proteinG, 6);
  assert.equal(plan.weeklyTotals.kcal, 70);
  assert.deepEqual(plan.personalization.mealTimes, []);
  assert.equal(plan.targets.fruitMaxG, 200);
});


test('Cardápios tab exposes direct generation action for mentors', () => {
  assert.match(html, /id="menuGenerateAction"/);
  assert.match(extractFunction('renderDailyMenuTab'), /menuGenerateAction/);
  assert.match(extractFunction('renderDailyMenuTab'), /onclick='generateMealPlan\(\)'/);
});


test('mentee can view generated draft menus while mentor-only controls remain read-only', () => {
  const daily = extractFunction('renderDailyMenuTab');
  assert.equal(daily.includes("connection&&connection.role==='mentee'&&(!plan||plan.status!=='approved')"), false);
  assert.equal(daily.includes("canEdit=!(connection&&connection.role==='mentee')"), true);
  assert.equal(daily.includes("canEdit?\"<button class='btn'\""), true);
});

test('fresh mentee connection rerenders menu after role is stored', () => {
  const connect = extractFunction('connectApp');
  assert.equal(connect.includes("localStorage.setItem(KEY+'_connection'"), true);
  assert.equal(connect.includes("renderDailyMenuTab()"), true);
});


test('weekly menu collapses duplicated day cycles to seven named days', () => {
  const canonicalSource = extractFunction('canonicalMealPlanDays');
  const canonical = new Function(canonicalSource + '; return canonicalMealPlanDays;')();
  const names = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const cycle = names.map((day, index) => ({ day, meals: [], training: { isTrainingDay: index > 0 && index < 6 } }));
  const normalized = canonical([...cycle, ...cycle, ...cycle]);
  assert.equal(normalized.length, 7);
  assert.deepEqual(normalized.map(day => day.day), names);
});

test('menu display preserves duplicated source days in an archive and exposes only seven buttons', () => {
  const normalize = extractFunction('normalizeMealPlanForDisplay');
  const daily = extractFunction('renderDailyMenuTab');
  assert.match(normalize, /duplicateDaysArchive/);
  assert.match(normalize, /originalDays\.slice\(7\)/);
  assert.match(daily, /plan\.days\.slice\(0,7\)/);
  assert.match(daily, /d\.day\|\|/);
});

test('mentees can view an existing draft menu while generation remains mentor-only', () => {
  const mealPlanUI = extractFunction('renderMealPlanUI');
  const generator = extractFunction('generateMealPlan');
  const daily = extractFunction('renderDailyMenuTab');
  assert.doesNotMatch(mealPlanUI, /role==="mentee"&&\(!plan\|\|plan\.status!=="approved"\)/);
  assert.match(mealPlanUI, /role==="mentee"&&!plan/);
  assert.match(daily, /Cardápio disponibilizado pelo mentor/);
  assert.match(generator, /role==="mentee".*return alert/s);
});
