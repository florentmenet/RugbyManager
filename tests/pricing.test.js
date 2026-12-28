'use strict';
const assert=require('node:assert/strict');
require('./setup');
const clone=s=>Sim.rebuild(JSON.parse(JSON.stringify(s)));
const offer=(s,p,o)=>Business.bid(s,p,o.fee,o.pay,o.years,o);

// Toutes les sommes sont exprimées en milliers d'euros.
const player=rating=>({age:26,rating,pot:rating,club:'pau',contract:3});
assert.deepEqual([70,80,90].map(n=>Sim.value(player(n))),[25,100,400]);
const p80=player(80);
assert.deepEqual([0,1,2,3,4,5].map(contract=>Sim.cost({...p80,contract})),[0,50,82,100,112,120]);
assert.equal(Sim.cost({...p80,club:''}),0);
assert.ok(Sim.value({...p80,age:35})<Sim.value(p80));
assert.ok(Sim.value({...p80,pot:90})>Sim.value(p80));
assert.equal(Sim.value({...p80,contract:1}),Sim.value(p80));
assert.equal(Sim.pay({...p80,contract:1}),Sim.pay(p80));

const s=Sim.create();
const target=Sim.all(s).find(p=>p.club&&p.club!==s.id&&p.contract===1&&p.rating>=80&&p.age<=29&&!Business.unavailable(s,p));
const seller=s.teams[target.club],funds=seller.market.funds;
const money=s.budget,room=Pricing.room(s),bill=Sim.wages(s);
const deal=Business.proposal(s,target);
assert.ok(deal.bonus>0&&deal.fee>0&&deal.fee<room&&room+1+deal.bonus<money);
assert.equal(deal.fee,Sim.cost(target));
assert.match(offer(s,target,{...deal,fee:room+1}),/Enveloppe/);
assert.equal(s.budget,money);
assert.equal(Pricing.room(s),room);
assert.equal(offer(s,target,deal),'');
assert.equal(s.budget,money-deal.fee-deal.bonus);
assert.equal(Sim.wages(s),bill+deal.pay);
assert.equal(Pricing.room(s),room-deal.fee);
assert.equal(seller.market.funds,funds+deal.fee);

// Pas de revente immédiate, même après une signature libre ou un rechargement.
{
  const game=clone(s),p=game.players[target.id],funds=game.budget,cap=Pricing.room(game);
  const price=Sim.cost(p),club=Object.values(game.teams).find(t=>Economy.canBuy(game,t,p,price));
  assert.ok(club);
  assert.equal(Business.saleDelay(game,p),13);
  assert.match(Sim.sell(game,p),/13 semaines/);
  assert.match(Business.send(game,p,club,price,true),/13 semaines/);
  assert.equal(game.budget,funds);
  assert.equal(Pricing.room(game),cap);
  assert.equal(p.club,game.id);
  game.week+=12;
  assert.equal(Business.saleDelay(game,p),1);
  game.week++;
  assert.equal(Business.saleDelay(game,p),0);
  assert.equal(Business.send(game,p,club,price,true),'');
  assert.equal(game.budget,funds+price);
}
{
  const game=clone(s),p=Sim.all(game).find(p=>p.club&&p.club!==game.id&&p.rating<75&&p.age<28&&!Business.unavailable(game,p));
  p.club='';p.contract=0;
  const funds=game.budget,cap=Pricing.room(game);
  const free=Business.proposal(game,p);
  assert.equal(free.fee,0);
  assert.equal(offer(game,p,free),'');
  assert.equal(Business.saleDelay(game,p),13);
  assert.match(Sim.sell(game,p),/13 semaines/);
  assert.equal(game.budget,funds-free.bonus);
  assert.equal(Pricing.room(game),cap);
}

// La trésorerie reçoit le prix complet, le budget de recrutement en récupère 80 %.
const sold=Sim.squad(s).find(p=>p.rating<75);
const fee=Sim.cost(sold);
const buyer=Object.values(s.teams).find(t=>Economy.canBuy(s,t,sold,fee));
const available=buyer.market.funds;
assert.equal(Business.send(s,sold,buyer,fee,true),'');
assert.equal(s.budget,money-deal.fee-deal.bonus+fee);
assert.equal(buyer.market.funds,available-fee);
assert.equal(Pricing.room(s),room-deal.fee+Math.floor(.8*fee));
assert.equal(Pricing.room(Rules.migrate(clone(s))),Pricing.room(s));
{
  const game=clone(s);
  game.budget=3;
  assert.equal(Pricing.room(game),3);
  game.budget=-2;
  assert.equal(Pricing.room(game),0);
  game.budget=money;
  game.year++;
  assert.equal(Pricing.room(game),Pricing.allocation(game,Sim.team(game)));
  assert.equal(game.finance.market.spent,0);
  assert.equal(game.finance.market.sold,0);
}

// Indemnité de prêt et option débitent chacune une fois la même enveloppe.
{
  const game=clone(s),p=Sim.all(game).find(p=>p.club&&p.club!==game.id&&p.contract>1&&p.rating>=80&&p.age<=23&&!Business.unavailable(game,p));
  const balance=game.budget,room=Pricing.room(game),cost=Sim.cost(p);
  const parent=game.teams[p.club],funds=parent.market.funds;
  assert.equal(Business.loan(game,p,70,13,true),'');
  const fee=Math.round(cost*.065),option=Math.ceil(cost*1.12);
  assert.equal(game.budget,balance-fee);
  assert.equal(Pricing.room(game),room-fee);
  assert.equal(p.loan.option,option);
  assert.equal(parent.market.funds,funds+fee);

  // L'option déjà signée avant la migration reste exerçable au prix convenu.
  const legacy=clone(game),q=legacy.players[p.id],agreed=2000;
  q.loan.option=agreed;
  assert.ok(Pricing.room(legacy)<agreed&&legacy.budget>agreed);
  assert.ok(Business.redeem(legacy,q));
  delete legacy.marketModel;
  delete legacy.finance.market;
  Rules.migrate(legacy);
  assert.equal(q.loan.option,agreed);
  assert.equal(q.loan.legacy,true);
  const oldCash=legacy.budget,oldCap=legacy.cap,legacySeller=legacy.teams[parent.id].market;
  const oldFunds=legacySeller.funds;
  legacy.budget=agreed-1;
  assert.ok(Business.redeem(legacy,q));
  legacy.budget=oldCash;legacy.cap=0;
  assert.ok(Business.redeem(legacy,q));
  legacy.cap=oldCap;
  assert.equal(Business.redeem(legacy,q),'');
  assert.equal(legacy.budget,oldCash-agreed);
  assert.equal(legacySeller.funds,oldFunds+agreed);
  assert.equal(q.loan,undefined);

  assert.equal(Business.redeem(game,p),'');
  assert.equal(game.budget,balance-fee-option);
  assert.equal(parent.market.funds,funds+fee+option);
  assert.equal(Pricing.room(game),room-fee-option);
  assert.ok(Business.redeem(game,p));
  assert.equal(game.budget,balance-fee-option);
}

// Import d'une ancienne sauvegarde. Seules les demandes en attente sont réévaluées.
{
  const game=clone(s),p=game.players[target.id],past=JSON.stringify(game.moves);
  delete game.marketModel;
  delete game.finance.market;
  game.deals=[{type:'bid',id:p.id,from:game.id,to:seller.id,fee:2000,end:Business.day(game)+2}];
  const saved={budget:game.budget,cap:game.cap,wage:p.wage,contract:p.contract};
  Rules.migrate(game);
  assert.equal(game.marketModel,3);
  assert.ok(game.deals[0].fee>0&&game.deals[0].fee<2000);
  assert.deepEqual({budget:game.budget,cap:game.cap,wage:p.wage,contract:p.contract},saved);
  assert.equal(JSON.stringify(game.moves),past);
  const converted=game.deals[0].fee;
  Rules.migrate(game);
  assert.equal(game.deals[0].fee,converted);
}
console.log('Valeurs, contrats, indemnités, enveloppe, achat, vente, prêt et import vérifiés.');
