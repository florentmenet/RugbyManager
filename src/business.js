/* Politique sportive, contrats et marché des transferts */
const Business=(()=>{
 const roles={rotation:'Rotation',starter:'Titulaire',captain:'Capitaine'};
 const day=s=>s.year*52+s.week-1;
 // Les deux clubs humains sont exclus des décisions automatiques du marché.
 const managed=(s,id)=>!!id&&(id===Office.host(s)||!!s.duo&&Duo.managed(s,id));
 const blocked=(s,p)=>Math.max(0,((s.duo?p.suspended?.[s.id]:p.blocked===s.id?p.until:0)||0)-day(s));
 const lower=t=>t.league==='PROD2'?1:t.league==='NAT'?2:t.league.startsWith('NAT2')?3:0;
 const rep=t=>t.rep??clamp((t.power-55)/6.7,1,5);
 function limit(t,p,loan=false){
   const tier=lower(t),home=!p.estimatedNat&&p.nat===t.nat;
   return Math.round(Math.min([99,83,76,71][tier],71+rep(t)*5.5-tier*2+(home?2:0))+
     (p.age>=35?15:p.age>=32?7:0)+(loan&&p.age<=23?3:0));
 }
 const interest=(t,p,loan=false)=>p.rating<=limit(t,p,loan);
 function needs(s,p){
   const t=Sim.team(s),n=+p.id.slice(1),renew=p.club===s.id,star=p.rating>=t.power+3;
   const europe=s.cal.cups?.some(c=>c.id==='CHAMPIONS'&&c.teams.includes(t.id));
   return {role:renew?'rotation':star&&p.age>=28&&n%7===0?'captain':star||p.rating>=88?'starter':'rotation',
     bonus:!renew&&p.rating>=80?Math.round(Sim.pay(p)*.18):0,
     clause:!renew&&lower(t)>0&&p.rating>=t.power,
     rise:!renew&&lower(t)>0&&n%3===0,
     europe:!renew&&!europe&&p.age<32&&p.rating>=88&&n%4===0&&['TOP14','PREM','URC'].includes(t.league),
     home:!renew&&p.age>=34&&!p.estimatedNat&&p.nat!==t.nat&&n%6===0&&Object.values(s.teams).some(q=>!q.national&&q.nat===p.nat)};
 }
 function unavailable(s,p,loan=false){
   if(p.precontract)return 'Un précontrat est signé pour juillet.';
   if(p.joker)return 'Ce joueur est engagé comme joker médical.';
   if(p.club!==s.id&&managed(s,p.club))return 'Ce joueur appartient au club de l’autre manager.';
   if(p.loan)return 'Ce joueur est déjà prêté.';
   if(p.club===s.id)return '';
   if(blocked(s,p))return 'L’agent a interrompu les discussions pour '+blocked(s,p)+' semaines.';
   if(!interest(Sim.team(s),p,loan))return 'Projet sportif refusé. Ce joueur vise un championnat ou un club plus réputé.';
   if(loan)return '';
   const req=needs(s,p);
   return req.europe?'Il veut disputer la Champions Cup.':req.home?'Il souhaite rentrer dans son pays.':'';
 }
 // L'intérêt concerne un transfert définitif. Un refus est connu dès la recherche.
 // Les autres joueurs sous contrat long doivent être observés ou contactés.
 function marketInterest(s,p){
   if(p.club===s.id||Sim.team(s).national)return '';
   if(unavailable(s,p))return 'closed';
   if(!p.club||p.contract===1||p.exit||s.reports[p.id]||negotiation(s,p))return 'open';
   return 'unknown';
 }
 function refusal(s,p,c){
   const reason=unavailable(s,p);if(reason)return reason;
   const req=needs(s,p);
   if(!c.negotiated&&req.bonus>(c.bonus||0))return 'Prime minimale de '+req.bonus+' k€.';
   if(req.clause&&!c.clause)return 'L’agent exige une clause de départ en cas de descente.';
   if(req.rise&&!c.rise)return 'L’agent exige 10 % de hausse en cas de montée.';
   if(req.role==='captain'&&c.role!=='captain')return 'Il exige le brassard.';
   if(req.role==='starter'&&!['starter','captain'].includes(c.role))return 'Le joueur réclame une place de titulaire.';
   return '';
 }
 // Les demandes se fondent sur la situation sportive et contractuelle.
 // Les préférences restent les mêmes après rechargement d'une partie.
 function profile(s,p){
   const key=p.age<=23?'minutes':p.age>=33?'security':['security','cash','minutes','freedom'][Number(p.id.slice(1))%4];
   const [label,years,description]={
     minutes:['Temps de jeu',p.age<=23?2:3,'Une place de titulaire permet de réduire le salaire demandé de 4 %.'],
     cash:['Prime immédiate',3,'Une prime de signature compense plus facilement un salaire réduit.'],
     security:['Stabilité',p.age>=33?3:4,'Un engagement trop court augmente le salaire demandé.'],
     freedom:['Mobilité',2,'Le joueur demande une compensation pour rester plus longtemps.']
   }[key];
   return {key,label,years:Math.min(years,p.retire-p.age),description};
 }
 function salaryFloor(s,p,years,c={}){
   const base=Math.ceil(Sim.pay(p)*(p.club===s.id?.95:1.04));
   // Le barème collectif reste disponible pour les renouvellements groupés.
   if(!c.negotiated)return base;
   const pref=profile(s,p),gap=years-pref.years;
   const penalty=pref.key==='security'?Math.max(0,-gap)*.04:
     pref.key==='freedom'?Math.max(0,gap)*.05:Math.abs(gap)*.025;
   const minutes=pref.key==='minutes'&&['starter','captain'].includes(c.role)?.04:0;
   const expected=Math.round(base*(1+penalty-minutes));
   const surplus=(c.bonus||0)-needs(s,p).bonus;
   const credit=surplus<0?1.12:pref.key==='cash'?1:.86;
   return Math.max(Math.ceil(base*.9),Math.ceil(expected-surplus*credit/Math.max(1,years)));
 }
 function negotiation(s,p){
   const n=s.duo?p.neg?.duo?.[s.id]:p.neg;
   return n&&n.club===s.id&&n.source===p.club&&n.year===s.year&&n.end>day(s)?n:null;
 }
 function seller(s,p,roster){
   if(!p.club||p.club===s.id)return {initial:0,floor:0,label:p.club?'Prolongation':'Joueur libre'};
   const squad=roster??Sim.pool(s,s.teams[p.club]),backups=squad.filter(v=>v!==p&&!v.injury&&v.pos===p.pos);
   const scarce=backups.length<KIT.filter(pos=>pos===p.pos).length;
   const essential=scarce||!backups.some(v=>v.rating>=p.rating-2);
   const expiring=p.contract===1,askingOut=p.exit||p.worry;
   const competition=s.deals.find(q=>q.id===p.id&&q.type==='race'&&q.from===p.club&&q.end>day(s));
   const value=Sim.cost(p);
   const premium=askingOut||expiring?0:scarce?.08:essential?.04:0;
   const floor=Math.max(Math.ceil(value*((expiring?.92:1)+premium)),competition?.fee||0);
   const initial=Math.max(floor,Math.ceil(value*(1+premium+(askingOut?0:expiring?0:.05))));
   const label=competition?'Offre concurrente':askingOut?'Départ souhaité':expiring?'Fin de contrat':scarce?'Peu de remplaçants':essential?'Joueur clé':'Sous contrat';
   return {floor,initial,label,competition};
 }
 function proposal(s,p,mode='initial',roster){
   const req=needs(s,p),pref=profile(s,p),club=seller(s,p,roster),renew=s.id===p.club;
   const previous=negotiation(s,p);
   if(mode==='initial'&&previous)return {...previous.counter,fee:Math.max(previous.counter.fee,club.floor)};
   const role=renew?p.promise?.role||req.role:req.role;
   const o={fee:Math.max(previous?.counter.fee??club.initial,club.floor),years:pref.years,
     bonus:req.bonus,role,clause:!!(req.clause||renew&&p.promise?.clause),rise:!!(req.rise||renew&&p.promise?.rise),negotiated:true};
   if(mode==='cash')o.bonus=0;
   if(mode==='cap')o.bonus+=Math.ceil(Sim.pay(p)*o.years*(pref.key==='cash'?.1:.12));
   o.pay=salaryFloor(s,p,o.years,o);
   return o;
 }
 function sign(s,p,c,renew){
    if(c.bonus)Sim.cash(s,-c.bonus,'Prime de '+p.name);
    const keep=renew?p.promise:null;
    p.promise={role:c.role||keep?.role||'rotation',clause:!!(c.clause??keep?.clause),rise:!!(c.rise??keep?.rise),start:day(s),games:p.season.minutes};
    p.morale=80;p.bids=0;p.exit=false;p.worry=false;
    delete p.neg;delete p.blocked;delete p.until;delete p.suspended;
    s.deals=s.deals.filter(d=>d.id!==p.id);
 }
 function bid(s,p,amount,pay,years,terms={}){
   if(!p||s.players[p.id]!==p||Sim.team(s).national)return 'Opération indisponible.';
   const reason=unavailable(s,p);if(reason)return reason;
   const renew=p.club===s.id,bonus=terms.bonus??0;
   if(![amount,pay,years,bonus].every(Number.isSafeInteger)||amount<0||bonus<0||pay<1||years<1||years>Math.min(5,p.retire-p.age))return 'Montant ou durée incorrects.';
   if((renew||!p.club)&&amount)return 'Aucune indemnité à verser.';
   if(amount+bonus>Math.max(0,s.budget))return 'Budget insuffisant, prime incluse.';
   if(amount>Pricing.room(s))return 'Enveloppe de recrutement insuffisante.';
   if(Sim.wages(s)+pay-(renew?p.wage:0)>s.cap)return 'Plafond salarial dépassé.';
   if(terms.role&&!Object.hasOwn(roles,terms.role))return 'Rôle inconnu.';
   const offer={fee:amount,pay,years,bonus,role:terms.role||'rotation',clause:!!terms.clause,rise:!!terms.rise,negotiated:true};
   const club=seller(s,p),agent=refusal(s,p,offer),floor=salaryFloor(s,p,years,offer);
   if(!agent&&amount>=club.floor&&pay>=floor)return Sim.transfer(s,p,amount,pay,years,offer);
   const prev=negotiation(s,p);
   if(prev&&JSON.stringify(prev.sent)===JSON.stringify(offer))return 'Offre inchangée. La contre-proposition reste valable.';
   const round=(prev?.round||0)+1;
   if(!renew&&round>=3){
     if(s.duo){
       if(p.neg?.duo)delete p.neg.duo[s.id];
       (p.suspended??={})[s.id]=day(s)+6;
     }else{delete p.neg;p.blocked=s.id;p.until=day(s)+6}
     return 'L’agent interrompt les discussions pour six semaines.';
   }
   const req=needs(s,p),pref=profile(s,p),issues=[],counter={...offer};
   if(amount<club.floor){
     const ask=prev?.counter.fee??club.initial;
     const concession=Math.ceil(Math.max(0,ask-club.floor)*(amount>=club.floor*.9?.25:.55));
     counter.fee=club.floor+concession;
     issues.push(club.competition?'Le vendeur veut au moins égaler la concurrence.':'Le vendeur refuse cette indemnité.');
   }
   if(agent){
     issues.push(agent);
     if(req.rise)counter.rise=true;
     if(req.clause)counter.clause=true;
     if(req.role==='captain'||req.role==='starter'&&offer.role==='rotation')counter.role=req.role;
   }
   if(pay<floor){
     if(years!==pref.years){
       counter.years=pref.years;
       issues.push('L’agent privilégie un contrat de '+pref.years+' an'+(pref.years>1?'s.':'.'));
     }
     if(offer.bonus<req.bonus)counter.bonus=req.bonus;
     issues.push('Le joueur demande de revoir sa rémunération.');
   }
   counter.pay=Math.max(pay,salaryFloor(s,p,counter.years,counter));
   const next={club:s.id,source:p.club,year:s.year,sent:offer,counter,issues,round,end:day(s)+4};
   if(s.duo){
     p.neg??={};
     (p.neg.duo??={})[s.id]=next;
   }else p.neg=next;
   return issues.join(' ');
 }
 // Une contre-proposition du vendeur par offre reçue. Le budget réel du club
 // acheteur peut réduire sa marge de négociation ou faire tomber le dossier.
 function counterSale(s,p,d,ask){
   if(!d||!s.deals.includes(d)||d.type!=='bid'||d.id!==p?.id||p.club!==s.id||d.from!==p.club||
      d.end<=day(s)||d.request||!s.teams[d.to])return 'Cette offre n’est plus négociable.';
   if(!Number.isSafeInteger(ask)||ask<=d.fee)return 'Demandez une indemnité supérieure à l’offre actuelle.';
   const t=s.teams[d.to],old=d.fee;
   if(!Economy.canBuy(s,t,p,old))return 'Le club acheteur ne peut plus financer cette offre.';
   const need=Sim.pool(s,t).filter(q=>q.pos===p.pos&&!q.injury&&q.rating>=p.rating-2).length;
   const stretch=need===0?.19:need===1?.12:.07;
   const max=Math.floor(old*(1+stretch-(p.exit?.045:0)));
   let lo=old,hi=Math.min(max,ask);
   while(lo<hi){
     const test=Math.ceil((lo+hi)/2);
     if(Economy.canBuy(s,t,p,test))lo=test;else hi=test-1;
   }
   if(ask>Math.ceil(old*1.35)){
     s.deals=s.deals.filter(v=>v!==d);
     Sim.notify(s,'Mercato',t.short+' se retire','La contre-proposition pour '+p.name+' a été jugée excessive.','deals');
     return '';
   }
   d.initial=old;d.request=ask;d.fee=lo;
   return '';
 }
 function loanTerms(s,p,share=p.rating>=76?70:40){
   const fee=Math.round(Sim.cost(p)*.065),pay=Math.ceil(p.wage*share/100);
   const eligible=p.club&&p.club!==s.id&&p.age<=25&&p.season.minutes<=650&&!p.loan&&!Sim.team(s).national&&s.week<53;
   const error=eligible?unavailable(s,p,true):'Le club ne veut pas prêter ce joueur.';
   return {share,fee,pay,error};
 }
 function loan(s,p,share,length,option){
   const {fee:price,pay:wage,error}=loanTerms(s,p,share);
   if(error)return error;
   if(share<(p.rating>=76?70:40))return 'Le club réclame une part de salaire plus importante.';
   if(Sim.wages(s)+wage>s.cap)return 'Plafond salarial dépassé.';
   if(Pricing.room(s)<price)return 'Budget de prêt insuffisant.';
   Economy.move(s,p,p.club,s.id,price);Pricing.move(s,p.club,s.id,price);
   Sim.cash(s,-price,'Prêt de '+p.name);
   p.loan={from:p.club,wage:p.wage,option:option?Math.ceil(Sim.cost(p)*1.12):0,end:Math.min(day(s)+length,s.year*52+52)};
   delete p.neg;p.wage=wage;p.club=s.id;s.deals=s.deals.filter(x=>x.id!==p.id);p.morale=74;
   return '';
 }
 function back(p){delete p.discussion;delete p.promise;p.worry=p.exit=false;p.club=p.loan.from;p.wage=p.loan.wage;delete p.loan}
 function redeem(s,p){
   const price=p.loan?.option;
   if(!price||!interest(Sim.team(s),p))return 'Ce joueur ne souhaite pas s’engager définitivement.';
   const available=p.loan.legacy?s.budget:Pricing.room(s);
   if(available<price||Sim.wages(s)-p.wage+p.loan.wage>s.cap)return 'Budget ou marge salariale insuffisants.';
   Sim.cash(s,-price,'Option de '+p.name);Office.transfer(s,p,p.loan.from,s.id,price);p.wage=p.loan.wage;delete p.loan;delete p.development;p.contract=Math.min(3,p.retire-p.age);
   return '';
 }
 // Une vente éclair après prolongation du contrat à l'arrivée permettrait
 // de créer une plus-value en boucle sans jamais payer un mois de salaire.
 const saleDelay=(s,p)=>p.lastMove==null?0:Math.max(0,13-(day(s)-p.lastMove));
 function send(s,p,t,fee,voluntary){
   if(!t||!p||p.loan||p.joker||p.precontract||!p.club||p.club===t.id||!interest(t,p))return 'Transfert impossible.';
   if(managed(s,p.club)&&(!voluntary||p.club!==s.id))return 'Ce transfert nécessite l’accord du manager.';
   if(!Economy.canBuy(s,t,p,fee))return 'Le club acheteur ne peut plus financer cette offre.';
   if(p.club===s.id){
     if(saleDelay(s,p))return 'Transfert récent. Ce joueur doit rester au club pendant 13 semaines.';
     if(!voluntary||Sim.squad(s).filter(q=>!q.injury&&q!==p).length<23||Sim.squad(s).length<=30)return 'Effectif trop réduit.';
     Sim.cash(s,fee,'Cession de '+p.name);
   }
   const from=p.club;
   Office.transfer(s,p,from,t.id,fee);
   Office.news(s,'Mercato',p.name+' rejoint '+t.short,'Accord avec '+s.teams[from].short+' pour '+fee+' k€.');
   delete p.neg;delete p.development;p.club=t.id;p.contract=Math.min(2,p.retire-p.age);p.wage=Sim.pay(p);p.morale=75;p.training='auto';delete p.promise;p.exit=false;p.worry=false;
   if(voluntary)Sim.plan(s);
   return '';
 }
 function week(s){
   const now=day(s);
   for(const p of Sim.squad(s)){
     if(p.loan&&now>=p.loan.end){back(p);Sim.notify(s,'Mercato','Fin du prêt de '+p.name,'Le joueur retourne à '+s.teams[p.club].short+'.','squad');continue}
   }
   for(const d of s.deals.filter(d=>d.end<=now&&d.type==='race')){
     const p=s.players[d.id];if(p?.club===d.from)send(s,p,s.teams[d.to],d.fee,false);
   }
   s.deals=s.deals.filter(d=>d.end>now&&s.players[d.id]?.club===d.from&&!s.players[d.id]?.precontract&&!s.players[d.id]?.joker);
   if(s.week%5||s.week>=50)return;
   const roster=Sim.squad(s),available=roster.filter(p=>!p.loan&&!p.joker&&!p.precontract&&!saleDelay(s,p)&&!s.deals.some(d=>d.id===p.id)&&p.age+1<p.retire);
   const clubs=Object.values(s.teams).filter(t=>!t.national&&!managed(s,t.id));
   const all=Sim.all(s),lists={};
   for(const p of all)if(p.club)(lists[p.club]??=[]).push(p);
   const target=available.find(p=>p.exit)||Sim.pick(s,available.filter(p=>p.contract===1))||Sim.pick(s,available);
   const watched=Sim.pick(s,all.filter(p=>p.club&&!managed(s,p.club)&&!p.loan&&!p.joker&&!p.precontract&&(s.watch.includes(p.id)||s.reports[p.id])&&!s.deals.some(d=>d.id===p.id)));
   for(const p of [target,watched]){
     if(!p)continue;
     const type=p===target?'bid':'race',fee=Math.ceil(Sim.cost(p)*(type==='race'?1.1:Sim.int(s,83,120)/100));
     const to=Economy.buyer(s,p,clubs,lists,fee);
     if(!to)continue;
     s.deals.push({type,id:p.id,from:p.club,to:to.id,fee,end:now+5});
     Sim.notify(s,'Mercato',to.short+' vise '+p.name,fee+' k€ sur la table. Vous avez cinq semaines pour réagir.','deals');
   }
 }
 function close(s,h){
    const t=Sim.team(s);s.deals=[];
    for(const p of Sim.all(s)){
      delete p.neg;
      if(p.loan){back(p);continue}
      const c=p.promise;if(!c||p.club!==s.id)continue;
      if(c.clause&&lower(t)>lower(h)){p.contract=1;delete p.promise}
      if(c.rise&&lower(t)<lower(h))p.wage=Math.round(p.wage*1.1);
      c.start=day(s);c.games=0;
    }
 }
 return {managed,blocked,saleDelay,profile,salaryFloor,negotiation,seller,proposal,counterSale,interest,marketInterest,lower,limit,rep,needs,unavailable,refusal,sign,bid,loanTerms,loan,redeem,week,send,close,roles,day};
})();
