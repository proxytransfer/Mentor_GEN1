import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scriptStart=html.indexOf('<script>'),scriptEnd=html.indexOf('</script>',scriptStart);
assert.ok(scriptStart>=0&&scriptEnd>scriptStart,'inline application script exists');
const source=html.slice(scriptStart+8,scriptEnd);
new Function(source);

function extract(name){
 const marker='function '+name+'(';
 const start=source.indexOf(marker);assert.ok(start>=0,'missing '+name);
 let i=source.indexOf('{',start),depth=0,quote=null,escape=false;
 for(;i<source.length;i++){
  const c=source[i];
  if(quote){if(escape)escape=false;else if(c==='\\\\')escape=true;else if(c===quote)quote=null;continue;}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return source.slice(start,i+1);
 }
 throw new Error('unterminated '+name);
}
const build=new Function(extract('buildEvolutionMetricRecords')+';return buildEvolutionMetricRecords;')();
const chart=new Function('esc',extract('renderEvolutionMetricChart')+';return renderEvolutionMetricChart;')(x=>String(x));
const dashboard=new Function('$','db','day','fmt','buildEvolutionMetricRecords','renderEvolutionMetricChart',extract('renderEvolutionDashboard25')+';return renderEvolutionDashboard25;');

const body=build({days:{'2026-12-01':{weight:'90'},'2026-12-03':{weight:'89.5'}},weeklyCheckins:[{date:'2026-12-01',weightKg:90,waistCm:101,hipCm:112},{date:'2026-12-08',weightKg:88.8,waistCm:99,hipCm:110}]});
assert.equal(body.length,3);
assert.equal(body[0].waistCm,101);
assert.equal(body[2].hipCm,110);
assert.equal(build({days:{'2026-02-30':{weight:70}},weeklyCheckins:[]}).length,0);

const uneven=chart([{date:'2026-12-01',v:70},{date:'2026-12-02',v:69},{date:'2026-12-11',v:68}],'v','Peso','kg','#aaa');
const xs=[...uneven.matchAll(/cx="([\\d.]+)"/g)].map(x=>Number(x[1]));
assert.equal(xs.length,3);
assert.ok(xs[2]-xs[1]>(xs[1]-xs[0])*5,'x-axis spacing reflects elapsed calendar time');
const zero=chart([{date:'2026-12-01',v:0}],'v','Adesão','%','#aaa');
assert.match(zero,/: 0\\.0 %/,'zero adherence is a valid measurement');
const empty=chart([],'v','Peso','kg','#aaa');
assert.match(empty,/Ainda não há registros/);

const root={innerHTML:''};
const db={
 days:{'2026-12-01':{weight:'90'},'2026-12-03':{weight:'89.5'}},
 weeklyCheckins:[
  {date:'2026-12-08',weightKg:88.8,waistCm:99,hipCm:110,adherencePct:80},
  {date:'2026-12-08',weightKg:88.8,waistCm:99,hipCm:110,adherencePct:0},
  {date:'2026-02-30',adherencePct:100}
 ],
 foods:{'2026-12-08':[{protein:32,carbsTotal:18,fat:9}]},
 workouts:{'2026-12-08':[{exercise:'Agachamento'},{exercise:'Remada'}]},
 cardios:{'2026-12-08':[{min:25,km:2}]},
 bodyProfile:{targetWeightKg:80},
 achievementAwards:{dailyStars:{'2026-12-08':3},weeklyMedals:[{}],monthlyTrophies:[]}
};
dashboard(id=>id==='evolutionDashboard25'?root:null,db,'2026-12-08',d=>d,build,chart)();
assert.match(root.innerHTML,/Composição corporal/);
assert.match(root.innerHTML,/Proteína registrada/);
assert.match(root.innerHTML,/Carboidratos totais/);
assert.match(root.innerHTML,/Gorduras registradas/);
assert.match(root.innerHTML,/Meta 80\.0 kg/);
assert.match(root.innerHTML,/: 0\.0 %/);
assert.doesNotMatch(root.innerHTML,/: 80\.0 %/,'duplicate weekly adherence date consolidated to latest saved record');

for(const id of ['evoSchedule','evoAwards','weeklyWeight','weeklyWaist','weeklyHip','bodyHeightCm','bodyTargetWeight','adaptiveHistory','weightHistory','dayHistory']){
 assert.ok(html.includes('id="'+id+'"'),'preserved legacy control '+id);
}
const ids=[...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(x=>x[1]);
assert.equal(ids.length,new Set(ids).size,'DOM ids remain unique');
assert.match(html,/id="evolutionDashboard25"/);
assert.match(html,/<details class="evolution-records">/);
console.log('PASS REV 2.5: inline JS; real-time-scaled date axis; zero adherence; duplicate check-in consolidation; invalid dates; body metrics; macro, workout and cardio series; target reference; legacy controls and unique DOM ids.');
