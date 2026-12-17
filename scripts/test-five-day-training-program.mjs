#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html=readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
assert.ok(scripts.length>=1,'Application inline script must exist');
for(const script of scripts)new Function(script);
const source=scripts[scripts.length-1];
const start=source.indexOf('const TRAINING_PHOTOS=');
const end=source.indexOf('function wireTrainingDays(){',start);
assert.ok(start>=0&&end>start,'Five-day training renderer must exist');
const section=source.slice(start,end);
const root={innerHTML:''};
const api=new Function('$','esc',section+';return {TRAINING_WEEK,renderTrainingWeek};')(
 id=>id==='trainingDayContent'?root:null,
 value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
);
api.renderTrainingWeek();
const week=api.TRAINING_WEEK;
assert.deepEqual(Object.keys(week),['segunda','terca','quarta','quinta','sexta']);
for(const [day,plan] of Object.entries(week)){
 assert.equal(plan.pairs.length,5,day+' must contain five supersets');
 assert.equal(plan.pairs.flat().length,10,day+' must contain ten paired exercises');
 assert.ok(root.innerHTML.includes('data-training-panel="'+day+'"'),day+' panel must render');
 assert.equal((root.innerHTML.match(new RegExp('data-training-storage-day="'+plan.store+'"','g'))||[]).length,44,day+' must render 44 independently tracked sets');
}
assert.equal((root.innerHTML.match(/class="training-unit"/g)||[]).length,55,'50 paired movements plus five abdominal finishers');
assert.equal((root.innerHTML.match(/<img src=/g)||[]).length,55,'Every exercise must have a photo source and local fallback');
assert.equal((root.innerHTML.match(/20 minutos em cada equipamento/g)||[]).length,5,'Every day must include treadmill and bike finishers');
assert.equal((root.innerHTML.match(/data-training-series=/g)||[]).length,220,'All 220 sets must be individually trackable');
assert.equal(new Set([...root.innerHTML.matchAll(/data-training-series="([^"]+)"/g)].map(x=>x[1])).size,220,'Series keys must be unique');
for(const required of ['Leg press 45°','Remada baixa na polia','Mesa flexora','Agachamento Hack','Kettlebell swing','Leg press horizontal','Agachamento búlgaro','Belt squat','Agachamento sumô com halter','Terra com barra hexagonal','Paraquedista']){
 assert.ok(root.innerHTML.includes(required),'Missing prescribed movement: '+required);
}
assert.ok(html.includes('.exercise-art[hidden]{display:none!important}'),'Photo fallback must remain hidden until image failure');
console.log('PASS: five days rendered; 25 supersets; 55 movement cards with photo sources; 220 unique set checkboxes; daily cardio finishers; all requested movements present.');
