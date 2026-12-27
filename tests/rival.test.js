/* node tests/rival.test.js */
'use strict';
const assert=require('node:assert/strict');
require('./setup');
const world=Sim.create();
const teams=Object.values(world.teams);
const by=Object.fromEntries(teams.map(t=>[t.id,[]]));
for(const p of Sim.all(world)){
  if(p.club)by[p.club].push(p);
  if(p.eligible)by['select-'+p.nat]?.push(p);
}
const before=JSON.stringify(world),tactics=new Set(),benches=new Set();
for(const t of teams){
  const first=Sim.fixtures(world,t.id)[0];
  const enemy=first.home===t.id?first.away:first.home;
  const forecast=Rival.plan(world,t.id,by,enemy,first);
  assert(forecast,t.name);
  assert.deepEqual(forecast,Rival.plan(world,t.id,by,enemy,first));
  assert.equal(forecast.ids.length,23);
  assert.equal(new Set(forecast.ids).size,23);
  assert(forecast.ids.slice(0,15).includes(forecast.captain));
  assert(forecast.ids.slice(0,15).includes(forecast.kicker));
  assert(forecast.ids.every(id=>by[t.id].some(p=>p.id===id&&!p.injury)));
  assert(PLANS[forecast.tactic]&&Sport.defense[forecast.strategy.defense]&&Sport.conquest[forecast.strategy.conquest]);
  tactics.add(forecast.tactic);benches.add(forecast.strategy.bench);
}
assert.equal(JSON.stringify(world),before,'Le rapport a modifié la carrière.');
assert(tactics.size>=5&&benches.size>=2);

// Un poste de titulaire disputé entre un cadre fatigué et un jeune plus frais.
const id=world.id,next=Sim.next(world),other=next.home===id?next.away:next.home;
const squad=by[id].filter(p=>p.pos!=='FH');
const original=by[id].find(p=>p.pos==='FH');
const old={...original,age:30,id:'old',rating:90,fitness:78,season:{minutes:910}};
const young={...original,age:21,id:'young',rating:81,fitness:100,season:{minutes:120}};
const injured={...original,id:'injured',rating:99,injury:2};
const group={...by,[id]:[...squad,old,young,injured]};
const game=(week,ko=false)=>({week,home:id,away:other,ko});
function choose(final){
  const fixture=game(10,final);
  const state={...world,week:10,cal:{leagues:[{fixtures:[game(9),fixture,game(11,true)]}]}};
  const choice=Rival.plan(state,id,group,other);
  assert(!choice.ids.includes('injured'));
  return choice;
}
assert.equal(choose(false).ids[9],'young');
assert.equal(choose(true).ids[9],'old');

// Le groupe spécial des Lions peut s'appuyer sur les quatre nations.
const selection={id:'select-LIO',power:93,temporary:true,national:true};
const global={...world,teams:{...world.teams,[selection.id]:selection}};
Cups.index(global,by);
const lions=Rival.plan(global,selection.id,by,'select-AUS');
assert(lions.ids.every(k=>['ENG','IRL','WAL','SCO'].includes(global.players[k].nat)));
assert.equal(Rival.plan(world,id,{...by,[id]:by[id].slice(0,22)},other),null);

// Adaptations en match, respect du banc contrôlé et reprise à l'identique.
while(world.week<Sim.next(world).week)assert(Sim.tick(world));
assert(Sim.start(world));
const m=world.live;
const cpu=m.home.rival?0:1,ai=cpu?m.away:m.home,managed=cpu?m.home:m.away;
assert(ai.rival&&!managed.rival&&managed.manual);
const humanSnapshot=JSON.stringify(managed);
m.weather='Pluie';ai.tactic='wide';
assert(Rival.adapt(m,cpu));assert.equal(ai.tactic,'pick');
ai.lineup[1].yellowUntil=10;m.weather='Couvert';
Rival.adapt(m,cpu);assert.equal(ai.intensity,'low');
assert.equal(ai.tactic,'kick');
ai.lineup[1].yellowUntil=0;m.minute=70;m.score[cpu]=0;m.score[1-cpu]=7;
Rival.adapt(m,cpu);assert.equal(ai.tactic,'offload');assert.equal(ai.intensity,'high');
Rival.adapt(m,1-cpu);assert.equal(JSON.stringify(managed),humanSnapshot);
const copy=JSON.parse(JSON.stringify(m));
assert.deepEqual(Match.finish(copy).score,Match.finish(m).score);
assert.deepEqual(copy.events,m.events);
console.log(teams.length+' équipes, '+tactics.size+' plans, rotations, Lions, adaptations et rechargement validés.');
