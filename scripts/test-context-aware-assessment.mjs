#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(process.argv[2] || 'index.html', 'utf8');
const start = html.lastIndexOf('<script>');
const end = html.indexOf('</script>', start);
assert.ok(start >= 0 && end > start, 'Inline application script must exist');
const source = html.slice(start + 8, end);
new Function(source);

const helperStart = source.indexOf('let foodAssessmentReviewMode=false;');
const helperEnd = source.indexOf('function renderQuestionnaire(', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'Context-aware helper block must exist');
const helpers = source.slice(helperStart, helperEnd);
const api = new Function(helpers + '; return {pendingFoodAssessmentQuestions, questionnaireHasAnswer, setReview(v){foodAssessmentReviewMode=v;}};')();
const questions = [['a','A'],['b','B'],['c','C']];
assert.deepEqual(api.pendingFoodAssessmentQuestions(questions,{a:'saved',b:'saved',c:'saved'}), []);
assert.deepEqual(api.pendingFoodAssessmentQuestions(questions,{a:'saved',b:'',c:'saved'}), [['b','B']]);
api.setReview(true);
assert.deepEqual(api.pendingFoodAssessmentQuestions(questions,{a:'saved',b:'',c:'saved'}), questions);
assert.equal(api.questionnaireHasAnswer('  '), false);
assert.equal(api.questionnaireHasAnswer('Não sei'), true);
console.log('PASS: answered assessment context is not repeated; only missing answers are shown; explicit review restores all fields.');
