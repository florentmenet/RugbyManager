'use strict';
const assert=require('node:assert/strict');
require('./setup');

// Équipes identiques, domicile alterné, mêmes graines pour les trois séries.
const team=id=>({id,name:id,intensity:'normal',tactic:'balanced',
  lineup:KIT.map((pos,i)=>({id:id+i,name:id+i,pos,rating:75,fitness:100,age:26}))});
function game(mode,i){
  const home=team('A'),away=team('B');
  if(mode)(i%2?away:home).strategy={discipline:mode};
  return Match.start(home,away,'ruck-'+i);
}
function series(mode){
  const n=1024,totals={penalties:0,turnovers:0,yellow:0,triesAgainst:0,scoreAgainst:0};
  for(let i=0;i<n;i++){
    const m=Match.finish(game(mode,i)),side=i%2;
    for(const key of ['penalties','turnovers','yellow'])totals[key]+=m.stats[key][side]/n;
    totals.triesAgainst+=m.tries[1-side]/n;
    totals.scoreAgainst+=m.score[1-side]/n;
  }
  return totals;
}
const safe=series('safe'),balanced=series('balanced'),hunt=series('hunt');
for(const key of ['penalties','turnovers','yellow']){
  assert(safe[key]<balanced[key]&&balanced[key]<hunt[key],key);
}
assert(safe.triesAgainst>balanced.triesAgainst&&balanced.triesAgainst>hunt.triesAgainst);
for(const mode of [safe,hunt])assert(Math.abs(mode.scoreAgainst-balanced.scoreAgainst)<1);
console.log('Pénalités par rencontre ·', [safe,balanced,hunt].map(m=>m.penalties.toFixed(2)).join(' / '));

// Une ancienne partie sans réglage doit conserver la même simulation.
const old=Match.finish(game(null,13)),normal=Match.finish(game('balanced',13));
assert.deepEqual(old.stats,normal.stats);
assert.deepEqual(old.events,normal.events);
assert.equal(old.rng,normal.rng);
assert.equal(MatchPlan.discipline(undefined),'balanced');
assert.equal(MatchPlan.discipline({discipline:'inconnu'}),'balanced');

const s=Sim.create('oyonnax');
const fixtures=Sim.fixtures(s);
for(const f of fixtures.slice(0,4)){
  f.score=[0,0];
  const ours=Number(f.away===s.id),stats={penalties:[1,1],turnovers:[2,2]};
  stats.penalties[ours]=f===fixtures[0]?17:11;
  stats.turnovers[ours]=4;
  f.details={stats};
}
s.week=Sim.next(s).week;
assert.deepEqual(MatchPlan.disciplineRecord(s),{games:3,penalties:33,turnovers:12});
for(const id of s.line)s.players[id].fitness=100;
Briefing.assistant(s);
assert.equal(s.news[0].advice,'discipline');
assert.match(s.news[0].text,/Limiter les fautes/);

s.strategy={[s.id]:{defense:'blitz',bench:6}};
assert(!MatchPlan.setDiscipline(s,'inconnu'));
assert(MatchPlan.setDiscipline(s,'safe'));
assert.equal(s.strategy[s.id].bench,6);
assert.equal(s.strategy[s.id].defense,'blitz');
s.staffMemo={};
Briefing.assistant(s);
assert.match(s.news[0].text,/défense glissée/);

// Une consigne changée pendant la rencontre ne modifie pas le réglage de fond.
assert(Sim.start(s));
const ours=m=>m.home.id===s.id?m.home:m.away;
assert.equal(ours(s.live).strategy.discipline,'safe');
Match.step(s.live,true);
ours(s.live).strategy.discipline='hunt';
assert.equal(s.strategy[s.id].discipline,'safe');
const restored=Sim.rebuild(JSON.parse(JSON.stringify(s)));
assert.equal(ours(restored.live).strategy.discipline,'hunt');
assert.deepEqual(Match.finish(s.live).stats,Match.finish(restored.live).stats);

// En duo, les deux consignes doivent coexister dans la même simulation.
const duo=Sim.create('oyonnax'),f=Sim.next(duo),second=f.home===duo.id?f.away:f.home;
assert(Duo.enable(duo,second,'J2'));
MatchPlan.setDiscipline(duo,'safe');
Duo.second(duo,()=>MatchPlan.setDiscipline(duo,'hunt'));
duo.week=f.week;
assert(Sim.tick(duo));
assert(duo.last.done);
for(const t of [duo.last.home,duo.last.away]){
  assert.equal(t.strategy.discipline,t.id===second?'hunt':'safe');
}
console.log('Discipline, consignes du staff, reprise et duo vérifiés.');
