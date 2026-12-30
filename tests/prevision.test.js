'use strict';
const assert=require('node:assert/strict');
require('./setup');
const clone=s=>Sim.rebuild(JSON.parse(JSON.stringify(s)));

// Une hypothèse ne crée ni transfert, ni écriture, ni tirage supplémentaire.
const club=Sim.create('nantes'),initial=JSON.stringify(club);
const base=Finance.forecast(club);
assert.equal(base.periods.length,12);
assert.equal(base.periods.at(-1).week,52);
assert.equal(base.firstDeficit,null);
const offer=Finance.forecast(club,{fee:30,bonus:3,wage:170});
assert.equal(offer.start,club.budget-33);
assert.equal(offer.margin,club.cap-Sim.wages(club)-170);
assert.equal(offer.wages,base.wages+170);
assert.equal(offer.balance,base.balance-203);
assert.equal(offer.firstDeficit,offer.periods.find(m=>m.balance<0));
assert.equal(offer.firstDeficit.label,'Juin');
assert.equal(Finance.forecast(club,{wage:-40}).balance,base.balance+40);
assert.equal(Finance.forecast(club,{fee:501}).firstDeficit.week,1);
assert.equal(JSON.stringify(club),initial);
assert.equal(Finance.forecast(Sim.create('select-FRA')),null);

// A fréquentation stable et sans bonus, le solde de chaque arrêté doit
// coïncider exactement avec les écritures, arrondis et réserve inclus.
function settle(s,end){
  while(s.week<=end){
    for(const f of Sim.fixtures(s).filter(f=>!f.score&&f.week===s.week)){
      const team={id:s.id,lineup:[]};
      Finance.result(s,f,{home:team,away:team});
    }
    Coaching.week(s);Finance.week(s);s.week++;
  }
}
function compare(s){
  const cash=s.budget,reserve=s.finance.reserve||0;
  const plan=Finance.forecast(s);
  for(const period of plan.periods){
    settle(s,period.week);
    assert.equal(s.budget,period.balance,period.label);
  }
  assert.equal(plan.balance,cash+plan.income+plan.gates+plan.draw-plan.wages-plan.fixed-plan.salary);
  assert.equal(s.budget,plan.balance);
  assert.equal(s.finance.reserve,reserve-plan.draw);
  const closed=Finance.forecast(s);
  assert.equal(closed.periods.length,0);
  assert.equal(closed.balance,s.budget);
}
for(const id of ['nantes','stade-toulousain','oyonnax']){
  const s=Sim.create(id);
  const c=Coaching.candidates(s,'assistant')[0];
  assert.equal(Coaching.hire(s,'assistant',c.id,'discipline',1),'');
  s.facility.vip=3;s.finance.sponsor=0;s.finance.bonus=1.15;
  settle(s,10); // Entre deux paies, avec des salaires déjà courus.
  s.budget=3;s.finance.reserve=70;
  compare(s);
}
const low=clone(club);
low.budget=1;low.finance.reserve=80;
const risk=Finance.forecast(low);
assert.equal(risk.draw,80);
assert.equal(risk.firstDraw.week,4);
assert.ok(risk.firstDeficit.week>risk.firstDraw.week);
compare(low);

// La fin de prêt tombe avant la paie de la semaine. Seule la durée effective
// est payée, même quand les mensualités n'ont pas toutes la même longueur.
const borrowed=clone(club);
const kid=Sim.all(borrowed).find(p=>p.club&&p.club!==borrowed.id&&p.age<=25&&!Business.unavailable(borrowed,p,true)&&p.wage<100);
const cost=Math.round(Sim.cost(kid)*.065);
const preview=Finance.forecast(borrowed,{fee:cost,wage:kid.wage,weeks:13});
assert.equal(Business.loan(borrowed,kid,100,13,false),'');
assert.deepEqual(Finance.forecast(borrowed),preview);
settle(borrowed,13);
assert.equal(borrowed.budget,preview.periods[2].balance);
Business.week(borrowed);
assert.ok(!kid.loan);
assert.equal(Finance.forecast(borrowed).balance,preview.balance);

// Le remboursement de l'avance TV réduit uniquement la dotation de rentrée.
const credit=clone(club);
assert.equal(Relations.request(credit,'advance'),'');
const tv=Finance.forecast(credit);
assert.equal(tv.balance-base.balance,credit.budget-club.budget);
assert.equal(tv.july,base.july-credit.finance.advance);
const before=credit.budget;
credit.year++;Finance.year(credit);
assert.equal(credit.budget-before,tv.july);
assert.equal(credit.finance.advance,0);
console.log('Prévisions mensuelles, soldes, prêts, réserve et dotation de juillet validés.');
