/* Engagements différés et remplacements médicaux, en k€.
   Le contrat reste attaché au joueur dans la sauvegarde, même si le manager
   change de club. Les scénarios sont exclusifs et suivent les montées réelles. */
const Renforts=(()=>{
  'use strict';
  const tiers=['TOP14','PROD2','NAT','NAT2'];
  const division=t=>t.league.startsWith('NAT2')?'NAT2':t.league;
  const label=league=>league==='NAT2'?'Nationale 2':LEAGUES[league]||league;
  const opening=s=>Agenda.date(s.week,s.year).getFullYear()>s.year;
  const own=(s,p)=>p&&s.players[p.id]===p&&p.club===s.id&&!Sim.team(s).national;
  const pending=(s,p)=>p.precontract?.club===s.id&&p.precontract.year===s.year+1;
  function scenarios(s){
    const current=division(Sim.team(s)),i=tiers.indexOf(current);
    if(i<0)return [current];
    const available=league=>s.cal.leagues.some(l=>division({league:l.id})===league);
    return tiers.filter((league,n)=>Math.abs(n-i)<=1&&available(league)&&
      !(i===2&&n===3&&Sim.league(s,'NAT').teams.length===14));
  }
  function context(s,league){
    const team=Sim.team(s),t={...team,league};
    // Un promu gagne en attractivité. Les exigences de l'agent et du joueur
    // restent celles du marché habituel, calculées pour le championnat ciblé.
    t.rep=clamp(Business.rep(team)+(Business.lower(team)-Business.lower(t))*.55,1,5);
    return {...s,teams:{...s.teams,[s.id]:t}};
  }
  const ceiling=(year,league,strict)=>{
    const base=Finance.reference({year},{league});
    return base+Math.round(base*(strict?.03:.06));
  };
  function projection(s,league,all=Sim.all(s)){
    const delta=Business.lower(Sim.team(s))-Business.lower({league});
    const staying=all.filter(p=>p.club===s.id&&p.contract>1&&!p.loan&&!p.joker&&
      p.age+1<p.retire&&!(p.promise?.clause&&delta<0));
    const incoming=all.filter(p=>pending(s,p)&&p.precontract.league===league);
    const wages=staying.reduce((a,p)=>a+(delta>0&&p.promise?.rise?Math.round(p.wage*1.1):p.wage),0);
    const future=incoming.reduce((a,p)=>a+p.precontract.wage,0);
    const cap=ceiling(s.year+1,league,s.strict);
    return {league,wages,future,incoming,staying,cap,room:cap-wages-future,count:incoming.length+staying.length};
  }
  function expiring(s,p){
    return !!(p&&s.players[p.id]===p&&p.club&&!Business.managed(s,p.club)&&
      p.contract===1&&!p.loan&&!p.joker&&!p.precontract&&p.age+1<p.retire);
  }
  function terms(desk,p,years){
    const future={...p,age:p.age+1};
    const req=Business.needs(desk,future);
    const offer={role:req.role,clause:req.clause,rise:req.rise,negotiated:true,bonus:0};
    const max=Math.min(5,p.retire-future.age);
    years??=Math.min(max,Business.profile(desk,future).years);
    // Le salaire compense la prime, aucune avance à rembourser si la clause échoue.
    const wage=Business.salaryFloor(desk,future,years,offer);
    return {...offer,wage,years,max};
  }
  function reserve(s,p,league,years){
    if(Sim.team(s).national||!expiring(s,p))return 'Ce joueur ne peut plus signer de précontrat.';
    if(!opening(s))return 'Les précontrats ouvrent en janvier.';
    if(!scenarios(s).includes(league))return 'Cette division n’est pas accessible.';
    const desk=context(s,league);
    const reason=Business.unavailable(desk,p);
    if(reason)return reason;
    if(!Number.isInteger(years)||years<1||years>Math.min(5,p.retire-p.age-1))return 'Durée incompatible avec le départ à la retraite.';
    const offer=terms(desk,p,years);
    if(projection(s,league).room<offer.wage)return 'Plafond salarial prévisionnel dépassé dans cette division.';
    p.precontract={...offer,club:s.id,year:s.year+1,source:p.club,league,strict:!!s.strict,signed:Business.day(s)};
    delete p.neg;
    s.deals=s.deals.filter(d=>d.id!==p.id);
    Sim.notify(s,'Mercato','Accord pour juillet · '+p.name,
      'Il terminera la saison à '+s.teams[p.club].short+'. Son contrat de '+years+' an(s) à '+offer.wage+' k€ par an prendra effet si le club joue en '+label(league)+'. Gardez cette marge sous le plafond.','deals');
    return '';
  }

  // Après les changements de division et la fin des anciens contrats, avant le
  // recrutement estival de l’IA. Priorité aux premiers accords en cas de dépassement.
  function summer(s){
    const all=Sim.all(s);
    const players=all.filter(p=>p.precontract).sort((a,b)=>a.precontract.signed-b.precontract.signed);
    const payroll={};
    for(const p of players){
      const c=p.precontract,t=s.teams[c.club];
      delete p.precontract;
      if(!t||t.national||c.year!==s.year)continue;
      const used=payroll[c.club]??=all.reduce((a,q)=>a+(q.club===t.id&&q.contract>0?q.wage:0),0);
      const strict=Duo.managed(s,t.id)?s.strict:c.strict;
      const reason=division(t)!==c.league?'condition de division non remplie':
        p.club&&p.club!==c.source||p.contract>0?'nouveau contrat ailleurs':
        used+c.wage>ceiling(s.year,c.league,strict)?'marge salariale insuffisante':'';
      const report=t.summerReport??=[];
      if(reason){report.push(p.name+' · accord caduc, '+reason+'.');continue}
      Office.transfer(s,p,c.source,t.id,0);
      p.club=t.id;p.wage=c.wage;p.contract=c.years;p.training='auto';
      p.morale=80;p.bids=0;p.exit=p.worry=false;
      delete p.development;delete p.neg;delete p.blocked;delete p.until;
      p.promise={role:c.role,rise:c.rise,clause:c.clause,start:Business.day(s),games:0};
      payroll[c.club]+=p.wage;
      report.push(p.name+' rejoint le groupe pour '+c.years+' an(s) sans indemnité.');
    }
  }
  function results(s){
    const t=Sim.team(s);
    if(!t.summerReport)return;
    Sim.notify(s,'Mercato','Précontrats de juillet · '+label(division(t)),t.summerReport.join(' '),'squad');
    delete t.summerReport;
  }

  // Sur les blessures les plus sérieuses, une minorité dure 10 à 16 semaines.
  // Les bits bas du tirage précédent évitent de décaler la simulation du monde.
  function injury(s,p,normal){
    return normal===6&&s.rng%5<2?10+(s.rng>>>8)%7:normal;
  }
  const coverage=(s,hurt)=>Sim.squad(s).find(p=>p.joker?.forId===hurt.id);
  const eligible=(s,hurt)=>own(s,hurt)&&!hurt.joker&&!hurt.jokerUsed&&hurt.injury>=8&&s.week<=51&&!coverage(s,hurt);
  const candidates=(s,hurt)=>Sim.all(s).filter(p=>!p.club&&!p.injury&&p.age>=18&&
    Positions.canPlay(p,hurt.pos)&&!Business.unavailable(s,p)).sort((a,b)=>b.rating-a.rating);
  const allowance=p=>Math.ceil(Sim.pay(p)*1.12);
  function hire(s,hurt,p){
    if(!eligible(s,hurt))return 'Il faut un joueur indisponible au moins huit semaines et sans remplaçant médical.';
    if(!p||!candidates(s,hurt).includes(p))return 'Choisissez un joueur libre et disponible à ce poste.';
    const wage=allowance(p);
    if(Sim.wages(s)+wage>s.cap)return 'Plafond salarial dépassé.';
    const weeks=Math.min(53-s.week,hurt.injury);
    if(s.budget<Math.ceil(wage*weeks/52))return 'Trésorerie insuffisante pour cette mission.';
    Office.transfer(s,p,'',s.id,0);
    hurt.jokerUsed=true;
    p.joker={forId:hurt.id,name:hurt.name,start:Business.day(s),club:s.id};
    p.club=s.id;p.contract=1;p.wage=wage;p.training='auto';p.morale=75;p.worry=p.exit=false;
    delete p.promise;delete p.neg;delete p.development;
    s.deals=s.deals.filter(d=>d.id!==p.id);
    Sim.notify(s,'Infirmerie','Joker médical · '+p.name,
      'Il remplace '+hurt.name+'. Son salaire entre dans la masse salariale au prorata des semaines passées au club. À la reprise, vous pourrez le garder ou le libérer.','lineup');
    return '';
  }
  function release(s,p){
    if(!own(s,p)||!p.joker)return 'Ce joueur ne fait pas partie des jokers médicaux.';
    p.club='';p.contract=0;p.wage=Sim.pay(p);p.training='auto';p.exit=p.worry=false;
    delete p.joker;delete p.discussion;delete p.promise;delete p.returnPlan;
    Sim.plan(s);
    return '';
  }
  function permanent(s,p){
    const free={...p,club:'',contract:0};
    delete free.joker;
    const years=Math.min(3,p.retire-p.age);
    const {role,clause,rise}=Business.needs(s,free);
    const offer={role,clause,rise,negotiated:true,bonus:0};
    return {...offer,years,wage:Business.salaryFloor(s,free,years,offer),error:Business.unavailable(s,free)};
  }
  function keep(s,p){
    if(!own(s,p)||!p.joker)return 'Ce joueur ne fait pas partie des jokers médicaux.';
    const contract=permanent(s,p);
    if(contract.years<2)return 'Ce joueur prend sa retraite en juin.';
    if(contract.error)return contract.error;
    if(Sim.wages(s)-p.wage+contract.wage>s.cap)return 'Plafond salarial dépassé.';
    Business.sign(s,p,contract,false);
    p.contract=contract.years;p.wage=contract.wage;p.lastMove=Business.day(s);
    delete p.joker;
    Sim.notify(s,'Mercato',p.name+' reste au club','Contrat professionnel jusqu’en juin '+(s.year+p.contract)+'.','squad');
    return '';
  }
  function leave(s){
    for(const p of Sim.squad(s)){
      if(p.joker)release(s,p);
      delete p.jokerUsed;delete p.jokerAlert;
    }
  }
  function week(s){
    if(Sim.team(s).national)return;
    if(!opening(s)&&opening({...s,week:s.week+1})){
      Sim.notify(s,'Mercato','Vos précontrats pour juillet',
        'Vous pouvez réserver un joueur en fin de contrat sans indemnité. Comparez les marges salariales et choisissez la division qui déclenchera sa venue.','market');
    }
    const now=Business.day(s)+1;
    for(const p of Sim.squad(s)){
      if(!p.injury||s.week===52){delete p.jokerAlert;delete p.jokerUsed}
      if(eligible(s,p)&&!p.jokerAlert){
        p.jokerAlert=true;
        const room=s.cap-Sim.wages(s),weeks=Math.min(p.injury,53-s.week);
        const free=candidates(s,p).filter(q=>allowance(q)<=room&&Math.ceil(allowance(q)*weeks/52)<=s.budget);
        Sim.notify(s,'Infirmerie','Remplacer '+p.name+' pendant '+p.injury+' semaines',
          (free.length?free[0].name+' est libre à ce poste. Ouvrez le dossier des jokers médicaux pour comparer les salaires.':'Aucun spécialiste libre ne rentre dans votre enveloppe. Pensez à une promotion du centre.')+' Vous pouvez aussi confier ces minutes à un jeune.','deals');
      }
      const j=p.joker;
      if(!j)continue;
      const hurt=s.players[j.forId];
      if(s.week===52||j.end&&now>=j.end){
        release(s,p);
        Sim.notify(s,'Infirmerie','Fin de mission · '+p.name,'Le joker médical est à nouveau libre. Recomposez votre feuille de match si nécessaire.','lineup');
      }else if(!j.end&&(!hurt?.injury||hurt.club!==s.id||s.week===51)){
        j.end=Math.min(now+2,(s.year+1)*52);
        Sim.notify(s,'Infirmerie','Faut-il conserver '+p.name+' ?',
          (s.week===51?'La saison se termine. ':j.name+' ne nécessite plus de remplacement. ')+
          'Vous avez '+(j.end-now)+' semaine(s) pour lui proposer un contrat ou le libérer. Sans décision, il partira libre.','deals');
      }
    }
  }

  // Le dossier est accessible depuis le marché, les offres et les fiches.
  const link=p=>`<button class="row rf-player" data-act="player" data-id="${p.id}">${rating(p.rating)}<span><b>${esc(p.name)}</b><small>${POS[p.pos]} · ${p.age} ans · ${esc(s.teams[p.club]?.short||'Libre')}</small></span></button>`;
  const divisionName=league=>{
    const d=Business.lower(Sim.team(s))-Business.lower({league});
    return (d===0?'':d>0?'Montée · ':'Descente · ')+label(league);
  };
  const clauses=o=>Business.roles[o.role]+(o.rise?' · +10 % en cas de montée':'')+(o.clause?' · Départ libre si relégation':'');
  function banner(){
    if(nat())return '';
    const roster=Sim.squad(s),waiting=roster.filter(p=>eligible(s,p)),active=roster.filter(p=>p.joker);
    const total=Sim.all(s).filter(p=>pending(s,p)).length;
    const hint=total?total+' précontrat(s) signé(s) pour juillet':opening(s)?'Joueurs en fin de contrat · Sans indemnité':'Précontrats dès janvier · Consulter les projections';
    return `<section class="panel rf-banner">
       <div class="row between wrap ph"><span class="stretch"><b>Anticiper la saison ${season(s.year+1)}</b><small>${hint}</small></span>
       ${navBtn('effectif','Plan d’effectif','clipboard-list')}${btn('rf-future','Préparer juillet','calendar-clock')}</div>
       ${waiting.map(p=>`<div class="row wrap between ph border"><span class="stretch"><b>${esc(p.name)} · ${POS[p.pos]}</b><small>Absence de ${p.injury} semaines · Remplacement possible</small></span>${btn('rf-cover','Chercher un joker','heart-pulse','primary',p.id)}</div>`).join('')}
       ${active.map(p=>`<div class="row wrap between ph border"><span class="stretch"><b>Joker · ${esc(p.name)}</b><small>${mission(p)}</small></span>${btn('rf-joker','Gérer la mission','clipboard-list',p.joker.end?'primary':'',p.id)}</div>`).join('')}
       ${!waiting.length&&!active.length?'<div class="ph border"><small>Joker médical disponible dès huit semaines d’absence, jusqu’à l’avant-dernière semaine de juin.</small></div>':''}
    </section>`;
  }
  function mission(p){
    const j=p.joker;
    return j.end?'Décision sous '+Math.max(0,j.end-Business.day(s))+' semaine(s) · Départ libre sans réponse':'Remplace '+esc(j.name)+' · Jusqu’au retour ou en juin';
  }
  function profile(p){
    if(own(s,p)&&p.joker)return `<div class="block rf-box"><b>Joker médical</b><p>${mission(p)}</p>${btn('rf-joker','Gérer la mission','heart-pulse','',p.id)}</div>`;
    if(eligible(s,p))return `<div class="block rf-box"><p>Cette absence permet un renfort temporaire à son poste.</p>${btn('rf-cover','Chercher un joker médical','heart-pulse','',p.id)}</div>`;
    if(own(s,p)&&p.injury){
      const cover=coverage(s,p);
      if(cover)return `<div class="block">${btn('rf-joker','Joker · '+esc(cover.name),'heart-pulse','',cover.id)}</div>`;
    }
    if(pending(s,p))return `<div class="block rf-box"><b>Précontrat signé · ${label(p.precontract.league)}</b><p>${p.precontract.years} an(s) · ${cash(p.precontract.wage)}/an · ${clauses(p.precontract)}</p>${btn('rf-future','Voir les engagements','calendar-clock')}</div>`;
    if(expiring(s,p))return `<div class="block rf-box row wrap between"><span>Libre en juillet ${s.year+1}</span>${opening(s)?btn('rf-offer','Précontrat pour juillet','calendar-clock','',p.id):tag('Précontrat dès janvier')}</div>`;
    return '';
  }
  function dashboard(){
    const preferred=page==='effectif'?$('#ef-division')?.value:null;
    const position=page==='effectif'?$('#ef-pos')?.value:null;
    const all=Sim.all(s),leagues=scenarios(s),rows=leagues.map(l=>projection(s,l,all));
    const cards=rows.map(r=>`<div class="rf-box">
      <b>${divisionName(r.league)}</b><small>${r.count} joueurs engagés · ${cash(r.wages+r.future)} / ${cash(r.cap)}</small>
      <div class="rf-bar"><i style="width:${clamp(100*(r.wages+r.future)/r.cap,0,100)}%"></i></div>
      <b class="${r.room<0?'negative':'positive'}">${cash(r.room)} de marge</b></div>`).join('');
    const agreed=rows.flatMap(r=>r.incoming).map(p=>`<div class="rf-row">${link(p)}<span><b>${label(p.precontract.league)}</b><small>${p.precontract.years} an(s) · ${cash(p.precontract.wage)}/an</small></span></div>`).join('');
    openModal('Préparer juillet '+(s.year+1),`<div class="rf-board">
      <div class="rf-scenarios">${cards}</div>
      <small>Après retraites, prêts, fins de contrat et clauses de montée ou de descente. Plafond de référence majoré de ${s.strict?3:6} %, hors dérogations. Les prolongations futures réduiront cette marge.</small>
      ${agreed?'<div><h2>Précontrats signés</h2>'+agreed+'</div>':''}
      <div><h2>Fins de contrat en juin</h2>
      <p>${opening(s)?'Choisissez une division et validez l’accord.':'Signatures dès janvier. Ajoutez vos cibles aux favoris sur leur fiche.'} ${leagues.length>1?'Chaque accord vaut pour une seule division. Prévoyez une solution de repli dans l’autre cas.':''}</p>
      <div class="rf-tools">${sel('rf-league',Object.fromEntries(leagues.map(l=>[l,divisionName(l)])),preferred||division(team()),'Division visée')}
        ${sel('rf-pos',{'':'Tous les postes',...POS},position||'','Poste')}
        <input type="search" aria-label="Nom ou club" id="rf-query" placeholder="Nom ou club"></div>
      <div id="rf-list"></div></div></div>`,true);
    shortlist();
  }
  function shortlist(){
    const league=$('#rf-league').value,pos=$('#rf-pos').value,q=norm($('#rf-query').value);
    const desk=context(s,league),available=Sim.all(s).filter(p=>expiring(s,p)&&(!pos||Positions.canPlay(p,pos))&&
      (!q||norm(p.name+' '+s.teams[p.club].name).includes(q))&&!Business.unavailable(desk,p));
    available.sort((a,b)=>b.rating-a.rating||a.age-b.age);
    $('#rf-list').innerHTML=available.length?`<small>${Math.min(16,available.length)} sur ${available.length} profils intéressés · Affinez par nom ou poste</small>`+
      available.slice(0,16).map(p=>`<div class="rf-row">${link(p)}<b>${cash(terms(desk,p).wage)}/an</b>${opening(s)?btn('rf-terms','Précontrat','pen-line','',p.id):btn('player','Fiche','user-round','',p.id)}</div>`).join(''):
      empty('Aucun joueur intéressé. Essayez un autre poste ou une autre division.');
  }
  function offer(p,league){
    if(!expiring(s,p)||!opening(s))return toast('Précontrat indisponible.');
    const leagues=scenarios(s);
    league??=leagues.find(l=>!Business.unavailable(context(s,l),p))||division(team());
    const quote=terms(context(s,league),p);
    openModal('Précontrat · Juillet '+(s.year+1),identity(p)+`<div class="rf-board">
      <div class="gridtwo">${field('Division requise',sel('rf-condition',Object.fromEntries(leagues.map(l=>[l,divisionName(l)])),league))}
      ${field('Durée dès juillet',sel('rf-years',Object.fromEntries(Array.from({length:quote.max},(_,i)=>[i+1,(i+1)+' an'+(i?'s':'')])),quote.years))}</div>
      <div id="rf-quote" data-player="${p.id}" aria-live="polite"></div></div>
      <div class="modalfoot row wrap between">${btn('rf-future','Retour','chevron-left')}${btn('rf-sign','Signer le précontrat','check','primary',p.id)}</div>`);
    updateOffer(p);
  }
  function updateOffer(p){
    const league=$('#rf-condition').value,desk=context(s,league),termsNow=terms(desk,p,+$('#rf-years').value);
    const room=projection(s,league).room-termsNow.wage;
    const err=Business.unavailable(desk,p)||(room<0?'Plafond salarial prévisionnel dépassé.':'');
    $('#rf-quote').innerHTML=`<div class="rf-box">
      <div class="row between wrap"><b>${cash(termsNow.wage)}/an</b>${tag('Sans indemnité','mint')}</div>
      <p>${clauses(termsNow)}</p><b class="${room<0?'negative':'positive'}">Après accord · ${cash(room)} de marge</b></div>
      <p>${esc(p.name)} reste dans son club jusqu’en juin. Son arrivée est ferme si vous jouez en ${label(league)} avec une marge suffisante en juillet. À défaut, l’accord prend fin sans frais. Les premiers signataires ont la priorité.</p>
      ${err?'<b class="negative">'+esc(err)+'</b>':''}`;
    $('[data-act="rf-sign"]').disabled=!!err;
  }
  if(typeof document!=='undefined')document.addEventListener('input',e=>{
    if(['rf-query','rf-league','rf-pos'].includes(e.target.id))shortlist();
    if(['rf-condition','rf-years'].includes(e.target.id))updateOffer(s.players[$('#rf-quote').dataset.player]);
  });
  function cover(hurt){
    if(!eligible(s,hurt))return toast('Cette absence ne permet pas de joker médical.');
    const weeks=Math.min(hurt.injury,53-s.week),list=candidates(s,hurt),room=s.cap-Sim.wages(s);
    const rows=list.map(p=>{
      const wage=allowance(p),total=Math.ceil(wage*weeks/52);
      return `<div class="rf-row">${link(p)}<span><b>≈ ${cash(total)}</b><small>${cash(wage)}/an</small></span>
      ${wage>room?tag('Hors plafond','pink'):total>s.budget?tag('Hors budget','pink'):btn('rf-check','Choisir','chevron-right','',p.id)}</div>`;
    }).join('');
    openModal('Joker médical · '+POS[hurt.pos],`<div class="rf-board" id="rf-cover" data-hurt="${hurt.id}">
      <div class="rf-box"><b>${esc(hurt.name)} · ${hurt.injury} semaines d’absence</b>
      <p>Marge salariale de ${cash(room)}/an. Le salaire annuel compte dans le plafond. La trésorerie est débitée au prorata de la mission. Coûts estimés pour ${weeks} semaines.</p>
      ${navBtn('academy','Étudier une promotion du centre','graduation-cap')}</div>
      <div><h2>Joueurs libres à ce poste</h2>${rows||empty('Aucun joueur libre disponible à ce poste.')}</div></div>`,true);
  }
  function manage(p){
    if(!own(s,p)||!p.joker)return toast('Mission terminée.');
    const c=permanent(s,p);
    const err=c.years<2?'Retraite en juin.':c.error||(Sim.wages(s)-p.wage+c.wage>s.cap?'Plafond salarial dépassé.':'');
    openModal('Joker médical',identity(p)+`<div class="rf-box"><b>${mission(p)}</b>
      <p>${p.season.minutes} minutes cette saison · ${cash(p.wage)}/an actuellement</p>
      ${err?'<p>'+esc(err)+'</p>':`<b>Engagement jusqu’en juin ${s.year+c.years}</b><p>${cash(c.wage)}/an · ${clauses(c)}</p>`}
      </div><div class="modalfoot row wrap between">${btn('rf-leave','Libérer','x','',p.id)}${err?'':btn('rf-keep','Signer le contrat pro','check','primary',p.id)}</div>`);
  }
  function action(act,d){
    if(nat())return true;
    const p=s.players[d.id];
    switch(act){
      case 'rf-future':dashboard();break;
      case 'rf-offer':offer(p);break;
      case 'rf-terms':offer(p,$('#rf-league').value);break;
      case 'rf-sign':operation(reserve(s,p,$('#rf-condition').value,+$('#rf-years').value),'Précontrat signé. Retrouvez vos engagements dans « Préparer juillet ».');break;
      case 'rf-cover':cover(p);break;
      case 'rf-check':{
        const hurt=s.players[$('#rf-cover').dataset.hurt];
        confirmBox('Engager un joker médical',identity(p)+`<p>${esc(p.name)} remplacera ${esc(hurt.name)} pour ${cash(allowance(p))}/an, sans indemnité. Vous pourrez le conserver après le retour du titulaire ou le libérer.</p>`,'rf-hire',hurt.id+'-'+p.id,'Signer');
        break;
      }
      case 'rf-hire':{
        const [hurt,id]=d.id.split('-');
        operation(hire(s,s.players[hurt],s.players[id]),'Joker engagé. Vous pouvez le placer sur la feuille de match.');
        break;
      }
      case 'rf-joker':manage(p);break;
      case 'rf-keep':operation(keep(s,p),'Contrat professionnel signé.');break;
      case 'rf-leave':confirmBox('Fin de mission',identity(p)+'<p>Le joueur quitte le club aujourd’hui. Il pourra signer librement ailleurs.</p>','rf-release',p.id,'Libérer');break;
      case 'rf-release':operation(release(s,p),'Le joueur est libre.');break;
    }
    return true;
  }
  return {division,label,banner,profile,action,week,summer,results,leave,injury,scenarios,projection,terms,context,reserve,candidates,eligible,hire,keep,release};
})();
