/* Depuis RugbyManager, lancer node tests/negotiation.test.js */
'use strict';
const assert=require('node:assert/strict');
require('./setup');
const clone=s=>Sim.rebuild(JSON.parse(JSON.stringify(s)));
const submit=(s,p,o)=>Business.bid(s,p,o.fee,o.pay,o.years,o);
const world=Sim.create();
const target=Sim.all(world).find(p=>p.club&&p.club!==world.id&&p.contract===1&&p.rating>=80&&p.age<=29&&!Business.unavailable(world,p));
const initial=Business.proposal(world,target),noBonus=Business.proposal(world,target,'cash'),lowWage=Business.proposal(world,target,'cap');
assert(lowWage.pay<initial.pay&&lowWage.bonus>initial.bonus);
assert(noBonus.bonus===0&&noBonus.pay>initial.pay);
for(const offer of [initial,noBonus,lowWage]){
  const game=clone(world),p=game.players[target.id],funds=game.budget;
  assert.equal(submit(game,p,offer),'');
  assert.equal(game.budget,funds-offer.fee-offer.bonus);
  assert.equal(p.wage,offer.pay);
  assert.equal(p.club,game.id);
  assert.equal(p.contract,offer.years);
  assert.equal(Business.negotiation(game,p),null);
}
{
  const game=clone(world),p=game.players[target.id],funds=game.budget;
  assert.match(submit(game,p,{...initial,fee:funds+1}),/Budget/);
  assert.match(submit(game,p,{...initial,pay:game.cap+1}),/Plafond/);
  assert.equal(Business.negotiation(game,p),null);
  const low={...initial,fee:1,pay:1,years:1};
  assert(submit(game,p,low));
  assert.equal(p.club,target.club);
  assert.equal(game.budget,funds);
  assert.equal(p.neg.round,1);
  assert(p.neg.counter.fee<initial.fee&&p.neg.counter.fee>1);
  const again=clone(game),q=again.players[p.id];
  assert.match(submit(again,q,low),/inchangée/);
  assert.equal(q.neg.round,1);
  assert.equal(submit(again,q,Business.proposal(again,q)),'');
  assert.equal(q.club,again.id);
  assert.equal(q.neg,undefined);
  assert(submit(game,p,{...low,fee:2}));
  assert.match(submit(game,p,{...low,fee:3}),/six semaines/);
  assert(Business.unavailable(game,p));
  game.week+=6;
  assert.equal(Business.unavailable(game,p),'');
}
{
  const game=clone(world),p=game.players[target.id];
  game.deals.push({type:'race',id:p.id,from:p.club,to:'oyonnax',end:Business.day(game)+3,fee:initial.fee+100});
  assert(submit(game,p,initial));
  const offer=Business.proposal(game,p);
  assert.equal(offer.fee,initial.fee+100);
  assert.equal(submit(game,p,offer),'');
  assert.equal(game.deals.length,0);
}
{
  const game=Sim.create('oyonnax'),star=Sim.all(game).find(p=>p.name==='Antoine Dupont');
  game.cap=game.budget=100000;
  assert.match(submit(game,star,Business.proposal(game,star)),/sportif/);
  assert.notEqual(star.club,game.id);
}
{
  const game=Sim.create('oyonnax');
  const players=Sim.all(game);
  const smith=players.find(p=>p.name==='Marcus Smith');
  assert.equal(Business.marketInterest(game,smith),'closed');
  game.reports[smith.id]=100;
  assert.equal(Business.marketInterest(game,smith),'closed');
  assert.equal(Business.marketInterest(game,Sim.squad(game)[0]),'');
  const prospect=players.find(p=>p.club&&p.club!==game.id&&p.contract>1&&!Business.unavailable(game,p));
  assert.equal(Business.marketInterest(game,prospect),'unknown');
  assert.equal(Sim.scout(game,game.scouts[0].id,{player:prospect.id}),'');
  Sim.tick(game);
  assert.equal(Business.marketInterest(game,prospect),'open');
  const saved=clone(game);
  assert.equal(Business.marketInterest(saved,saved.players[prospect.id]),'open');
  prospect.blocked=game.id;
  prospect.until=Business.day(game)+6;
  assert.equal(Business.marketInterest(game,prospect),'closed');
  game.week+=6;
  assert.equal(Business.marketInterest(game,prospect),'open');
}
{
  const game=clone(world),p=Sim.squad(game).find(p=>p.rating<75);
  const fee=Sim.cost(p);
  const t=Object.values(game.teams).find(t=>Economy.canBuy(game,t,p,fee*1.25));
  assert(t);
  const d={type:'bid',id:p.id,from:game.id,to:t.id,end:Business.day(game)+3,fee};
  game.deals.push(d);
  assert.equal(Business.counterSale(game,p,d,fee*2),'');
  assert.equal(game.deals.length,0);
  assert.equal(p.club,game.id);
  game.deals.push(d);
  assert.equal(Business.counterSale(game,p,d,fee+1),'');
  assert.equal(d.fee,fee+1);
  assert(Business.counterSale(game,p,d,fee+2));
  assert.equal(p.club,game.id);
  const money=game.budget;
  assert.equal(Business.send(game,p,t,d.fee,true),'');
  assert.equal(game.budget,money+fee+1);
  assert.equal(p.club,t.id);
}
console.log('Négociations, primes, contre-offres, concurrence et ventes vérifiées.');
