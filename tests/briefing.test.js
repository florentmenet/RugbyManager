'use strict';
const assert=require('node:assert/strict');
require('./setup');
const s=Sim.create('oyonnax','Test rapports');
const reports=new Map(),notes=new Set();
function check(w){
  for(const mail of w.news){
    assert.notEqual(mail.section,'Match');
    if(mail.report){
      const r=mail.report;
      assert(r.sections.length===3&&PLANS[r.tactic]);
      assert(r.week>=mail.week);
      if(reports.has(r.fixture))assert.equal(reports.get(r.fixture),mail.id,'rapport en double');
      reports.set(r.fixture,mail.id);
    }
    if(mail.advice)notes.add(mail.id);
  }
}
while(s.week<53){
  check(s);
  const f=Sim.next(s);
  if(f&&f.week===s.week){
    const mail=Briefing.current(s);
    if((f.ko??f.stage!=='Saison régulière')||f.access||Office.derby(s,f))assert(mail,f.stage);
    if(mail)assert.equal(mail.report.opponent,f.home===s.id?f.away:f.home);
  }
  assert(Sim.tick(s));
}
check(s);
const played=Sim.fixtures(s).length;
console.log('Oyonnax',reports.size,'rapports pour',played,'rencontres et',notes.size,'conseils.');
assert(reports.size>=played*.6&&reports.size<played);
assert(notes.size>=5&&notes.size<=18);
const v=Sim.create('select-FRA');
v.reportRate='all';
while(v.week<53){
  if(Sim.next(v)?.week===v.week)assert(Briefing.current(v));
  Sim.tick(v);
}
const w=Sim.create();
const old=JSON.parse(JSON.stringify(w));
delete old.reportRate;old.news=[];
Briefing.upcoming(old,true);
const first=Briefing.current(old);
assert(first&&first.report);
assert.equal(Briefing.send(old,Sim.next(old),true),first);
assert.equal(old.news.length,1);
assert.equal(old.rng,w.rng);
const alt='select-FRA';
w.coach.offers=[{id:alt,budget:550}];Office.take(w,alt);
Office.swap(w);
assert.equal(Briefing.current(w).owner,alt);
Office.swap(w);
assert.equal(Briefing.current(w).owner,w.id);
console.log('Fréquences, sélection, double mandat et unicité des rapports validés.');
