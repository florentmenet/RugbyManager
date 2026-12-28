/* Milliers d'euros constants. Modèle de jeu, pas de cotes officielles.
   L'estimation sportive est indépendante du contrat. La clause de sortie
   dépend du nombre de saisons à racheter. Aucun accès au plafond caché. */
const Pricing=(()=>{
 const reference=rating=>25*4**((rating-70)/10);
 function value(p){
   const headroom=clamp((p.pot??p.rating)-p.rating,0,18);
   const prospect=1+headroom*(p.age<=23?.026:p.age<=27?.014:.004);
   const age=p.age<24?1.08:p.age<=29?1:Math.max(.15,.88**(p.age-29));
   return Math.max(2,Math.round(reference(p.rating)*age*prospect));
 }
 function cost(p){
   if(!p.club||p.contract<=0)return 0;
   const years=[0,.5,.82,1,1.12,1.2];
   return Math.max(1,Math.round(value(p)*years[clamp(p.contract||1,1,5)]));
 }
 function wage(p){
   const salary=(18+62*2.52**((p.rating-70)/10))*(p.age<22?.74:1);
   return Math.max(20,Math.round(salary/5)*5);
 }
 // Une enveloppe de mutations distincte de la trésorerie et de la masse salariale.
 function allocation(s,t){
   const tier=Business.lower(t),rep=Business.rep(t);
   return Math.round(Finance.reference(s,t)*(.028+rep*.017)*[1,.74,.56,.45][tier]);
 }
 function account(s){
   const host=Office.host(s),t=s.teams[host];
   if(!t||t.national)return null;
   const b=s.finance;
   if(!b||b.club!==host)return null;
   if(b.market?.year!==s.year)b.market={year:s.year,allocation:allocation(s,t),spent:0,sold:0};
   return b.market;
 }
 function room(s){
   const a=account(s);
   if(!a)return 0;
   const cash=Sim.team(s).national?s.alt.budget:s.budget;
   return Math.max(0,Math.min(cash,a.allocation+Math.floor(a.sold*.8)-a.spent));
 }
 function move(s,from,to,fee){
   const id=Office.host(s);
   if(!fee||from!==id&&to!==id)return;
   const a=account(s);if(!a)return;
   if(id===from)a.sold+=fee;
   if(id===to)a.spent+=fee;
 }
 function migrate(s){
   if(s.marketModel===3)return;
   // Les offres de la version précédente ne sont pas signées. Reprendre
   // le prix de base sans toucher aux transferts passés ni aux options signées.
   const ratio=(p,old)=>{
     const v=Math.max(20,Math.round((45+Math.max(0,p.rating-51)**2*.85)*(p.age<23?1.32:p.age>34?.43:p.age>30?.8:1)*(1+Math.min(15,p.pot-p.rating)*.033)/5)*5);
     const fee=Math.round(v*(1+Math.min(3,p.contract-1)*.07));
     return Math.max(1,Math.round(cost(p)*clamp(old/fee,.65,1.5)));
   };
   for(const d of s.deals||[]){
     const p=s.players[d.id];if(!p)continue;
     for(const k of ['fee','request','initial'])if(d[k])d[k]=ratio(p,d[k]);
   }
   for(const p of Sim.all(s)){
     if(p.loan?.option)p.loan.legacy=true;
     if(p.neg?.counter?.fee)p.neg.counter.fee=ratio(p,p.neg.counter.fee);
   }
   for(const t of Object.values(s.teams)){
     const m=t.market;if(t.national||!m||m.year!==s.year)continue;
     m.start=allocation(s,t);m.funds=Math.max(0,m.start+m.sales-m.purchases);
   }
   // Les contrats et paramètres financiers d'une partie existante restent acquis.
   if(s.finance)s.finance.legacyYear=s.year;
   s.marketModel=3;account(s);
 }
 function statement(){
   const a=account(s);if(!a)return '';
   return `<section class="panel pad"><div class="row wrap between"><h2>Enveloppe de recrutement</h2>${tag(cash(room(s))+' disponibles','mint')}</div>
    <div class="cells">${cell('Allocation annuelle',cash(a.allocation))}${cell('Indemnités et prêts',cash(a.spent))}${cell('Ventes réinvesties',cash(Math.floor(.8*a.sold)))}${cell('Trésorerie',cash(s.budget))}</div>
    <p>Les indemnités sont prélevées sur la trésorerie dans la limite de cette enveloppe. 80 % des ventes sont réinvestis. Les primes de signature sont payées séparément. Le plafond salarial porte sur les rémunérations annuelles.</p>
    <details><summary>Comment est estimé un joueur ?</summary><p>À 26 ans, sans marge de progression, la valeur sportive passe de ${cash(reference(70))} à ${cash(reference(80))} puis ${cash(reference(90))} pour des notes de 70, 80 puis 90. L’âge et le potentiel ajustent cette estimation de jeu. Un joueur libre ne coûte aucune indemnité. Avec une saison de contrat, le prix indicatif est divisé par deux.</p></details></section>`;
 }
 return {reference,value,cost,wage,room,allocation,move,migrate,statement};
})();
