#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync('index.html','utf8');
const script=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('</script>',html.lastIndexOf('<script>')));
function extract(name){
 const marker='function '+name+'(';const start=script.indexOf(marker);assert.notEqual(start,-1,name+' missing');
 let brace=script.indexOf('{',start),depth=0,quote='',escape=false;
 for(let i=brace;i<script.length;i++){
  const c=script[i];
  if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}
  if(c==="'"||c==='"'||c.charCodeAt(0)===96){quote=c;continue;}
  if(c==='{')depth++;else if(c==='}'&&--depth===0)return script.slice(start,i+1);
 }
 throw new Error('Unclosed '+name);
}
const source=extract('approveExecutionRecalibration');
const fn=new Function('KEY','localStorage','alert','db','trainingDayAllocation','distributeMealTargets','optimizeMenuDayPortions','recalculateMealPlanTotals','optimizeWeeklyMenu','assessmentFoodConstraints','persist','renderMealPlanUI','renderDailyMenuTab','return ('+source+')');
const plan={week:2,status:'approved',generatedAt:'2026-12-01',settings:{energyTargetKcal:2000,proteinTargetG:120,week:2,trainingDaysPerWeek:2,trainingType:'resistance'},progressiveProteinTargetG:120,personalization:{mealTimes:['08:00','12:00','19:00']},days:Array.from({length:7},(_,i)=>({day:'D'+i,meals:[{name:'Meal',components:[{foodId:'x',portionGrams:100}],totals:{kcal:500,proteinG:30,carbsG:40,fatG:15,fiberG:5}}],totals:{kcal:500,proteinG:30,carbsG:40,fatG:15,fiberG:5}})),executionReviews:[{status:'pending_mentor_review',trend:{adjustmentPct:-3,reason:'test'},suggestions:[]}],weeklyTotals:{kcal:3500,proteinG:210,carbsG:280,fatG:105,fiberG:35}};
const db={mealPlans:{2:plan},mealPlanHistory:[]};let persisted=0,optimizedDays=0;
const mocks={
 trainingDayAllocation:(settings,index,base)=>({targetKcal:base,isTrainingDay:index<2}),
 distributeMealTargets:(day,target)=>[{kcalTarget:target,proteinTargetG:120}],
 optimizeMenuDayPortions:(day,target)=>{optimizedDays++;day.energyTargetKcal=target;day.totals.kcal=target;return day;},
 recalculateMealPlanTotals:p=>{p.weeklyTotals=p.days.reduce((a,d)=>({kcal:a.kcal+d.totals.kcal,proteinG:a.proteinG+d.totals.proteinG,carbsG:a.carbsG+d.totals.carbsG,fatG:a.fatG+d.totals.fatG,fiberG:a.fiberG+d.totals.fiberG}),{kcal:0,proteinG:0,carbsG:0,fatG:0,fiberG:0});},
 optimizeWeeklyMenu:()=>({status:'optimized',version:'REV-0.9'}),
 assessmentFoodConstraints:()=>({}),persist:()=>persisted++,renderMealPlanUI:()=>{},renderDailyMenuTab:()=>{}
};
const action=fn('APP_KEY',{getItem:()=>JSON.stringify({role:'mentor'})},()=>{},db,...Object.values(mocks));
action(2,0);
const next=db.mealPlans[2];
assert.equal(db.mealPlanHistory.length,1);
assert.equal(db.mealPlanHistory[0].status,'approved');
assert.equal(next.status,'draft');
assert.equal(next.settings.energyTargetKcal,1940);
assert.equal(next.recalibration.adjustmentPct,-3);
assert.equal(next.recalibration.requiresReapproval,true);
assert.equal(next.executionReviews[0].status,'approved_for_recalibration');
assert.equal(optimizedDays,7);
assert.equal(persisted,1);
console.log('PASS: mentor approval archives the approved source, recalculates all 7 days at -3%, creates a draft and requires reapproval.');
