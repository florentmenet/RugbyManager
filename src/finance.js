const Finance=(()=>{
 const french=t=>['TOP14','PROD2'].includes(t.league);
 const division=t=>({TOP14:1,PROD2:2,NAT:3}[t.league]|| (t.league.startsWith('NAT2')?4:1));
 const scale=t=>[0,1,.49,.21,.115][division(t)];
 // Effets cumulés des niveaux 1 à 5. Les valeurs sont aussi affichées avant achat.
 const fac={
   academy:['Centre de formation',[0,3,5,7,8],v=>'Progression des espoirs +'+v+' %'],
   medical:['Pôle médical',[0,2,3.5,4.5,5],v=>'Chance de gagner une semaine de soins +'+decimal(v)+' %'],
   training:['Terrains',[0,2,4,5,6],v=>'Progression des professionnels +'+v+' %'],
   network:['Réseau international',[0,3,5,7,8],v=>'Précision des rapports +'+v+' pts'],
   recovery:['Récupération',[0,.4,.7,.9,1],v=>'Condition +'+decimal(v)+' pt par semaine en moyenne'],
   vip:['Loges VIP',[0,.9,1.6,2.1,2.4],v=>'Recette par place +'+decimal(v)+' €'],
   pitch:['Pelouse',[0,1.2,2,2.6,3],v=>'Demande de billets +'+decimal(v)+' %']
 };
 const decimal=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
 const effect=(s,k,l=s.facility?.[k]||1)=>fac[k][1][clamp(l,1,5)-1];
 const academyLimit=(s,l=s.facility.academy)=>[28,30,32,33,34][clamp(l,1,5)-1];
 const describe=(s,k,l=s.facility[k])=>fac[k][2](effect(s,k,l))+(k==='academy'?' · '+academyLimit(s,l)+' places':'');
 const seatsGain=b=>Math.max(250,Math.round(b.seats*.125/50)*50);
 const initStatus=(s,p)=>{
   if(p.jiff!==undefined)return;
   const frenchClub=['TOP14','PROD2','NAT','NAT2A','NAT2B','NAT2C','NAT2D'].includes(s.teams[p.club]?.league);
   // Parcours antérieur simulé indépendamment du passeport.
   const n=(Number(p.id.slice(1))*7919)%100;
   p.jiff=frenchClub&&n<79;
 };
 const jiff=p=>!!p?.jiff;
 const ceilCap=(s,t)=>t.league==='TOP14'?11000+100*clamp(s.year-2026,0,3):Math.round(13500*scale(t));
 const offers=[['Horizon Mobilités',1.22,0,0],['Atelier XV',.87,.065,.25],['Altitude Énergie',.65,.03,1.35]];
 const limits=b=>b.promotion===0?[13,15]:b.promotion===1?[14.5,14]:[16,13];
 // L'assouplissement porte sur l'enveloppe de recrutement. Aucun effet sur les droits TV.
 // Fixer les deux plafonds une fois par exercice évite de les gonfler en basculant le mode.
 function adjust(s,legacy=false){
   const owner=Sim.team(s).national?s.alt:s;
   if(!owner||!s.finance||s.finance.club!==owner.id)return;
   const t=s.teams[owner.id],b=s.finance;
   const w=Sim.all(s).reduce((sum,p)=>sum+(p.club===owner.id?p.wage:0),0);
   if(b.caps?.year!==s.year){
     const target=ceilCap(s,t),management=Math.round(Math.max(400,(t.power-45)*50)*scale(t));
     const extra=Math.round(target*.06),strictExtra=Math.round(target*.03);
     // Quand la masse de départ est inconnue, conserver le plafond de la partie importée.
     const usual=legacy&&!s.strict&&owner.cap?owner.cap:Math.max(target,w+management);
     const strict=legacy&&s.strict&&owner.cap?owner.cap:Math.max(target,w);
     b.caps={year:s.year,normal:Math.max(w,usual+extra),strict:Math.max(w,strict+strictExtra),extra,strictExtra};
     b.caps.normal=Math.max(b.caps.normal,b.caps.strict);
     b.cover??=Math.round(Math.max(0,w-target)*.65);
   }
   owner.cap=Math.max(w,s.strict?b.caps.strict:b.caps.normal);
 }
 function init(s){
   const t=Sim.team(s);
   if(t.national)return;
   if(s.finance?.club===s.id)return;
   s.facility??={};
   for(const k in fac)s.facility[k]??=1;
   const seats=Math.round((5000+Math.max(0,t.power-62)*630)*scale(t)/100)*100;
   const promoted=['vannes','nice','narbonne'].includes(t.id)&&s.year===2026;
   s.finance={club:s.id,cover:Math.round(Math.max(0,Sim.wages(s)-ceilCap(s,t))*.65),league:t.league,promotion:promoted?0:3,seats:Math.max(1700,seats),price:Math.ceil(28*Math.sqrt(scale(t))),sponsor:-1,bonus:1,record:[],registered:[],total:0,games:0,wins:0,run:.5,gate:0,att:0,homes:0,prizes:0,now:{},built:false};
   for(const p of Sim.all(s))initStatus(s,p);
   s.budget=Math.max(500,s.budget);
   adjust(s);
 }
 const count=s=>s.line.filter(id=>jiff(s.players[id])).length;
 const penalty=b=>b.games&&b.total/b.games<limits(b)[0]?Math.min(12,4+Math.ceil(limits(b)[0]-b.total/b.games)*2):0;
 function check(s){
  const t=Sim.team(s),b=s.finance;
  if(!s.strict||t.national||!french(t)||!b||Sim.next(s)?.cup)return '';
  const eligible=new Set(b.registered);
  const left=limits(b)[1]-eligible.size;
  if(Sim.squad(s).filter(p=>!p.injury&&(jiff(p)||eligible.has(p.id))).length+Math.max(0,left)<23)return '';
  const extra=s.line.filter(id=>!jiff(s.players[id])&&!eligible.has(id)).length;
  return extra>Math.max(0,left)?'Quota de non-JIFF atteint. Remplacez '+(extra-Math.max(0,left))+' joueur(s) non inscrits ou simulez la semaine avec pénalité.':'';
 }
 function book(s,key,n){
   const b=s.finance,amount=Math.round(n);
   if(!amount)return;
   b.now[key]=(b.now[key]||0)+amount;
   Sim.cash(s,amount,key);
 }
 const base=s=>Math.round(1500*scale(Sim.team(s)));
 function result(s,f,m){
   const t=Sim.team(s);
   if(t.national||![f.home,f.away].includes(s.id))return;
   init(s);
   const b=s.finance,win=f.winner===s.id;
   if(!f.cup&&french(t)){
    const sheet=(m.home.id===s.id?m.home:m.away).lineup.map(v=>s.players[v.id]).filter(Boolean);
    b.games++;b.total+=sheet.filter(jiff).length;
    for(const p of sheet)if(!jiff(p)&&!b.registered.includes(p.id)){
     if(s.strict&&b.registered.length>=limits(b)[1])book(s,'Pénalité de dérogation non-JIFF',-30);
     b.registered.push(p.id);
    }
   }
   if(win)b.wins++;
   if(f.home===s.id&&!f.neutral){
    const opponent=s.teams[f.away],crowd=attendance(s,b,f);
    b.homes++;b.att+=crowd;
    const {gate:income,shop}=gateIncome(s,b,crowd);
    b.gate+=income;
    b.last={crowd,income,vs:opponent.short};
    book(s,'Billetterie et loges',income);
    book(s,'Boutique et maillots',shop);
   }
   b.run=b.run*.76+(win?1:f.winner?0:.5)*.24;
   if(win&&b.sponsor>=0)book(s,'Prime de victoire du sponsor',base(s)*offers[b.sponsor][2]*b.bonus);
   if(win&&/Finale|finale|Access Match/.test(f.stage)){
    const title=f.stage.endsWith('Finale');
    book(s,'Prime de compétition',base(s)*(title?.55:.09));
    if(title&&b.sponsor>=0)book(s,'Prime de titre du sponsor',base(s)*offers[b.sponsor][3]*b.bonus);
   }
 }
 // Comptes en euros constants. Les transferts et travaux passent également par Sim.cash.
 function accounts(s){
   const b=s.finance;
   if(!b||b.club!==s.id)return;
   if(b.flow?.year!==s.year){
     b.flow={year:s.year,week:s.week,start:s.budget,income:0,spent:0,periods:Array(12).fill(0)};
     b.history??=[];b.reserve??=0;
   }
   return b.flow;
 }
 function log(s,n){
   const a=accounts(s);if(!a)return;
   if(n>=0)a.income+=n;else a.spent-=n;
   a.periods[period(s.week)]+=n;
 }
 // Frais de structure en dehors de la masse salariale sportive (déplacements,
 // organisation, salariés administratifs). Montée progressive après import.
 const maintenance=(s,b)=>{
   const t=Sim.team(s),k=scale(t),base=b.seats*.032+Object.keys(fac).length*12+Object.keys(fac).reduce((a,c)=>a+s.facility[c]*9,0);
   const operations=(ceilCap(s,t)*(.24+.27*k)+b.seats*.045)*Math.min(1,k*2.1);
   return base+operations*(b.legacyYear?clamp((s.year-b.legacyYear)/3,0,1):1);
 };
 const rights=(s,b)=>ceilCap(s,Sim.team(s))*.66*(b.factor||1);
 const partners=(s,b)=>base(s)*(b.sponsor===-1?.78:offers[b.sponsor][1]*b.bonus);
 function attendance(s,b,f){
    const t=Sim.team(s),opponent=s.teams[f.away],k=scale(t);
    const demand=(5200+Math.max(0,t.power-56)*600)*k*(.74+.46*b.run+.012*(opponent.power-t.power)+(Office.derby(s,f)?.26:0)+(f.stage!=='Saison régulière'?.12:0))*(1+effect(s,'pitch')/100);
    return Math.min(b.seats,Math.max(300,Math.round(demand*Math.pow(28*Math.sqrt(k)/b.price,1.27))));
 }
 // Même calendrier et mêmes arrondis que les écritures réelles. Un salaire
 // est cumulé en 52es de k€ entre deux arrêtés, y compris le reliquat arrondi.
 const closes=week=>[4,8,0].includes(week%13);
 const fraction=week=>(week%13===0?5:4)/52;
 const homeGames=s=>Sim.fixtures(s).filter(f=>!f.score&&f.week>=s.week&&f.home===s.id&&!f.neutral);
 const months=['Juillet','Août','Septembre','Octobre','Novembre','Décembre','Janvier','Février','Mars','Avril','Mai','Juin'];
 function period(week){
   const w=Math.min(51,week-1);
   return 3*Math.floor(w/13)+Math.min(2,Math.floor(w%13/4));
 }
 function charges(s,week,pay,accrued){
   const b=s.finance,part=fraction(week);
   const aid=Math.min(b.cover||0,Math.max(0,pay-ceilCap(s,Sim.team(s))));
   return {tv:Math.round(rights(s,b)*part),sponsor:Math.round(partners(s,b)*part),
     support:Math.round(aid*part),wages:Math.round(accrued/52),fixed:-Math.round(-maintenance(s,b)*part)};
 }
 const grant=t=>Math.round(scale(t)*1400);
 function gateIncome(s,b,crowd){
   return {gate:Math.round(crowd*(b.price+effect(s,'vip'))/1000),
     shop:Math.round(crowd*(2+3*b.run)/1000)};
 }
 // Simuler sans signer ni consommer de tirage. Le salaire est une variation
 // annuelle, éventuellement négative lors d'une prolongation moins chère.
 function forecast(s,options){
   return projections(s)(options);
 }
 // Plusieurs offres à comparer au même instant partagent l'effectif et les
 // recettes des matchs connus. Le calcul n'est pas réutilisé après une signature.
 function projections(s){
   const t=Sim.team(s),b=s.finance;
   if(t.national||b?.club!==s.id)return ()=>null;
   const squad=Sim.squad(s),staff=Coaching.payroll(s),day=Business.day(s);
   const payroll=squad.reduce((sum,p)=>sum+p.wage,0);
   const leaving=squad.filter(p=>p.loan||p.joker?.end);
   const gatesByWeek=new Map();
   for(const f of homeGames(s)){
     const {gate,shop}=gateIncome(s,b,attendance(s,b,f));
     const entry=gatesByWeek.get(f.week)||{revenue:0,count:0};
     entry.revenue+=gate+shop;entry.count++;
     gatesByWeek.set(f.week,entry);
   }
   return ({fee=0,wage=0,bonus=0,weeks=53-s.week}={})=>{
     const start=s.budget-fee-bonus;
     let accrued=b.accrued||0,coaching=s.technical?.[s.id]?.accrued||0,reserve=b.reserve||0;
     const plan={start,balance:start,margin:s.cap-payroll-wage,periods:[],gates:0,games:0,
       income:0,fixed:0,wages:0,salary:0,draw:0,july:grant(t)-(b.advance||0),
       firstDeficit:start<0?{label:'Aujourd’hui',week:s.week,balance:start}:null,firstDraw:null};
     let gates=0,count=0;
     for(let week=s.week;week<=52;week++){
       const offset=week-s.week;
       // Les prêts se terminent avant la paie, les jokers après leur dernière semaine.
       const expired=leaving.reduce((n,p)=>n+(day+offset>=(p.loan?.end??p.joker?.end)?p.wage:0),0);
       const pay=payroll-expired+(offset<weeks?wage:0);
       accrued+=pay;coaching+=staff;
       const match=gatesByWeek.get(week);
       if(match){gates+=match.revenue;count+=match.count}
       if(!closes(week))continue;
       const {tv,sponsor,support,wages,fixed}=charges(s,week,pay,accrued);
       const salary=Math.round(coaching/52);
       accrued-=wages*52;coaching-=salary*52;
       const income=tv+sponsor+support,spent=wages+salary+fixed;
       const before=plan.balance+income+gates-spent;
       const draw=Math.max(0,Math.min(reserve,-before));
       reserve-=draw;plan.balance=before+draw;plan.draw+=draw;
       const row={label:months[period(week)],week,income,gates,games:count,spent,draw,balance:plan.balance};
       if(row.balance<0)plan.firstDeficit??=row;
       if(draw)plan.firstDraw??=row;
       plan.periods.push(row);
       plan.income+=income;plan.gates+=gates;plan.games+=count;
       plan.fixed+=fixed;plan.wages+=wages;plan.salary+=salary;
       gates=0;count=0;
     }
     return plan;
   };
 }
 // Le conseil protège la trésorerie excédentaire, sans effacer l'épargne.
 function saved(s){
   const a=accounts(s);
   return Math.round(Math.max(0,Math.min(a.income-a.spent,s.budget-ceilCap(s,Sim.team(s))*.55))*.7);
 }
 function close(s,h){
   if(Sim.team(s).national)return;
   const b=s.finance,a=accounts(s);
   const parked=saved(s);
   if(parked){
     b.reserve+=parked;Sim.cash(s,-parked,'Mise en réserve du résultat');
   }
   const end={...a,end:s.budget,parked,reserve:b.reserve,rank:h.rank,division:h.league};
   b.history.unshift(end);b.history.length=Math.min(20,b.history.length);
   b.factor=clamp(1+.12*(.5-(h.rank-1)/Math.max(1,Sim.league(s).teams.length-1))+(h.champion===s.id?.03:0),.94,1.09);
 }
 const tariffs=b=>[...new Set([6,9,12,16,20,24,28,32,36,40,45,50,60,75,b.price])].sort((a,b)=>a-b);
 function warning(plan){
   const {firstDeficit:first,firstDraw:reserve}=plan;
   if(first){
     const date=first.label==='Aujourd’hui'?'aujourd’hui':'en '+first.label.toLowerCase();
     return `<b class="negative">Découvert prévu ${date} (${cash(first.balance)}).</b> Une trésorerie négative empêche de payer une indemnité ou une prime de signature.`;
   }
   if(reserve)return `Premier recours à la réserve en ${reserve.label.toLowerCase()}. Elle couvrirait ${cash(plan.draw)} de découvert d’ici juin.`;
   return 'Aucun découvert prévu en fin de mois.';
 }
 function july(plan){
   const debt=s.finance.advance;
   return debt?`L’avance TV sera retenue en juillet ${s.year+1}. À division inchangée, vous recevrez ${cash(plan.july)} de dotation après une retenue de ${cash(debt)} sur ${cash(grant(team()))}.`:
     `À division inchangée, la dotation de juillet ${s.year+1} serait de ${cash(plan.july)}. Toute avance TV demandée à la direction sera déduite à cette date avec 4 % de frais.`;
 }
 function advice(plan){
   const b=s.finance,notes=[];
   if(b.sponsor===-1){
     const standard={...b,sponsor:0,bonus:1};
     const gain=plan.periods.reduce((sum,{week})=>{
       const part=fraction(week);
       return sum+Math.round(partners(s,standard)*part)-Math.round(partners(s,b)*part);
     },0);
     if(gain>0)notes.push(`Le contrat standard proposé par ${offers[0][0]} rapporterait ${cash(gain)} de plus en recettes fixes d’ici juin. ${btn('fin-sponsor','Voir les sponsors','arrow-right')}`);
   }
   // Tester seulement des tarifs plus accessibles pour remplir les tribunes.
   if(plan.games){
     const games=homeGames(s);
     let best=plan.gates,tariff;
     for(const price of tariffs(b).filter(n=>n<b.price)){
       const trial={...b,price};
       let total=0;
       for(const game of games){
         const {gate,shop}=gateIncome(s,trial,attendance(s,trial,game));
         total+=gate+shop;
       }
       if(total>best){best=total;tariff=price}
     }
     if(tariff)notes.push(`Avec des places à ${tariff} € au lieu de ${b.price} €, les entrées et la boutique pourraient rapporter ${cash(best-plan.gates)} de plus d’ici juin. ${btn('fin-tariff','Voir le tarif','arrow-right')}`);
   }
   return [...notes,july(plan)].map(n=>`<p>${n}</p>`).join('');
 }
 function comparison(base,plan){
   const peak=Math.max(1,...[base,plan].flatMap(p=>p.periods.map(r=>Math.abs(r.balance))));
   const signed=n=>n>0?'+'+num(n):num(n);
   const rows=plan.periods.map((r,i)=>{
     const net=r.income+r.gates+r.draw-r.spent,before=base.periods[i].balance;
     return `<tr><th scope="row">${r.label}${r.draw?' *':''}</th>
       <td>${signed(net)}</td><td>${num(before)}</td>
       <td class="${r.balance<0?'negative':'positive'}">${num(r.balance)}</td>
       <td aria-hidden="true"><i style="width:${100*Math.abs(r.balance)/peak}%" class="${r.balance<0?'debit':''}"></i></td></tr>`;
   }).join('');
   return `<table class="fn-months"><caption>Trésorerie en fin de mois · k€</caption>
     <thead><tr><th scope="col">Mois</th><th scope="col">Flux</th><th scope="col">Sans</th><th scope="col">Avec</th><th aria-hidden="true"></th></tr></thead>
     <tbody>${rows}</tbody></table>
     <small>Comparez votre solde sans et avec la recrue. Le flux indique la variation mensuelle avec la recrue, après les frais de signature.${plan.draw?' * La réserve couvrirait '+cash(plan.draw)+' au total.':''}</small>`;
 }
 function scenario(base,room){
   const inputs=[...document.querySelectorAll('#fn-sandbox input')];
   const status=$('#fn-impact'),table=$('#fn-monthly');
   if(inputs.some(el=>!el.validity.valid)){
     status.innerHTML='<p class="negative">Saisissez un montant entier entre 0 et 999 999 k€.</p>';
     table.innerHTML='';return;
   }
   const fee=+$('#fn-fee').value,bonus=+$('#fn-bonus').value,wage=+$('#fn-wage').value;
   const plan=forecast(s,{fee,bonus,wage});
   const problems=[];
   if(fee+bonus>Math.max(0,s.budget))problems.push('Trésorerie insuffisante pour les frais immédiats.');
   else if(fee>room)problems.push('L’indemnité dépasse le budget de recrutement.');
   if(plan.margin<0)problems.push('Le salaire dépasse le plafond annuel.');
   const metric=(label,n)=>`<div><small>${label}</small><b class="${n<0?'negative':''}">${cash(n)}</b></div>`;
   status.innerHTML=`<div class="fn-future">${metric('Après signature',plan.start)}${metric('Marge salariale',plan.margin)}${metric('Juin sans recrue',base.balance)}${metric('Juin avec recrue',plan.balance)}</div>
     ${problems.length?`<p class="negative">${problems.join(' ')}</p>`:''}
     <p>${warning(plan)}</p>
     <small>Salaire à payer d’ici juin · ${cash(plan.wages-base.wages)} sur ${53-s.week} semaine${s.week===52?'':'s'}. Frais immédiats · ${cash(fee+bonus)}.</small>`;
   table.innerHTML=comparison(base,plan);
 }
 function simulator(candidate,loan=false){
   const base=forecast(s),room=Pricing.room(s);
   const targets=candidate?[]:s.watch.map(id=>s.players[id]).filter(p=>p&&p.club!==s.id&&!Business.unavailable(s,p));
   const amount=(id,label)=>field(label,`<input type="number" id="fn-${id}" inputmode="numeric" min="0" max="999999" step="1" placeholder="0">`);
   openModal('Prévisions mensuelles',`<div class="fn-plan">
     <div><h2>${candidate?(loan?'Prêt jusqu’en juin':'Transfert')+' · '+esc(candidate.name):'Simuler un recrutement'}</h2>
       <p>Essai sans engagement. Indiquez les montants en k€. Vous pouvez consacrer jusqu’à ${cash(room)} à l’indemnité.</p>
       <div id="fn-sandbox">
         ${targets.length?field('Préremplir depuis les favoris',sel('fn-favorite',{'':'Saisie libre',...Object.fromEntries(targets.map(p=>[p.id,p.name]))},'')):''}
         <div class="fn-inputs">${amount('fee','Indemnité')}${amount('bonus','Prime')}${amount('wage','Salaire / an')}</div>
       </div>
       <div id="fn-impact" aria-live="polite"></div>
       ${btn('fin-reset','Remettre à zéro','rotate-ccw')}
     </div>
     <div id="fn-monthly"></div>
   </div>
   <div class="fn-advice"><h2>Pistes pour le club</h2>${advice(base)}</div>
   <small>Prévisions à fréquentation estimée et calendrier connu. Les primes de résultat, futures décisions et mises en réserve de juin sont exclues.</small>
   <div class="modalfoot row wrap">${navBtn('board','Direction','building-2')}${btn('close','Fermer','check','primary')}</div>`,true);
   const recalculate=()=>scenario(base,room);
   const fill=o=>{
     $('#fn-fee').value=o?.fee??'';$('#fn-wage').value=o?.pay??'';$('#fn-bonus').value=o?.bonus??0;
   };
   if(candidate)fill(loan?Business.loanTerms(s,candidate):Business.proposal(s,candidate));
   $('#fn-sandbox').addEventListener('input',e=>{
     if(e.target.id==='fn-favorite'){
       const p=s.players[e.target.value];
       fill(p&&Business.proposal(s,p));
     }else if($('#fn-favorite'))$('#fn-favorite').value='';
     recalculate();
   });
   recalculate();
 }
 function overview(){
   const b=s.finance,a=accounts(s),plan=forecast(s);
   const net=a.income-a.spent,peak=Math.max(1,...a.periods.map(n=>Math.abs(n)));
   const labels=['Juil.','Août','Sept.','Oct.','Nov.','Déc.','Janv.','Févr.','Mars','Avr.','Mai','Juin'];
   const row=(label,n)=>`<div class="row wrap between"><span>${label}</span><b class="${n<0?'negative':n>0?'positive':''}">${n>0?'+':''}${cash(n)}</b></div>`;
   return `<section class="panel pad rl-forecast">
      <div class="row wrap between"><h2>Trésorerie · ${season()}</h2>${navBtn('board','Parler à la direction','building-2')}</div>
      <div class="cells">${cell('Encaissements',cash(a.income))}${cell('Décaissements',cash(a.spent))}${cell('Réserve',cash(b.reserve))}${cell('Solde prévu en juin',`<span class="${plan.balance<0?'negative':'positive'}">${cash(plan.balance)}</span>`)}</div>
      ${plan.periods.length?`<div class="fn-outlook row wrap between">
        <div><h2>Prévisions mensuelles</h2><p>${warning(plan)}</p></div>
        ${btn('fin-sim','Simuler un recrutement','chart-no-axes-combined','primary')}</div>`:''}
      <div class="cashflow" role="img" aria-label="Variation de trésorerie par période">${a.periods.map((n,i)=>`<div title="${labels[i]} · ${cash(n)}"><div class="plot"><i class="${n<0?'debit':''}" style="height:${48*Math.abs(n)/peak}%"></i></div><small>${labels[i]}</small></div>`).join('')}</div>
      <div class="cf-legend"><span class="positive">● Excédent</span><span class="negative">● Déficit</span><b>Cumul · ${cash(net)}</b></div>
      <details open><summary>Projection jusqu’en juin · ${plan.games} match(s) à domicile</summary>
      ${row('Droits, partenaires et soutien',plan.income)}${row('Billetterie et boutique',plan.gates)}${row('Salaires des joueurs',-plan.wages)}${row('Salaires des techniciens',-plan.salary)}${row('Structure et entretien',-plan.fixed)}${plan.draw?row('Couverture par la réserve',plan.draw):''}
      <p>Estimation à effectif et fréquentation prévus, avant primes futures, nouveaux transferts et mise en réserve. Les phases finales encore indéterminées sont exclues.${a.week>1?' Suivi à partir de la semaine '+a.week+'.':''}</p>
      <p>${july(plan)}</p></details>
      <details><summary>Réserve et bilans annuels · ${b.history.length} saison(s)</summary>
      <p>En juin, 70 % du bénéfice au-dessus du seuil de trésorerie de ${cash(ceilCap(s,team())*.55)} sont placés en réserve. Cette épargne couvre les découverts. Vous pouvez aussi la solliciter auprès du conseil. Les droits TV de la saison suivante dépendent du classement et du titre national. Les montants sont en euros constants.</p>
      ${b.history.map(h=>`<div class="block"><b>${season(h.year)} · ${LEAGUES[h.division]} · ${place(h.rank)}</b>${row('Flux avant mise en réserve',h.income-h.spent+h.parked)}${row('Mise en réserve',-h.parked)}${row('Budget de clôture',h.end)}</div>`).join('')}</details></section>`;
 }

 function week(s){
   const t=Sim.team(s);
   if(t.national)return;
   init(s);
   const b=s.finance;
   accounts(s);
   const threshold=Math.round(10*effect(s,'recovery'));
   if(threshold)for(const p of Sim.squad(s)){
     // Répartir les fractions de point sur dix semaines sans arrondir la condition du joueur.
     if(!p.injury&&((s.year*52+s.week)*3+Number(p.id.slice(1)))%10<threshold)p.fitness=Math.min(100,p.fitness+1);
   }
   const pay=Sim.wages(s);
   b.accrued=(b.accrued||0)+pay;
   if(!closes(s.week))return;
   const {tv,sponsor,support,wages,fixed}=charges(s,s.week,pay,b.accrued);
   book(s,'Droits TV et dotation',tv);
   book(s,'Partenaires',sponsor);
   book(s,'Salaires des joueurs',-wages);b.accrued-=wages*52;
   book(s,'Soutien aux contrats hérités',support);
   book(s,'Structure et entretien du club',-fixed);
   if(s.budget<0&&b.reserve>0){
     const n=Math.min(-s.budget,b.reserve);
     b.reserve-=n;book(s,'Couverture par la réserve',n);
   }
   b.record.unshift({year:s.year,week:s.week,parts:b.now});
   b.record.length=Math.min(12,b.record.length);b.now={};
 }
 function year(s){
   const t=Sim.team(s),b=s.finance;
   if(t.national)return;
   if(!b||b.club!==s.id)return init(s);
   const deduct=s.strict&&french(b)?penalty(b):0;
   if(deduct){
    const l=Sim.league(s);
    (l.deductions??={})[s.id]=deduct;
    Sim.notify(s,'Direction','Moyenne JIFF insuffisante','Retrait de '+deduct+' points pour la nouvelle saison.','finance');
   }
   const d=division(t)-division(b);
   b.promotion=d<0?0:d>0?3:b.promotion+1;
   Object.assign(b,{cover:Math.round((b.cover||0)*.5),league:t.league,registered:[],sponsor:-1,bonus:1,att:0,homes:0,wins:0,gate:0,total:0,games:0,last:null});
   for(const p of Sim.all(s))initStatus(s,p);
   for(const p of s.academy){
    if(division(t)>=2||t.league==='TOP14'){
      p.cdf=(p.cdf||0)+Number(p.generated<s.year);
      if(p.cdf>=3)p.jiff=true;
    }
   }
   adjust(s);
   book(s,'Dotation de rentrée',grant(t));
   if(b.advance){book(s,'Remboursement de l’avance TV',-b.advance);b.advance=0}
 }
 function price(s,k){
   const b=s.finance;
   if(k==='new')return Math.round(b.seats*.45);
   if(k==='seats')return Math.round(seatsGain(b)*.53);
   return Math.round((100+s.facility[k]**2*125)*Math.sqrt(scale(Sim.team(s))));
 }
 const upgrade=(k,title)=>btn('fin-up',title+' · '+cash(price(s,k)),'plus','',k);
 function view(assetsOnly=false){
   if(Sim.team(s).national)return '';
   init(s);const b=s.finance,t=Sim.team(s),[goal,max]=limits(b);
   const stadium=`<section class="panel pad"><div class="row between wrap"><h2>${esc(t.stadium)}</h2>${tag(num(b.seats)+' places')}</div>
    <div class="cells">${cell('Affluence moyenne',b.homes?num(b.att/b.homes):'—')}${cell('Recettes',cash(b.gate))}${cell('Loges VIP',s.facility.vip+'/5')}${cell('Pelouse',s.facility.pitch+'/5')}</div>
    <p>${b.last?'Face à '+esc(b.last.vs)+' · '+num(b.last.crowd)+' spectateurs et '+cash(b.last.income)+' de billetterie. ':''}Le tarif, les résultats et le prestige de l’adversaire influencent la fréquentation.</p>
    <div class="row wrap">${field('Prix d’entrée',sel('fin-price',Object.fromEntries(tariffs(b).map(n=>[n,n+' €'])),b.price))}
    ${upgrade('seats','Tribune +'+num(seatsGain(b)))}${b.built?'':upgrade('new','Nouveau stade +30 %')}</div></section>`;
   const facilities=`<section class="panel pad"><h2>Infrastructures</h2><p>Les effets indiqués correspondent au niveau actuel. Chaque amélioration remplace le bonus précédent.</p>${Object.entries(fac).map(([k,[title]])=>`<div class="fn-row"><div><b>${title} · ${s.facility[k]}/5</b><small>${describe(s,k)}</small>${s.facility[k]<5?`<small class="positive">Après travaux · ${describe(s,k,s.facility[k]+1)}</small>`:''}</div>${s.facility[k]<5?upgrade(k,'Améliorer'):tag('Maximum','mint')}</div>`).join('')}</section>`;
   if(assetsOnly)return `<div class="stack fn">${facilities}${stadium}</div>`;
   const entries=[{parts:b.now,week:s.week,year:s.year},...b.record].filter(v=>Object.keys(v.parts).length);

   return `<div class="stack fn">
    <section class="panel pad"><div class="row wrap between"><h2>Règlement et effectif</h2><label class="row"><input type="checkbox" id="fin-strict" ${s.strict?'checked':''} ${s.duo?.locked?'disabled':''}>${s.duo?'Contraintes des deux clubs'+(s.duo.locked?' · tour verrouillé':''):'Appliquer les contraintes'}</label></div>
    <p>Plafond ${cash(s.cap)} · ${s.strict?'Encadrement activé':'Enveloppe assouplie'} · ${t.league==='TOP14'?'Référence Top 14':'Plafond simulé'} de ${cash(ceilCap(s,t))}. La marge supplémentaire de ${cash(s.strict?b.caps.strictExtra:b.caps.extra)} est incluse dans le plafond. Les contrats existants sont garantis.${b.cover?' Le club couvre jusqu’à '+cash(b.cover)+' de dépassement cette saison pour les contrats hérités. Cette aide est divisée par deux chaque été.':''}</p>
    ${french(t)?`<div class="cells">${cell('JIFF sur la feuille',count(s)+'/23')}${cell('Moyenne',b.games?(b.total/b.games).toFixed(2):'—')}${cell('Cible',goal)}${cell('Non-JIFF inscrits',b.registered.length+'/'+max)}</div>
     <p>Parcours de formation simulés. Une moyenne insuffisante coûte 6 à 12 points la saison suivante. Chaque inscription supplémentaire en simulation coûte 30 k€.</p>
     <details><summary>Liste des non-JIFF</summary>${Sim.squad(s).filter(p=>!jiff(p)).map(p=>`<button data-act="player" data-id="${p.id}" class="fn-player">${esc(p.name)} · ${b.registered.includes(p.id)?'inscrit':'non inscrit'}</button>`).join('')}</details>`:''}</section>
    ${stadium}
    <section class="panel pad"><h2>Sponsor de la saison</h2><p>${b.sponsor<0?'Les partenaires locaux couvrent '+cash(base(s)*.78)+' par an en attendant votre signature.':'Contrat signé avec '+offers[b.sponsor][0]+' jusqu’en juin.'}</p>
    ${offers.map(([name,fix,win,title],i)=>b.sponsor>=0&&b.sponsor!==i?'':`<div class="fn-row"><div><b>${name}</b><small>${cash(fix*base(s)*b.bonus)}/an · ${cash(win*base(s)*b.bonus)}/victoire · ${cash(title*base(s)*b.bonus)}/titre</small></div>${b.sponsor<0?btn('fin-deal','Négocier','hand-coins','',i):tag('Actif','mint')}</div>`).join('')}</section>
    ${facilities}
    <section class="panel pad"><h2>Comptes mensuels</h2><p>Douze périodes de quatre ou cinq semaines. Les transferts et travaux figurent dans les opérations ci-dessous.</p>${entries.map((v,i)=>`<details ${i?'':'open'}><summary>${when(v.week,'date',v.year)} · ${cash(Object.values(v.parts).reduce((a,c)=>a+c,0))}</summary>${Object.entries(v.parts).map(([k,n])=>`<div class="row between"><span>${esc(k)}</span><b class="${n>0?'positive':'negative'}">${cash(n)}</b></div>`).join('')}</details>`).join('')||empty('Premier bilan en semaine 4.')}</section></div>`;
 }
 function action(act,d){
   if(!act.startsWith('fin-'))return false;
   const k=d.id,b=s.finance,t=Sim.team(s);
   if(act==='fin-sim'||act==='fin-reset'){simulator(k?s.players[k]:null,d.mode==='loan');return true}
   if(act==='fin-sponsor'||act==='fin-tariff'){
     if(page!=='finance')go('finance');else closeModal();
     const target=$(act==='fin-sponsor'?'[data-act="fin-deal"]':'#fin-price');
     target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
     return true;
   }
   if(act==='fin-deal'){
    openModal(offers[k][0],'<p>La formule ambitieuse augmente les primes et le fixe de 15 %. En contrepartie, le sponsor demande un droit d’entrée de 10 % du fixe annuel standard.</p><div class="row wrap">'+btn('fin-sign','Contrat standard','check','',k)+btn('fin-bold','Option ambitieuse · '+cash(base(s)*offers[k][1]*.1),'star','primary',k)+'</div>');return true;
   }
   if(act==='fin-sign'||act==='fin-bold'){
    if(b.sponsor!==-1||!offers[k])return true;
    const fee=act==='fin-bold'?Math.round(base(s)*offers[k][1]*.1):0;
    if(fee>s.budget&&fee){toast('Budget insuffisant.');return true}
    if(fee)Sim.cash(s,-fee,'Droit d’entrée sponsor');
    b.sponsor=+k;b.bonus=fee?1.15:1;
   }
   if(act==='fin-up'){
    const cost=price(s,k);
    if(cost>s.budget){toast('Budget insuffisant.');return true}
    const change=fac[k]?'<p>'+describe(s,k)+' → '+describe(s,k,s.facility[k]+1)+'</p>':'<p>'+num(b.seats)+' → '+num(k==='new'?Math.round(b.seats*1.3):b.seats+seatsGain(b))+' places</p>';
    confirmBox(fac[k]?.[0]||'Agrandissement du stade',change+'<p>Confirmer les travaux pour '+cash(cost)+' ? Le coût est immédiat et l’entretien mensuel augmente.</p>','fin-buy',k,'Valider');return true;
   }
   if(act==='fin-buy'){
     const cost=price(s,k);
     if(cost>s.budget||s.facility[k]>=5||k==='new'&&b.built)return true;
     if(k==='new'){b.seats=Math.round(b.seats*1.3);b.built=true;t.stadium='Grand stade de '+t.short}
     else if(k==='seats')b.seats+=seatsGain(b);
     else s.facility[k]++;
     Sim.cash(s,-cost,fac[k]?.[0]||'Travaux du stade');
   }
   finish('Club mis à jour.');return true;
 }
 function change(el){
   if(el.id==='fin-price')s.finance.price=Number(el.value);
   else if(el.id==='fin-strict'){if(s.duo?.locked)return true;s.strict=el.checked;Duo.each(s,()=>adjust(s))}
   else return false;
   save();render();return true;
 }
 return {log,overview,forecast,projections,warning,close,saved,reference:ceilCap,effect,academyLimit,adjust,init,week,result,year,view,action,change,check,jiff};
})();
