/* Depuis RugbyManager : node tests/career.test.js */
'use strict';
const assert=require('node:assert/strict');
require('./setup');

function checkSheet(s) {
  const ids=new Set(Sim.squad(s).map(p=>p.id));
  assert.equal(s.line.length,23,'Il faut 15 titulaires et 8 remplaçants');
  assert.equal(new Set(s.line).size,23,'Un joueur a été sélectionné deux fois');
  for(const id of s.line){
    assert(ids.has(id),'Joueur absent du groupe : '+id);
    assert.equal(s.players[id].injury,0,'Blessé sur la feuille de match : '+id);
  }
  assert(s.line.slice(0,15).includes(s.captain));
  assert(s.line.slice(0,15).includes(s.kicker));
}

function checkAcademyName(p) {
  const [first,last]=NAME_BANK[p.nat];
  assert(first.some(f=>p.name.startsWith(f+' ') && last.includes(p.name.slice(f.length+1))),
    'Nom inattendu pour '+p.nat+' : '+p.name);
}

function checkSquad(s) {
  const t=Sim.team(s);
  assert(t.national);
  assert.equal(s.academy.length,0);
  assert.equal(s.callups.length,new Set(s.callups).size);
  for(const id of s.callups){
    const p=s.players[id];
    assert(p && p.nat===t.nat && p.eligible,'International non éligible : '+id);
  }
  checkSheet(s);
}

function advance(s) {
  const week=s.week;
  assert.equal(Sim.tick(s),true,'Impossible de simuler la semaine '+week+' de '+s.year);
  assert.equal(s.week,week+1);
  if(Sim.team(s).national)assert(!s.news.some(n=>n.section==='Contrats'),
    'Un sélectionneur ne peut pas prolonger les contrats de club');
  checkSheet(s);
}

function finishSeason(s) {
  assert.equal(Sim.newSeason(s),false,'La saison est encore en cours');
  while(s.week<=52)advance(s);
  assert.equal(s.week,53);
  assert.equal(Sim.tick(s),false);
  assert.equal(Sim.next(s),undefined);
  assert.equal(s.cal.leagues.length,s.year===2026?12:14);
  for(const league of s.cal.leagues){
    assert(league.id.startsWith('NAT2')?s.teams[league.champion]?.league.startsWith('NAT2'):league.teams.includes(league.champion),'Pas de champion en '+league.id);
    assert(league.fixtures.every(f=>f.score?.length===2 && f.score.every(Number.isInteger)));
  }
}

function contractsAndScouting(s) {
  const [renew,expire]=Sim.squad(s).filter(p=>p.contract===1 && p.age<32);
  assert(renew && expire);
  assert(Sim.transfer(s,renew,0,1,3),'Salaire insuffisant accepté');
  assert(Sim.transfer(s,renew,0,s.cap+1,3),'Plafond salarial ignoré');
  assert.equal(renew.contract,1);
  assert.equal(Sim.transfer(s,renew,0,Sim.pay(renew),3),'');
  const veteran=Sim.all(s).find(p=>p.retire===p.age+1);
  assert(veteran);
  assert(Sim.transfer(s,veteran,Sim.cost(veteran),2*Sim.pay(veteran),2),'Contrat dépassant la retraite accepté');

  const target=Sim.all(s).find(p=>p.club && p.club!==s.id && p.age<23 && p.pot-p.rating>10 && !Business.unavailable(s,p) && p.rating<78);
  const scout=s.scouts[0],youth=s.scouts[1];
  const initial=Sim.range(s,target);
  assert(initial[0]<=target.pot && target.pot<=initial[1] && initial[0]<initial[1]);
  const budget=s.budget;
  assert.equal(Sim.scout(s,scout.id,{player:target.id}),'');
  assert(Sim.scout(s,scout.id,{player:target.id}),'Recruteur déjà occupé');
  assert.equal(s.budget,budget-15);
  assert.equal(Sim.scout(s,youth.id,{youth:true,nat:'KOR'}),'');
  const expert=s.staffPool.find(v=>v.role==='scout' && v.quality===5);
  assert(Sim.hire(s,expert.id,0),'Recruteur en mission remplacé');
  advance(s);
  const partial=Sim.range(s,target);
  assert(partial[0]<=target.pot && target.pot<=partial[1]);
  assert(partial[1]-partial[0]<initial[1]-initial[0]);
  assert.equal(Sim.hire(s,expert.id,0),'');
  assert.equal(s.scouts[0].id,expert.id);
  assert.equal(Sim.scout(s,expert.id,{player:target.id}),'');
  advance(s);
  assert.equal(s.reports[target.id],100);
  assert.deepEqual(Sim.range(s,target),[target.pot,target.pot]);

  const fee=Sim.cost(target),salary=Math.ceil(1.05*Sim.pay(target)),before=s.budget;
  assert(Sim.transfer(s,target,0,salary,3),'Indemnité insuffisante acceptée');
  assert.equal(s.budget,before);
  assert.equal(Sim.transfer(s,target,fee,salary,3),'');
  assert.equal(target.club,s.id);
  assert.equal(s.budget,before-fee);
  assert.equal(s.moves[0].id,target.id);

  const director=s.staffPool.find(v=>v.role==='director' && v.quality===5);
  assert.equal(Sim.hire(s,director.id),'');
  assert.equal(s.director.id,director.id);
  while(s.jobs.length && s.week<=13)advance(s);
  assert.equal(s.academy.filter(p=>p.nat==='KOR').length,0);
  assert.equal(s.ylog.length,3);
  assert(s.prospects.length>=2);
  for(const q of [...s.prospects].slice(0,2))assert.equal(Youth.accept(s,q.p.id,true),'');
  assert.equal(s.jobs.length,0);
  const youthPlayers=s.academy.filter(p=>p.nat==='KOR');
  assert(youthPlayers.length>=2);
  youthPlayers.forEach(checkAcademyName);
  const junior=youthPlayers[0];
  const startLevel=junior.rating;
  assert.equal(Sim.promote(s,junior),'');
  assert(!s.academy.includes(junior));
  assert.equal(s.players[junior.id].club,s.id);
  assert.deepEqual(Sim.range(s,junior),[junior.pot,junior.pot]);
  junior.training='growth';
  s.training='youth';
  return {renew:renew.id,expire:expire.id,recruit:target.id,junior:junior.id,startLevel};
}

function longCareer() {
  let s=Sim.create('stade-toulousain','Coach Toulouse',74183);
  checkSheet(s);
  const ids=contractsAndScouting(s);
  const retirements=new Set(),departures=new Set();
  let rising=0,falling=0;
  for(let year=2026;year<2046;year++){
    assert.equal(s.year,year);
    finishSeason(s);
    if(year===2026)assert(s.players[ids.junior].rating>ids.startLevel,'Le jeune promu ne progresse pas');
    const retiring=Sim.all(s).filter(p=>p.age+1>=p.retire);
    const top=Sim.league(s,'TOP14'),up=Sim.league(s,'PROD2').champion;
    const down=Calendar.table(top).at(-1).id;
    const champion=Sim.league(s).champion;
    const access=s.cal.cross.filter(f=>f.access);
    assert.equal(access.length,2);
    for(const f of access){
      const high=Sim.league(s,f.access),low=Sim.league(s,s.teams[f.home].league);
      assert.equal(Calendar.table(high).at(-2).id,f.away);
      const final=low.fixtures.find(v=>v.stage==='Finale');
      assert.equal(final.winner,low.champion);
      assert.equal(f.home,final.winner===final.home?final.away:final.home);
      assert(f.winner);
    }
    const n2=s.cal.cross.find(f=>f.stage==='N2 · Finale');
    assert(n2?.winner);
    assert(Rules.matches(s).every(f=>!!f.score));
    const calendar=new Set();
    for(const f of Rules.matches(s))for(const id of [f.home,f.away]){
      const key=id+'-'+f.week;
      assert(!calendar.has(key),key);
      calendar.add(key);
    }
    // Deux profils réellement observés sur la saison, avant remise à zéro.
    const young=Sim.all(s).filter(p=>p.age<28 && p.retire>p.age+1);
    const played=young.filter(p=>p.season.minutes>=750 && p.form>=6.5 && p.pot<99);
    const unused=young.filter(p=>p.season.minutes<150 && p.pot>p.rating);
    if(retiring.length){
      s.watch.push(retiring[0].id);
      s.reports[retiring[0].id]=100;
    }
    const registry=s.generations;
    const chosen=Object.fromEntries(Object.entries(registry).map(([k,v])=>[k,v.id]));
    assert.equal(Sim.newSeason(s),true);
    assert.equal(s.year,year+1);
    assert.equal(s.week,1);
    assert.equal(s.history.length,year-2025);
    assert.equal(s.history[0].year,year);
    assert.equal(s.history[0].champion,champion);
    for(const f of access){
      assert.equal(s.teams[f.winner].league,f.access);
      assert.equal(s.teams[f.winner===f.home?f.away:f.home].league,f.access==='TOP14'?'PROD2':'NAT');
    }
    assert.equal(s.teams[n2.home].league,'NAT');
    assert.equal(s.teams[n2.away].league,'NAT');
    assert.equal(Sim.league(s,'NAT').teams.length,16);
    assert.equal(Sim.league(s,'TOP14').teams.length,14);
    assert.equal(Sim.league(s,'PROD2').teams.length,16);
    assert.equal(s.teams[up].league,'TOP14');
    assert.equal(s.teams[down].league,'PROD2');
    assert(!s.watch.some(id=>!s.players[id]));
    assert(!Object.keys(s.reports).some(id=>!s.players[id]));
    checkSheet(s);
    if(year===2026){
      for(const id of [ids.renew,ids.recruit,ids.junior]){
        assert.equal(s.players[id].club,s.id);
        assert.equal(s.players[id].contract,2);
      }
      assert.notEqual(s.players[ids.expire].club,s.id);
    }
    for(const p of played)assert(s.players[p.id].pot>s.players[p.id].lastPot);
    for(const p of unused)assert(s.players[p.id].pot<s.players[p.id].lastPot);
    rising+=played.length;
    falling+=unused.length;
    for(const p of retiring){
      assert(!s.players[p.id],'Joueur resté actif après sa retraite');
      assert(p.retire>=38 && p.retire<=42);
      retirements.add(p.retire);
      departures.add(p.id);
    }
    const names=new Set(),cohorts=new Map();
    for(const p of [...Sim.all(s),...s.academy]){
      const key=s.year-p.age;
      if(!cohorts.has(key))cohorts.set(key,[]);
      cohorts.get(key).push(p);
      assert(!departures.has(p.id),'Réapparition d’un retraité');
      assert(p.age<p.retire && p.retire>=38 && p.retire<=42);
      assert(p.pot<=99 && p.rating<=Generations.ceiling(s,p),'Potentiel incohérent pour '+p.name);
      if(p.rating===100)assert(p.pot===99&&Generations.chosen(s,p));
      else assert(p.rating<=p.pot);
      assert.equal(p.season.minutes,0);
      if(p.generated){
        assert(!names.has(p.name),'Doublon de joueur généré : '+p.name);
        names.add(p.name);
      }
    }
    assert.equal(Object.keys(s.generations).length,cohorts.size);
    for(const [key,players] of cohorts){
      const record=s.generations[key];
      assert.equal(players.filter(p=>Generations.chosen(s,p)).length,1);
      if(players.some(p=>chosen[key]===p.id))assert.equal(record.id,chosen[key]);
      assert.equal(players.filter(p=>Generations.signal(s,p)).length,Math.min(10,players.length));
      assert.ok(record.watch.includes(record.id));
    }
    assert(!s.academy.some(p=>p.generated===s.year),'Une candidature a été acceptée sans accord');
    const intake=s.prospects.filter(q=>q.local&&q.p.generated===s.year).map(q=>q.p);
    assert.equal(intake.length,6);
    intake.forEach(checkAcademyName);
    for(const p of intake.slice(0,3))assert.equal(Youth.accept(s,p.id,true),'');
    for(const p of intake.slice(3))assert.equal(Youth.accept(s,p.id,false),'');
    if(s.year===2030){
      assert(Sim.squad(s).some(p=>p.generated>=2027),'Aucune relève en 2030');
      const snapshot=JSON.stringify(s);
      s=Sim.rebuild(JSON.parse(snapshot));
      assert.equal(JSON.stringify(s),snapshot);
      assert(s.names.has(s.academy[0].name));
      checkSheet(s);
    }
  }
  assert.equal(s.year,2046);
  assert.equal(retirements.size,5);
  assert(rising>0 && falling>0);
  assert(Sim.squad(s).some(p=>p.generated>=2040));
  advance(s);
  console.log('Club · 20 saisons jusqu’en 2046, '+departures.size+' retraites, '+rising+' hausses et '+falling+' baisses de potentiel vérifiées.');
}

function nationalCareer() {
  for(const team of NATIONAL){
    const s=Sim.create(team.id);
    checkSquad(s);
    assert.equal(s.callups.length,36);
  }
  const s=Sim.create('select-FRA');
  const outside=Sim.pool(s).find(p=>!s.callups.includes(p.id));
  assert(outside);
  assert(Sim.transfer(s,outside,Sim.cost(outside),2*Sim.pay(outside),1));
  assert.equal(Sim.scout(s,s.scouts[0].id,{player:outside.id}),'');
  advance(s);
  assert(s.reports[outside.id]>0);
  // Un groupe réduit à 23 avec un forfait de dernière minute doit pouvoir jouer.
  s.callups=s.line.slice();
  s.players[s.line[0]].injury=3;
  Sim.ensure(s);
  checkSquad(s);
  while(Sim.next(s).week>s.week)advance(s);
  assert.equal(Sim.start(s),true);
  assert.equal(Sim.tick(s),false,'Le calendrier a avancé pendant un match');
  const score=Match.finish(s.live).score.slice();
  const match=Sim.next(s);
  advance(s);
  assert.deepEqual(match.score,score);
  assert.equal(s.live,null);
  finishSeason(s);
  assert.equal(Sim.newSeason(s),true);
  assert.equal(s.callups.length,36);
  checkSquad(s);
  advance(s);
  console.log('Sélections · '+NATIONAL.length+' groupes vérifiés, saison internationale et reprise en 2027 validées.');
}

nationalCareer();
longCareer();
