'use strict';
const assert=require('node:assert/strict');
require('./setup');
let s=Sim.create('stade-toulousain','J1');
const a=s.id,b='union-bordeaux-begles';
assert(!Duo.enable(s,a,'J2'));
assert(!Duo.enable(s,'select-FRA','J2'));
assert(Duo.enable(s,b,'J2'));
assert.notEqual(s.news,s.duo.other.news);
assert.notEqual(s.academy,s.duo.other.academy);
const seedAcademy=[...s.academy,...s.duo.other.academy];
assert.equal(new Set(seedAcademy.map(p=>p.id)).size,12);
const tracked=Sim.all(s).find(p=>p.age<24&&p.club&&!Duo.managed(s,p.club)).id;
s.watch.push(tracked);
s.reports[tracked]=100;
s.tactic='power';
const ledger=s.budget;
assert(Duo.lock(s));
assert.equal(s.week,1);
assert(s.duo.curtain);
assert.equal(s.id,b);
assert(!Duo.lock(s));
s=Sim.rebuild(JSON.parse(JSON.stringify(s)));
Duo.validate(s);
s.duo.curtain=false;
assert.equal(s.watch.length,0);
s.tactic='kick';Sim.cash(s,-50,'Test');
assert.equal(s.duo.other.budget,ledger);
assert(Duo.lock(s));
let duels=0;
while(s.year===2026){
  const week=s.week;
  s.duo.curtain=false;
  Duo.each(s,()=>{
    assert.equal(s.finance.club,s.id);
    assert.equal(s.manager,s.id===a?'J1':'J2');
    assert.equal(s.tactic,s.id===a?'power':'kick');
    assert.equal(s.line.length,23);
    assert.equal(new Set(s.line).size,23);
    assert.equal(s.coach.games,Sim.fixtures(s).filter(f=>f.score).length);
    assert(s.line.every(k=>s.players[k].club===s.id));
    assert(s.news.every(m=>!m.owner||m.owner===s.id));
  });
  assert(Duo.lock(s));
  assert.equal(s.week,week);
  s.duo.curtain=false;
  const ids=s.line.slice(),others=s.duo.other.line.slice();
  assert(Duo.lock(s));
  if(s.duo.reveal){
    ++duels;
    assert.equal(s.week,week);
    const f=Sim.next(s);
    assert(!f.score);
    assert(Duo.simulate(s));
    assert(f.score&&f.details);
    const mine=f.home===s.id?s.last.home:s.last.away;
    assert.deepEqual(new Set(mine.lineup.map(p=>p.id)),new Set(ids));
    assert.deepEqual(new Set((mine===s.last.home?s.last.away:s.last.home).lineup.map(p=>p.id)),new Set(others));
    assert.deepEqual(s.last.score,s.duo.other.last.score);
  }
  assert(s.week>week||s.year>2026);
}
assert(duels>=2);
Duo.each(s,()=>{
  assert.equal(s.history[0].id,s.id);
  assert.equal(s.finance.history.length,1);
  assert.equal(s.coach.age,37);
  assert.equal(s.coach.offers.length,0);
  assert(s.prospects.length>=6);
});
Duo.each(s,()=>{
  if(s.id===a)assert.equal(s.careerRecords[tracked].length,1);
  else assert(!s.careerRecords[tracked]);
});
assert.equal(s.awards.length,1);
Duo.validate(s);
console.log('Carrière à deux validée sur une saison complète,',duels,'duels et une intersaison.');
