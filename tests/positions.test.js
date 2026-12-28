'use strict';
const assert=require('node:assert/strict');
require('./setup');

const s=Sim.create();
const clone=world=>Rules.migrate(Sim.rebuild(JSON.parse(JSON.stringify(world))));
const all=world=>Sim.all(world).concat(world.academy);
const roster=all(s),before=s.rng;
const named=name=>roster.find(p=>p.name===name);
assert.deepEqual(Positions.all(named('Thomas Ramos')),['FB','FH']);
assert.deepEqual(Positions.all(named('Blair Kinghorn')),['FB','WG','FH']);
assert.deepEqual(Positions.all(named('Cyril Baille')),['PR']);
assert.equal(Positions.label(named('Thomas Ramos')),[POS.FB,POS.FH].join(' · '));

// La polyvalence reste minoritaire, y compris parmi les joueurs créés.
for(const group of [roster.filter(p=>!p.generated),roster.filter(p=>p.generated)]){
  const versatile=group.filter(p=>Positions.secondary(p).length);
  assert.ok(versatile.length>0&&versatile.length<group.length/2);
}
for(const p of roster){
  const roles=Positions.all(p);
  assert.equal(roles[0],p.pos);
  assert.equal(roles.length,new Set(roles).size);
  assert.ok(roles.length<=3);
  for(const role of roles.slice(1)){
    assert.ok(Positions.targets(p).includes(role));
    assert.ok(!['PR','HK'].includes(role),'Première ligne sans reconversion');
  }
  for(const role of Object.keys(POS))assert.equal(Positions.canPlay(p,role),roles.includes(role));
}
assert.equal(s.rng,before);
const restored=clone(s);
assert.deepEqual(all(restored).map(Positions.all),roster.map(Positions.all));
assert.equal(restored.rng,before);

// Les deux recruteurs cherchent un espoir polyvalent et un 15 de métier ou de formation.
const wing=named('Louis Bielle-Biarrey');
assert.equal(wing.pos,'WG');
assert.equal(Sim.scout(s,s.scouts[1].id,{player:wing.id,pos:'FB'}),'');
assert.equal(Sim.scout(s,s.scouts[0].id,{youth:true,profile:'multi',nat:'ENG',months:3}),'');
for(let i=0;i<4;i++)assert.ok(Sim.tick(s));
assert.ok(s.reports[wing.id]>0);
assert.ok(s.prospects.length);
for(const {p} of s.prospects){
  assert.equal(p.profil,'multi');
  assert.ok(Positions.secondary(p).length>0);
}
const prospect=s.prospects[0].p,initial=Positions.all(prospect);
assert.equal(Youth.accept(s,prospect.id,true),'');
assert.equal(Sim.promote(s,prospect),'');
assert.deepEqual(Positions.all(clone(s).players[prospect.id]),initial);

// Fin de reconversion et conservation de l'ancien poste après rechargement.
const player=named('Thomas Ramos');
player.injury=0;
player.switchRole={to:'FH',total:3,left:1};
Sport.week(s,player);
assert.equal(player.pos,'FH');
assert.ok(!player.switchRole);
assert.deepEqual(Positions.all(clone(s).players[player.id]),['FH','FB']);
assert.ok(!Positions.targets(player).includes('PR'));
assert.deepEqual(Positions.secondary({pos:'CE',secondary:['PR','WG','WG','CE','???']}),['WG']);
assert.ok(Positions.canPlay({pos:'CE',previousPos:'BR',secondary:[]},'BR'));

// Le 10 peut jouer 9 et le 15 peut jouer 10. Quand il manque un joueur,
// le troisième siège, réservé au banc, doit rester vacant.
const ten={id:'a',pos:'FH',secondary:['SH'],rating:84};
const fullback={id:'b',pos:'FB',secondary:['FH'],rating:90};
const winger={id:'c',pos:'WG',secondary:['FB'],rating:76};
const opener={id:'d',pos:'FH',secondary:[],rating:82};
const roles=['SH','FH','FB'];
const assign=players=>Positions.assign(players,roles,p=>p.rating,2);
assert.deepEqual(assign([ten,fullback]),[ten,fullback,null]);
assert.deepEqual(assign([ten,fullback,winger]),[ten,fullback,winger]);
const list=[opener,fullback,ten];
assert.deepEqual(assign(list),[ten,opener,fullback]);
assert.deepEqual(list,[opener,fullback,ten]);
assert.deepEqual(Positions.assign([ten,fullback],['FH','FH','FH']),[ten,fullback,null]);
assert.deepEqual(Positions.assign([ten,fullback],['PR','HK']),[null,null]);

// L'optimisation complète du groupe réutilise la même chaîne sans hors-poste.
const squad=KIT.map((pos,i)=>({id:'s'+i,pos,secondary:[],fitness:100,form:7,rating:80}));
for(const [i,p] of [[8,ten],[9,fullback],[14,winger]])Object.assign(squad[i],p);
const ids=Sim.optimal(squad);
assert.equal(new Set(ids).size,23);
ids.forEach((id,i)=>assert.ok(Positions.canPlay(squad.find(p=>p.id===id),KIT[i])));
console.log('Monopostes, polyvalence, formation, reconversion, reprise et priorité au XV vérifiés.');
