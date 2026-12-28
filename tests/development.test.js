'use strict';
const assert=require('node:assert/strict');
require('./setup');
const initial=Sim.create();
const clone=s=>Rules.migrate(Sim.rebuild(JSON.parse(JSON.stringify(s))));
const sample=pos=>({id:'p8080',name:'Joueur test',pos,secondary:[],age:21,rating:62,pot:83,training:'auto'});
const total=p=>Object.values(Development.points(p)).reduce((a,b)=>a+b,0);
const forecast=p=>Development.preview(p,Development.active(p));

// Chaque profil entraîne trois aptitudes réelles, sans toucher au général.
const ids=new Set();
for(const pos of Object.keys(POS)){
  const options=Development.options(pos);
  assert.equal(options.length,4);
  for(const role of options){
    const p=sample(pos),before=Sport.skills(p);
    assert.equal(role.pos,pos);
    assert.ok(role.name&&role.text&&role.icon);
    ids.add(role.key);
    assert.equal(new Set(role.skills).size,3);
    assert.ok(role.skills.every(k=>Number.isFinite(before[k])));
    assert.ok(Development.choose(p,role.key));
    const preview=forecast(p);
    assert.equal(preview.weeks,18);
    assert.equal(preview.next,2);
    assert.deepEqual(preview.rows.map(r=>r.aim-r.now),[4,3,2]);
    for(let i=0;i<preview.weeks;i++)Development.week(initial,p);
    assert.equal(forecast(p).left,0);
    assert.equal(total(p),9);
    const expected={...before};
    for(const row of preview.rows)expected[row.key]=row.aim;
    assert.deepEqual(Sport.skills(p),expected);
    assert.equal(p.rating,62);
    assert.equal(p.pot,83);
    const messages=initial.mail;
    Development.week(initial,p);
    assert.equal(initial.mail,messages);
  }
}
assert.equal(ids.size,36);

// Le joueur garde les acquis de son ancien profil pendant la réorientation.
{
  const p=sample('FB');
  assert.equal(Development.choose(p,'buteur'),false);
  assert.equal(Development.choose(p,'constructor'),false);
  assert.equal(Development.active(p),null);
  p.secondary=['FH'];
  assert.ok(Development.choose(p,'buteur'));
  Development.week(initial,p);
  const work=p.tech.work;
  assert.ok(work>0);
  assert.ok(Development.choose(p,'buteur'));
  assert.equal(Development.choose(p,'ancre'),false);
  assert.equal(p.tech.work,work);
  assert.equal(Development.active(p).key,'buteur');
  for(let n=0;n<17;n++)Development.week(initial,p);
  assert.deepEqual(Development.points(p),{kick:4,nerve:3,discipline:2});
  const skilled=Sport.skills(p);
  assert.ok(Development.choose(p,'relance'));
  assert.equal(forecast(p).steps,9);
  assert.deepEqual(Sport.skills(p),skilled);
  for(let n=0;n<18;n++){
    Development.week(initial,p);
    assert.equal(total(p),9);
  }
  assert.deepEqual(Development.points(p),{agility:4,pace:3,vision:2});
  assert.ok(Development.choose(p,''));
  assert.equal(Development.active(p),null);
  assert.equal(total(p),9);
}

// Un même geste peut changer de priorité et perdre un point dans le profil cible.
{
  const p=sample('CE');
  Development.choose(p,'perceur');
  for(let n=0;n<18;n++)Development.week(initial,p);
  Development.choose(p,'fixateur');
  const projection=forecast(p);
  assert.equal(projection.losses.burst,1);
  for(let n=0;n<projection.weeks;n++)Development.week(initial,p);
  for(const row of projection.rows)assert.equal(Sport.skills(p)[row.key],row.aim);
}

// Une reconversion conserve les gains déjà acquis, mais arrête un profil
// destiné à un poste que le joueur ne maîtrise plus.
{
  const centre={...sample('CE'),secondary:['FH']};
  assert.ok(Development.choose(centre,'buteur'));
  Development.week(initial,centre);
  Development.week(initial,centre);
  assert.equal(total(centre),1);
  centre.switchRole={to:'WG',total:8,left:1};
  Sport.week(initial,centre);
  assert.equal(centre.pos,'WG');
  assert.equal(Development.active(centre),null);
  assert.equal(centre.tech.focus,'');
  assert.equal(total(centre),1);
  assert.ok(Development.choose(centre,'verrou'));
}

// Le plafond des aptitudes reste à 99, même au sommet du général.
{
  const star={...sample('WG'),rating:100,pot:99};
  assert.ok(Development.choose(star,'finisseur'));
  const projection=forecast(star);
  assert.ok(projection.left<9);
  for(let i=0;i<20;i++)Development.week(initial,star);
  assert.equal(total(star),projection.left);
  assert.ok(Object.values(Sport.skills(star)).every(n=>n<=99));
  assert.equal(forecast(star).next,0);
}

// Les séances suivent l'horloge de la carrière, même pour un joueur dont
// le général ne progresse plus. Le temps de reprise se passe au repos.
{
  const game=Sim.create(),pro=game.players[game.line[0]],kid=game.academy[0];
  pro.eligible=false;
  pro.pot=pro.rating;
  pro.injury=1;
  assert.ok(Development.choose(pro,'mobile'));
  const skillBefore=Sport.skills(pro).stamina;
  const youthRole=Development.options(kid.pos)[0];
  assert.ok(Development.choose(kid,youthRole.key));
  assert.ok(Development.pause(pro));
  assert.ok(Sim.tick(game));
  assert.equal(pro.tech.work,0);
  assert.ok(kid.tech.work>0);
  const saved=clone(game);
  const p=saved.players[pro.id],junior=saved.academy.find(q=>q.id===kid.id);
  assert.deepEqual(junior.tech,kid.tech);
  for(let week=0;week<3;week++){
    assert.ok(p.returnPlan&&Development.pause(p));
    assert.ok(Sim.tick(saved));
    assert.equal(p.tech.work,0);
  }
  assert.equal(p.returnPlan,undefined);
  assert.ok(total(junior)>0);
  const tech=structuredClone(junior.tech);
  assert.equal(Sim.promote(saved,junior),'');
  assert.deepEqual(saved.players[junior.id].tech,tech);
  p.training='recovery';
  assert.ok(Development.pause(p));
  assert.ok(Sim.tick(saved));
  assert.equal(p.tech.work,0);
  p.training='auto';
  const normal=forecast(p);
  p.training='growth';
  assert.ok(forecast(p).weeks<normal.weeks);
  p.training='auto';
  for(let i=0;i<normal.next;i++)assert.ok(Sim.tick(saved));
  assert.equal(Sport.skills(p).stamina,skillBefore+1);
  assert.equal(p.rating,pro.rating);
  saved.line[0]=p.id;
  saved.week=Sim.next(saved).week;
  assert.ok(Sim.start(saved));
  const side=saved.live.home.id===saved.id?saved.live.home:saved.live.away;
  assert.equal(side.lineup[0].id,p.id);
  assert.equal(side.lineup[0].skills.stamina,skillBefore+1);
}
console.log('36 profils, progrès techniques, réorientation, reprise, académie et effet en match vérifiés.');
