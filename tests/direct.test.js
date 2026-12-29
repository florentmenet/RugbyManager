'use strict';
const assert=require('node:assert/strict');
require('./setup');
const clone=v=>JSON.parse(JSON.stringify(v));
const side=id=>({id,manual:true,lineup:KIT.map((pos,i)=>({name:'Joueur '+(i+1),id:id+i,rating:75,fitness:100,pos}))});
const match=(seed=2026)=>Match.start(side('a'),side('b'),seed);

// Le carnet garde ses annonces par équipe, sans transférer l'usure au nom.
const w=Sim.create('oyonnax');
const idea={name:'La Basque',jump:4,decoy:5,finish:2,release:'maul'};
assert.ok(Direct.program(w,0,{...idea,decoy:4}));
assert.ok(Direct.program(w,0,{...idea,name:'<x>'}));
assert.equal(Direct.program(w,0,idea),'');
const b=w.directByTeam[w.id],before=w.players[w.line[1]].fitness;
assert.equal(Direct.practice(w,b.active),'');
assert.ok(Direct.practice(w,b.active));
assert.equal(w.players[w.line[1]].fitness,before-2);
b.fifty=true;
const sample=match();
sample.home.id=w.id;
Direct.attach(w,sample.home);
sample.minute=20;
sample.decision={s:0,minute:20,distance:25,chances:{touch:1},touch:1};
const resumed=clone(sample);
assert.ok(Match.decide(resumed,'touch'));
assert.equal(resumed.events.find(e=>e.type==='try').playerId,resumed.home.lineup[1].id);
assert.match(resumed.events.find(e=>e.type==='combo').text,/Basque/);
const call=resumed.home.strategy.calls[0];
assert.equal(b.calls[0].seen,0);
const first=Direct.routine(resumed.home).edge;
call.used=16;
assert.ok(Direct.routine(resumed.home).edge<first);
Direct.archive(w,resumed);
assert.equal(b.calls[0].seen,16);
assert.equal(Direct.program(w,1,{...idea,name:'Basque bis'}),'');
assert.equal(b.calls[0].seen,16);
assert.equal(Direct.program(w,1,{...idea,release:'wide',finish:14}),'');
assert.equal(b.calls[0].seen,0);
assert.equal(b.calls[0].level,0);
const games=Array.from({length:24},(_,i)=>{
  const game=match(i);
  game.home.id=w.id;
  Direct.attach(w,game.home);
  const completed=Match.finish(clone(game));
  assert.deepEqual(completed.events,Match.finish(game).events);
  assert.equal(completed.stats.fifty?.[0]||0,completed.events.filter(e=>e.type==='fifty').length);
  assert.equal(completed.stats.fiftyWon?.[0]||0,completed.events.filter(e=>e.type==='fifty'&&e.text.includes('Lancer conservé')).length);
  return completed;
});
assert.ok(games.some(g=>g.stats.fiftyWon?.[0]>0));
assert.ok(games.some(g=>g.stats.fifty?.[0]>g.stats.fiftyWon?.[0]));

// Un jaune à cheval sur la pause restitue les rôles initiaux après dix minutes.
const game=match();
game.minute=40;
const ten=game.home.lineup[9];
ten.yellowUntil=49;
assert.ok(Direct.cover(game.home,'back'));
const foot=()=>Direct.adjust(game.home,{foot:0,passing:0,def:0,run:0}).foot;
assert.ok(foot()>0);
Match.step(game);
assert.ok(foot()>0);
Match.step(game);
assert.equal(game.home.cover,undefined);
assert.equal(ten.yellowUntil,0);
assert.equal(game.home.lineup[9].id,ten.id);
assert.equal(game.home.subs,0);
assert.equal(ten.minutes,0);
assert.ok(game.events.some(e=>e.type==='return'&&e.minute===49&&e.playerId===ten.id));

// Seule la situation choisie doit être proposée, en conservant la main ensuite.
for(const key of ['tight','penalty','card']){
  const world={id:'a'};
  let triggered=false;
  for(let i=0;i<80;i++){
    const m=match(i);
    m.away.manual=false;
    assert.ok(Direct.skip(world,m,{[key]:true}));
    assert.ok(m.home.manual);
    assert.ok(!m.home.watchPenalty);
    if(m.done)continue;
    if(key==='tight')assert.ok(m.minute>=65&&Math.abs(m.score[0]-m.score[1])<=7);
    if(key==='penalty')assert.ok(m.decision&&m.minute>=60&&Math.abs(m.score[0]-m.score[1])<=7);
    if(key==='card')assert.ok(m.home.lineup.some(p=>p.red||p.yellowUntil));
    Match.finish(m);assert.ok(m.done);
    triggered=true;break;
  }
  assert.ok(triggered,key);
}

// Une journée réelle de Pro D2, avec son départage et ses bonus. Il n'y a
// ni publication anticipée ni second tirage après rechargement du direct.
const world=Sim.create('oyonnax');
const last=Sim.fixtures(world).filter(f=>f.stage==='Saison régulière').at(-1);
while(world.week<last.week)assert.ok(Sim.tick(world));
assert.ok(Sim.start(world));
assert.equal(world.live.multiplex.games.length,7);
assert.ok(Direct.standings(world,world.live).games.every(g=>!g.score[0]&&!g.score[1]));
for(let i=0;i<8;i++)Match.step(world.live);
const restored=Sim.rebuild(clone(world));
assert.deepEqual(Direct.standings(world,world.live),Direct.standings(restored,restored.live));
const pending=Sim.league(restored).fixtures.filter(f=>f.week===last.week);
assert.equal(pending.filter(f=>f.score).length,0);
Match.finish(restored.live);
const final=Direct.standings(restored,restored.live);
assert.ok(Sim.tick(restored));
assert.deepEqual(Calendar.table(Sim.league(restored)),final.rows);
for(const g of final.games){
  const fixture=pending.find(f=>f.home===g.home&&f.away===g.away);
  assert.deepEqual(fixture.score,g.score);
  assert.deepEqual(fixture.tries,g.tries);
}
assert.equal(restored.last.multiplex,undefined);
console.log('Carnet, 50:22, infériorité, alertes et multiplex de Pro D2 vérifiés.');
