'use strict';
const assert=require('node:assert/strict');
require('./setup');
const save=game=>Sim.rebuild(JSON.parse(JSON.stringify(game)));
const base=Sim.create();
const fixture=Sim.next(base),side=fixture.home===base.id?0:1;
base.week=fixture.week;
const us=m=>side===0?m.home:m.away;
const out=base.line[0],sub=base.line[16];
const rule=(s,minute,condition)=>assert.equal(MatchPlan.program(s,out,sub,minute,condition),'');
function live(minute,condition){
  const s=save(base);
  rule(s,minute,condition);
  assert(Sim.start(s));
  return s.live;
}

// Le jeu attend la réponse du manager, y compris après rechargement.
const game=save(base);
rule(game,5,'clock');
assert(MatchPlan.program(game,out,game.line[17],15,'clock'));
assert(MatchPlan.program(game,game.line[2],sub,10,'tired'));
assert(MatchPlan.program(game,game.line[2],game.line[17],6,'clock'));
assert(Sim.start(game));
const m=game.live;
Match.step(m,true);
if(m.decision){
  Match.decide(m,m.decision.recommend);
  MatchPlan.check(m,true);
}
assert.deepEqual(m.suggestion,{side,out,sub,medical:false});
const restored=save(game).live;
Match.step(restored,true);
assert.equal(restored.minute,5);
assert(MatchPlan.respond(restored,true));
assert.equal(us(restored).lineup[0].id,sub);
assert.equal(us(restored).subs,1);
assert(!MatchPlan.respond(restored,true));
assert(MatchPlan.respond(m,false));
MatchPlan.check(m,true);
assert(!m.suggestion);
assert.equal(us(m).lineup[0].id,out);
assert.equal(us(m).subs,0);

// Une consigne peut se déclencher avant sa minute de repli.
for(const [condition,gap] of [['behind',-8],['ahead',10]]){
  const match=live(70,condition);
  match.score[side]=Math.max(0,gap);
  match.score[1-side]=Math.max(0,-gap);
  match.minute=35;
  MatchPlan.check(match,true);
  assert(!match.suggestion);
  match.minute=40;
  MatchPlan.check(match,true);
  assert.equal(match.suggestion.out,out);
}
const scrum=live(65,'scrum');
scrum.incidents={scrums:[{side:1-side},{side}]};
MatchPlan.check(scrum,true);
assert(!scrum.suggestion);
scrum.incidents.scrums.push({side});
MatchPlan.check(scrum,true);
assert.equal(scrum.suggestion.sub,sub);
const tired=live(70,'tired');
us(tired).lineup[0].energy=65;
MatchPlan.check(tired,false);
assert.equal(us(tired).lineup[0].id,sub);
assert(!tired.suggestion);

// Une exclusion temporaire décale la consigne. Si le remplaçant est
// déjà entré manuellement à un autre poste, l'adjoint annule sa proposition.
const suspended=live(30,'clock');
suspended.minute=30;
us(suspended).lineup[0].yellowUntil=35;
MatchPlan.check(suspended,true);
assert(!suspended.suggestion);
suspended.minute=35;
us(suspended).lineup[0].yellowUntil=0;
MatchPlan.check(suspended,true);
assert.equal(suspended.suggestion.sub,sub);
const manual=live(55,'clock');
assert(Match.sub(manual,side,2,16));
manual.minute=55;
MatchPlan.check(manual,true);
assert(!manual.suggestion);
assert.equal(us(manual).lineup[0].id,out);
assert.equal(us(manual).lineup[2].id,sub);

// Les rotations de l'adjoint préservent les deux joueurs jusqu'à la 75e.
const auto=save(base);
rule(auto,75,'clock');
assert(Sim.tick(auto));
assert(auto.last.events.some(e=>e.type==='sub'&&e.playerId===sub&&e.minute===75));
assert(!auto.last.suggestion);
assert.deepEqual(MatchPlan.plans(auto),[]);

// Un remplaçant en reprise est limité au temps réellement passé sur le terrain.
const recovery=save(base);
recovery.players[sub].returnPlan={start:Business.day(recovery),limit:20};
assert(Sim.start(recovery));
const match=recovery.live;
match.minute=30;
assert(Match.sub(match,side,0,16));
MatchPlan.check(match,true);
assert(!match.suggestion);
us(match).lineup[0].minutes=20;
match.minute=50;
MatchPlan.check(match,true);
assert(match.suggestion.medical);
assert.equal(match.suggestion.out,sub);
assert(MatchPlan.respond(match,true));
assert.notEqual(us(match).lineup[0].id,sub);

// En simulation, la limite médicale prime sur une consigne plus tardive.
const staff=save(base);
staff.players[out].returnPlan={start:Business.day(staff),limit:30};
rule(staff,65,'clock');
assert(Sim.tick(staff));
assert.equal(staff.players[out].season.minutes,30);
assert(staff.last.events.some(e=>e.type==='sub'&&e.playerId===sub&&e.minute===30));

// La semaine de guérison précède trois semaines complètes de reprise.
const pre=Sim.create(),player=pre.players[pre.line[0]];
player.injury=1;
assert(Sim.tick(pre));
assert.equal(player.injury,0);
for(let week=0;week<3;week++){
  assert.equal(player.returnPlan.limit,30);
  assert.equal(Business.day(pre)-player.returnPlan.start,week);
  assert(Sim.tick(pre));
}
assert.equal(player.returnPlan,undefined);
console.log('Changements conditionnels, délégation, sauvegarde et reprise sur trois semaines vérifiés.');
