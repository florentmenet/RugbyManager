/* Depuis RugbyManager, lancer node tests/balance.test.js */
'use strict';
const assert=require('node:assert/strict');
require('./setup');
const clone=s=>Sim.rebuild(JSON.parse(JSON.stringify(s)));
const gains={academy:8,medical:5,training:6,network:8,recovery:1,vip:2.4,pitch:3};
const demo=Sim.create();
for(const [key,limit] of Object.entries(gains)){
  const curve=[1,2,3,4,5].map(level=>Finance.effect(demo,key,level));
  assert.equal(curve[0],0);
  assert.equal(curve[4],limit);
  for(let i=1;i<curve.length;i++)assert(curve[i]>curve[i-1]);
}
assert.equal(Finance.academyLimit(demo,1),28);
assert.equal(Finance.academyLimit(demo,5),34);

// Une semaine identique doit donner des écarts de progression maîtrisés.
const base=clone(demo),elite=clone(demo);
elite.facility.training=elite.facility.academy=5;
const pro=Sim.squad(base).find(p=>p.rating<p.pot&&p.age<30);
Sim.tick(base);Sim.tick(elite);
const ratio=(a,b)=>a.growth/b.growth;
assert(Math.abs(ratio(elite.players[pro.id],base.players[pro.id])-1.06)<1e-8);
assert(Math.abs(ratio(elite.academy[0],base.academy[0])-1.08)<1e-8);
// Un réseau supérieur améliore la précision sans fabriquer des joueurs plus forts.
const left=clone(demo),right=clone(demo);
right.facility.network=5;
const targetId=Sim.all(left).find(p=>p.club&&p.club!==left.id).id;
for(const s of [left,right]){
  assert.equal(Sim.scout(s,s.scouts[0].id,{youth:true,nat:'FRA',months:9}),'');
  assert.equal(Sim.scout(s,s.scouts[1].id,{player:targetId}),'');
  for(let n=0;n<4;n++)Sim.tick(s);
}
assert.equal(right.reports[targetId]-left.reports[targetId],8);
assert.deepEqual(left.prospects.map(q=>q.p),right.prospects.map(q=>q.p));
assert(right.prospects.every(q=>Number.isInteger(q.p.rating)&&Number.isInteger(q.p.pot)));
assert.equal(right.prospects[0].precision,8);

// Les salaires de référence sont indépendants du nombre de changements du mode JIFF.
const cases=[['stade-toulousain',11000],['oyonnax',6615],['chambery',2835],['nantes',1553],['leinster',13500]];
for(const [id,target] of cases){
  const s=Sim.create(id),before=Sim.wages(s),normal=s.cap;
  assert.equal(s.finance.caps.extra,Math.round(target*.06));
  assert.equal(s.finance.caps.strictExtra,Math.round(target*.03));
  s.strict=true;Finance.adjust(s);
  const strict=s.cap;
  assert.equal(strict,Math.max(target,before)+Math.round(target*.03));
  s.strict=false;Finance.adjust(s);
  assert.equal(s.cap,normal);
  Sim.squad(s)[0].wage+=45;
  for(let i=0;i<4;i++){s.strict=!s.strict;Finance.adjust(s)}
  assert.equal(s.cap,normal);
  const old=clone(s);
  delete old.finance.caps;
  old.cap-=Math.round(target*.06);
  Rules.migrate(old);
  assert.equal(old.cap,normal);
  assert.equal(Rules.migrate(clone(old)).cap,normal);
  console.log(id+' · plafonds standard et strict '+normal+' et '+strict+' k€');
}

// Si le sélectionneur est actif à l’import, l’enveloppe du club reste la seule à modifier.
const dual=Sim.create('oyonnax');
dual.coach.offers.push({id:'select-FRA',budget:1300});
Office.take(dual,'select-FRA');
const ordinary=dual.cap;
Office.swap(dual);
delete dual.finance.caps;
dual.alt.cap-=397;
Rules.migrate(dual);
assert.equal(dual.id,'select-FRA');
assert.equal(dual.cap,0);
assert.equal(dual.alt.cap,ordinary);
Office.swap(dual);
assert.match(Business.unavailable(dual,Sim.all(dual).find(p=>p.name==='Antoine Dupont')),/sportif/);
for(let n=0;n<52;n++)Sim.tick(dual);
assert.equal(dual.finance.record.length,12);
assert.equal(dual.finance.record.filter(r=>r.parts['Salaires des joueurs']<0).length,12);
assert.equal(Sim.newSeason(dual),true);
assert.equal(dual.finance.caps.year,2027);
assert.equal(dual.prospects.filter(q=>q.local).length,6);
assert.equal(dual.academy.filter(p=>p.generated===2027).length,0);
console.log('Infrastructures, salaires, reprise du double mandat et douze périodes comptables validés.');
