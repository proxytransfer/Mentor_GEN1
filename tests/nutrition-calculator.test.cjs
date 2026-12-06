const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
function extractFunction(name) {
  if (name === 'nutritionForPortion') {
    const line = html.match(/function nutritionForPortion\\([^\\n]+/);
    assert.ok(line, 'Function nutritionForPortion must exist');
    return line[0];
  }
  const re = new RegExp('function ' + name + '\\([\\s\\S]*?\\n\\}', 'm');
  const match = html.match(re);
  assert.ok(match, 'Function ' + name + ' must exist in index.html');
  return match[0];
}
const nutritionForPortion = vm.runInNewContext('(' + extractFunction('nutritionForPortion') + ')');
const mealFoodSuggestion = vm.runInNewContext('(' + extractFunction('mealFoodSuggestion') + ')', {nutritionForPortion});

test('scales chicken nutrients from 100 g to 150 g', () => {
  const result = nutritionForPortion({kcal:159,protein:32,carbs:0,fat:2.5,fiber:0},150);
  assert.equal(result.kcal,238.5);
  assert.equal(result.protein,48);
  assert.equal(result.carbs,0);
  assert.equal(result.fat,3.75);
});

test('scales banana nutrients for the 200 g fruit ceiling', () => {
  const result = nutritionForPortion({kcal:98,protein:1.3,carbs:26,fat:0.1,fiber:2},200);
  assert.equal(result.kcal,196);
  assert.equal(result.protein,2.6);
  assert.equal(result.carbs,52);
  assert.equal(result.fiber,4);
});

test('calculates a 5 g-rounded portion for meal protein target', () => {
  const result = mealFoodSuggestion({id:'chicken',name:'Chicken',protein:32,kcal:159,carbs:0,fat:2.5,fiber:0},30);
  assert.equal(result.portionGrams,95);
  assert.equal(result.proteinG,30.4);
  assert.ok(Math.abs(result.kcal-151.05)<1e-9);
});

test('catalog includes 13 sourced TACO entries', () => {
  assert.equal((html.match(/id:'taco-/g)||[]).length,13);
  assert.match(html,/TACO 4ª ed\., alimento 410/);
});
