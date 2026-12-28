'use strict';
const assert=require('node:assert/strict');
require('./setup');

const squad=id=>({
  id,manual:true,kicker:id+9,
  lineup:KIT.map((pos,i)=>({id:id+i,name:'Joueur '+i,pos,rating:78,fitness:100}))
});
const start=()=>Match.start(squad('a'),squad('b'),1984);
const polyvalent={pos:'CE',secondary:['WG','FH']};
assert.equal(Match.positionCost(polyvalent,9),0);
assert.equal(Match.positionCost(polyvalent,10),0);
assert.equal(Match.positionCost(polyvalent,11),0);
assert.ok(Match.positionCost(polyvalent,8)>0);
assert.ok(Match.positionCost({pos:'CE'},9)>0);
assert.equal(Match.positionCost({pos:'CE',previousPos:'FH'},9),0);

// À aptitudes égales, aucun malus dans le jeu ni sur les tirs au but
// pour un centre capable de jouer à l'ouverture.
const reference=start(),alternate=start();
Object.assign(alternate.home.lineup[9],polyvalent);
assert.deepEqual(Match.finish(alternate).events,Match.finish(reference).events);

// Le sortant est lui-même polyvalent. Le staff doit chercher un numéro 10,
// même si le premier remplaçant a le même poste principal que le sortant.
const game=start(),team=game.home;
Object.assign(team.lineup[9],{pos:'FB',secondary:['FH'],limit:20,minutes:20});
Object.assign(team.lineup[15],{pos:'FB',rating:95});
Object.assign(team.lineup[21],polyvalent);
game.minute=20;
MatchPlan.check(game,true);
assert.equal(game.suggestion.sub,team.lineup[21].id);
const resumed=JSON.parse(JSON.stringify(game));
assert.ok(MatchPlan.respond(resumed,true));
assert.equal(resumed.home.lineup[9].id,team.lineup[21].id);
assert.equal(resumed.home.kicker,team.lineup[21].id);
assert.equal(Match.positionCost(resumed.home.lineup[9],9),0);

// En l'absence de spécialiste, le staff adverse peut déplacer l'arrière
// et lui trouver un remplaçant, sans doubler une place dans les 23.
const s=Sim.create(),fixture=Sim.next(s),enemy=fixture.home===s.id?fixture.away:fixture.home;
const roster=Sim.squad(s).filter(p=>p.pos!=='FH').map(p=>({...p,secondary:[]}));
const fallback=roster.find(p=>p.pos==='FB');
fallback.secondary=['FH'];
const plan=Rival.plan(s,s.id,{[s.id]:roster,[enemy]:Sim.pool(s,s.teams[enemy])},enemy,fixture);
assert.equal(plan.ids[9],fallback.id);
assert.equal(new Set(plan.ids).size,23);

// Les postes de la carrière sont conservés dans le match puis la sauvegarde.
const ramos=Sim.squad(s).find(p=>p.name==='Thomas Ramos');
const index=s.line.indexOf(ramos.id);
[s.line[index],s.line[21]]=[s.line[21],ramos.id];
s.week=fixture.week;
assert.ok(Sim.start(s));
const home=s.live.home.id===s.id,live=JSON.parse(JSON.stringify(s.live));
const substitute=(home?live.home:live.away).lineup[21];
assert.equal(substitute.id,ramos.id);
assert.ok(substitute.secondary.includes('FH'));
assert.equal(Match.positionCost(substitute,9),0);
console.log('Postes secondaires, tirs au but, reprise en direct et recours à un polyvalent vérifiés.');
