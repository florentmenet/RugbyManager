'use strict';
const assert=require('node:assert/strict');
require('./setup');
const s=Sim.create();
const people=Sim.all(s).concat(s.academy);
const ages=new Set(people.map(p=>p.age));
assert.equal(Object.keys(s.generations).length,ages.size);
for(const age of ages){
  const cohort=people.filter(p=>p.age===age);
  const contenders=cohort.filter(p=>Generations.ceiling(s,p)===100);
  assert.equal(contenders.length,1,'Nombre de joueurs exceptionnels à '+age+' ans');
  const [player]=contenders;
  if(age<19)assert.ok(player.school||s.academy.includes(player));
  else assert.equal(player.rating,Math.max(...cohort.map(p=>p.rating)));
  const hints=cohort.filter(p=>Generations.signal(s,p));
  assert.equal(hints.length,Math.min(10,cohort.length));
  assert.ok(hints.includes(player));
  for(const p of hints){
    assert.ok(Generations.hint(s,p));
    assert.doesNotMatch(Generations.hint(s,p),/100/);
    assert.ok(Sim.range(s,p)[1]<=99);
  }
}
const loaded=Rules.migrate(Sim.rebuild(JSON.parse(JSON.stringify(s))));
assert.deepEqual(loaded.generations,s.generations);
assert.equal(loaded.rng,s.rng);
assert.equal(loaded.intakeSeed,s.intakeSeed);
const other=Sim.create(s.id,s.manager,129);
assert.ok([17,18].some(age=>{
  const key=s.year-age;
  return s.generations[key].id!==other.generations[key].id;
}));

// Atteindre le plafond d'une projection ne garantit pas de le dépasser.
const star=s.players[s.line[8]],regular=Sim.squad(s).find(p=>!Generations.chosen(s,p));
assert.ok(Generations.chosen(s,star));
for(const p of [star,regular]){
  Object.assign(p,{rating:99,pot:99,form:7.6,growth:.99999});
  p.season.minutes=599;
}
assert.equal(Generations.growth(star,false),0);
star.season.minutes=600;
star.form=6.8;
assert.equal(Generations.growth(star,false),0);
star.form=6.9;
assert.ok(Generations.growth(star,false)>0);
star.form=8.5; // La première semaine comprend un match en sélection.
regular.season.minutes=900;
assert.ok(Sim.tick(s));
assert.equal(star.rating,100);
assert.equal(regular.rating,99);
assert.equal(star.pot,99);
assert.deepEqual(Sim.range(s,star),[99,99]);
assert.ok(Sim.tick(s));
assert.equal(star.rating,100);

// Le joueur à 100 influe sur le XV pendant sa présence effective uniquement.
s.week=Sim.next(s).week;
assert.ok(Sim.start(s));
const m=s.live,side=Number(m.away.id===s.id),t=side?m.away:m.home;
const idx=t.lineup.findIndex(p=>p.id===star.id),leader=t.lineup[idx];
assert.ok(idx>=0&&idx<15&&leader.leader100);
assert.equal(Generations.influence(t),1.8);
leader.yellowUntil=10;
assert.equal(Generations.influence(t),0);
leader.yellowUntil=0;
leader.red=true;
assert.equal(Generations.influence(t),0);
leader.red=false;
const second=t.lineup[(idx+1)%15];
second.leader100=true;
assert.equal(Generations.influence(t),1.8);
delete second.leader100;
assert.ok(Match.sub(m,side,idx,20));
assert.equal(Generations.influence(t),0);

// Le tirage suit une génération quand ses joueurs grandissent et se renouvellent.
const key=s.year-17;
const previous=s.generations[key].id;
s.year++;
for(const p of people)p.age++;
const rng=s.rng;
Generations.annual(s);
assert.equal(s.rng,rng);
assert.equal(s.generations[key].id,previous);
const youth=s.generations[s.year-17];
assert.ok(youth&&youth.id!==previous);
assert.equal(s.players[youth.id].age,17);
assert.ok(s.players[youth.id].school);
assert.equal(s.academy.length,6);
assert.ok(youth.watch.includes(youth.id));
console.log('Générations, indices, passage à 100, bonus du XV et nouvelle promotion vérifiés.');
