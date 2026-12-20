import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.lastIndexOf('<script>'),end=html.indexOf('</script>',start);
assert.ok(start>=0&&end>start,'inline application script exists');
const source=html.slice(start+8,end);
new Function(source);
function extract(name){
 const marker='function '+name+'(';
 const start=source.indexOf(marker);assert.ok(start>=0,'missing '+name);
 let i=source.indexOf('{',start),depth=0,quote=null,escape=false;
 for(;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return source.slice(start,i+1);}
 throw new Error('unterminated '+name);
}
const build=new Function(extract('buildEvolutionMetricRecords')+';return buildEvolutionMetricRecords;')();
const daily=build({days:{'2026-12-01':{weight:'90'},'2026-12-03':{weight:'89.5'}},weeklyCheckins:[]});
assert.deepEqual(daily.map(x=>x.weightKg),[90,89.5]);
const mixed=build({days:{'2026-12-01':{weight:'90'},'2026-12-08':{weight:'89'}},weeklyCheckins:[{date:'2026-12-01',weightKg:90,waistCm:101,hipCm:112},{date:'2026-12-08',weightKg:88.8,waistCm:99,hipCm:110}]});
assert.equal(mixed.length,2);
assert.equal(mixed[1].weightKg,88.8);
assert.equal(mixed[0].waistCm,101);
assert.equal(mixed[1].hipCm,110);
const missing=build({days:{'2026-12-01':{weight:''}},weeklyCheckins:[{date:'2026-12-02',weightKg:0,waistCm:null,hipCm:''}]});
assert.equal(missing.length,0);
const bad=build({days:{'bad-date':{weight:70},'2026-02-30':{weight:71}},weeklyCheckins:[{date:'2026-01-01',weightKg:'bad',waistCm:0,hipCm:105}]});
assert.equal(bad.length,1);
assert.equal(bad[0].hipCm,105);
assert.match(html,/id="bodyMetricsDashboard"/);
assert.match(source,/renderBodyMetricsDashboard\(\)/);
console.log('PASS REV 2.4: inline JS compiles; daily/weekly merge, same-date consolidation, waist/hip, invalid/missing values and empty state validated.');
