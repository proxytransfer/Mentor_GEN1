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
