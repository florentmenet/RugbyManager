'use strict';
const assert=require('node:assert/strict');
require('./setup');

const w=Sim.create('nantes');
const players=(plan,i)=>plan.rows.flatMap(r=>r.players[i]);
const before=JSON.stringify(w);
const first=Effectif.plan(w);
assert.deepEqual(first.missing,[0,3,6]);
assert.equal(first.priority.pos,'HK');
assert.equal(JSON.stringify(w),before);

// Les réservistes restent visibles. Chaque polyvalent ne peut occuper qu'une place.
const injured=first.priority.players[0][0];
injured.injury=4;
for(const bench of [5,6,7]){
  w.strategy={[w.id]:{bench}};
  const a=Effectif.plan(w);
  assert(!players(a,0).includes(injured));
  assert.equal(players(a,0).length,Sim.squad(w).filter(p=>!p.injury).length);
  assert.equal(players(a,1).length,a.july.count);
  for(const i of [0,1,2]){
    const all=players(a,i);
    assert.equal(new Set(all.map(p=>p.id)).size,all.length);
    assert(all.every(p=>p.age+i<p.retire));
    for(const r of a.rows){
      assert.equal(r.need,Sport.slots(w).filter(k=>k===r.pos).length);
      assert(r.players[i].every(p=>Positions.canPlay(p,r.pos)));
    }
    assert.equal(a.missing[i],23-a.rows.reduce((sum,r)=>sum+Math.min(r.need,r.counts[i]),0));
  }
}
injured.injury=0;

// L'arrivée pour deux ans n'est valable qu'en cas de montée.
const future=Sim.all(w).find(p=>p.club&&p.club!==w.id&&p.age<25&&p.contract===1);
future.precontract={club:w.id,year:w.year+1,source:future.club,league:'NAT',wage:50,years:2};
for(const i of [1,2]){
  assert(players(Effectif.plan(w,'NAT'),i).includes(future));
  assert(!players(Effectif.plan(w,'NAT2'),i).includes(future));
}
future.precontract.years=1;
assert(!players(Effectif.plan(w,'NAT'),2).includes(future));
const down=Sim.create('oyonnax');
const outgoing=Effectif.plan(down).july.staying[0];
outgoing.promise={clause:true};
assert(!players(Effectif.plan(down,'NAT'),1).includes(outgoing));
assert(players(Effectif.plan(down,'PROD2'),1).includes(outgoing));

// Les pistes utilisent les prix du marché, prime comprise, et les salaires du club.
const club=Sim.create('nantes');
const hits=opts=>Effectif.targets(club,'HK',opts);
const open=hits({route:'open'});
assert(open.length>0&&open.every(t=>t.interest==='open'));
const free=hits({route:'free'});
assert(free.length>0&&free.every(t=>!t.p.club&&!t.offer.fee));
const young=hits({jiff:true,order:'youth',wage:50,cost:10});
assert(young.length>0&&young.every(t=>Finance.jiff(t.p)&&t.p.age<=23&&t.upfront<=10&&t.offer.pay<=50));
const solvent=hits({solvent:true,order:'price'});
assert(solvent.length>0&&solvent.length<hits().length);
const total=t=>t.upfront+t.offer.pay;
solvent.forEach((t,i)=>{
  assert(!i||total(solvent[i-1])<=total(t));
  assert(Positions.canPlay(t.p,'HK')&&!t.p.injury);
  assert(t.offer.fee<=Pricing.room(club));
  assert(t.offer.pay<=club.cap-Sim.wages(club));
  assert(t.upfront<=club.budget);
});
for(const {p,offer:o} of solvent.slice(0,8)){
  assert.deepEqual(o,Business.proposal(club,p));
  assert.equal(Finance.forecast(club,{fee:o.fee,bonus:o.bonus,wage:o.pay}).firstDeficit,null);
}
const {p,offer:o}=open[0];
const quote=Finance.forecast(club,{fee:o.fee,bonus:o.bonus,wage:o.pay});
assert(quote.firstDeficit&&!solvent.some(t=>t.p===p));
assert.equal(Business.bid(club,p,o.fee,o.pay,o.years,o),'');
assert.equal(p.club,club.id);
assert.equal(Finance.forecast(club).balance,quote.balance);
const {p:loan,offer:l}=hits({route:'loan'})[0];
const estimate=Finance.forecast(club,{fee:l.fee,wage:l.pay});
assert.equal(Business.loan(club,loan,l.share,52,false),'');
assert.equal(Finance.forecast(club).balance,estimate.balance);
assert(!players(Effectif.plan(club),1).includes(loan));
club.week=53;
assert.equal(hits({route:'loan'}).length,0);
assert.deepEqual(Effectif.targets(Sim.create('select-FRA'),'HK'),[]);
console.log('Plan d’effectif, scénarios, filtres, transferts et prêts vérifiés.');
