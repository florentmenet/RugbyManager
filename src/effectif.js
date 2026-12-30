/* Projeter les contrats sans simuler l'avenir ni modifier la composition.
   Un polyvalent ne peut pas couvrir deux maillots sur une même feuille. */
const Effectif=(()=>{
  'use strict';
  function distribute(players,slots){
    const groups=Object.fromEntries(Object.keys(POS).map(k=>[k,[]]));
    const assigned=Positions.assign(players,slots,p=>p.rating),taken=new Set();
    assigned.forEach((p,i)=>{
      if(!p)return;
      groups[slots[i]].push(p);
      taken.add(p.id);
    });
    for(const p of players)if(!taken.has(p.id))groups[p.pos].push(p);
    return groups;
  }
  function plan(w,division=Renforts.division(Sim.team(w))){
    const slots=Sport.slots(w),current=Sim.squad(w);
    const july=Renforts.projection(w,division);
    const next=[...july.staying,...july.incoming];
    const later=next.filter(p=>p.age+2<p.retire&&(p.club===w.id?p.contract>2:p.precontract.years>=2));
    const groups=[current.filter(p=>!p.injury),next,later].map(list=>distribute(list,slots));
    const rows=Object.keys(POS).map(pos=>{
      const need=slots.filter(k=>k===pos).length;
      const players=groups.map(g=>g[pos]);
      const counts=players.map(list=>list.length);
      const missing=counts.map(n=>Math.max(0,need-n));
      const priority=missing[0]*1000+missing[1]*100+missing[2]*10+Number(counts[0]===need);
      return {pos,need,players,counts,missing,priority};
    });
    const priority=rows.reduce((best,row)=>row.priority>best.priority?row:best);
    return {rows,priority,july,current,division,missing:groups.map((_,i)=>rows.reduce((a,r)=>a+r.missing[i],0))};
  }
  /* Chaque prix provient de la même proposition que la fenêtre de négociation.
     Indexer une fois les vendeurs évite un parcours du monde par candidat. */
  function targets(w,pos,{route='sign',order='rating',cost=Infinity,wage=Infinity,jiff=false,solvent=false}={}){
    const results=[];
    if(Sim.team(w).national||!POS[pos]||route==='loan'&&w.week>=53)return results;
    const people=Sim.all(w),squads=new Map();
    for(const p of people){
      if(!squads.has(p.club))squads.set(p.club,[]);
      squads.get(p.club).push(p);
    }
    const forecast=solvent?Finance.projections(w):null;
    const available=Pricing.room(w),margin=Math.min(wage,w.cap-Sim.wages(w));
    const cashLimit=Math.min(cost,Math.max(0,w.budget));
    for(const p of people){
      if(p.club===w.id||p.injury||p.retire<=p.age||!Positions.canPlay(p,pos))continue;
      if(jiff&&!Finance.jiff(p)||order==='youth'&&p.age>23||route==='free'&&p.club)continue;
      let offer,interest;
      if(route==='loan'){
        offer=Business.loanTerms(w,p);
        if(offer.error)continue;
      }else{
        interest=Business.marketInterest(w,p);
        if(interest==='closed'||route==='open'&&interest!=='open')continue;
        offer=Business.proposal(w,p,'initial',squads.get(p.club));
        if(!offer.years)continue;
      }
      const upfront=offer.fee+(offer.bonus||0);
      if(offer.fee>available||offer.pay>margin||upfront>cashLimit)continue;
      if(forecast&&forecast({fee:offer.fee,bonus:offer.bonus,wage:offer.pay}).firstDeficit)continue;
      results.push({p,offer,interest,upfront});
    }
    return results.sort((a,b)=>{
      if(order==='price'){
        const diff=a.upfront+a.offer.pay-b.upfront-b.offer.pay;
        if(diff)return diff;
      }
      return b.p.rating-a.p.rating||Number(a.p.pos!==pos)-Number(b.p.pos!==pos)||
        a.upfront-b.upfront||a.offer.pay-b.offer.pay||a.p.age-b.p.age;
    });
  }
  return {plan,targets};
})();

const EffectifUI=(()=>{
  'use strict';
  function caption(){
    const n=Effectif.plan(s).missing[1];
    return n?n+(n===1?' place à couvrir':' places à couvrir')+' en juillet':'Les 23 couverts en juillet';
  }
  function board(data,choice){
    const leagues=Renforts.scenarios(s);
    const division=leagues.length>1?sel('ef-division',Object.fromEntries(leagues.map(k=>[k,Renforts.label(k)])),data.division,'Division visée en juillet'):esc(Renforts.label(data.division));
    const numbers=r=>r.counts.map((n,i)=>`<span class="ef-count ${r.missing[i]?'ef-short':n===r.need?'ef-level':''}" aria-label="${n} joueurs pour ${r.need} places">${n}</span>`).join('');
    const bench=Sport.strategy(s,s.id).bench;
    return `<section class="panel ef-board">
      <div class="row between wrap"><h2>Couverture des 23</h2><label class="row">En juillet ${division}</label></div>
      <div class="ef-line ef-head"><span>Poste</span><span>Besoin</span><span>Actuel</span><span>${season(s.year+1)}</span><span>${season(s.year+2)}</span></div>
      ${data.rows.map(r=>`<button data-act="ef-post" data-id="${r.pos}" class="ef-line" aria-pressed="${r===choice}">
        <b>${POS[r.pos]}</b><span>${r.need}</span>${numbers(r)}
      </button>`).join('')}
      <div class="ef-legend row wrap"><span>Banc ${bench} + ${8-bench}</span><b>Juste assez</b><b>Manque</b></div>
      <details><summary>Comment lire les chiffres ?</summary>
        <p>Chaque colonne répartit les joueurs entre les postes du XV et du banc, puis ajoute les réservistes à leur poste principal. Un polyvalent compte une seule fois. La colonne actuelle exclut les blessés.</p>
        <p>Pour les saisons suivantes, seuls les contrats en cours et les précontrats pour la division choisie sont retenus, sous réserve du plafond salarial. Aucune prolongation, blessure ou promotion du centre n’est anticipée. La division choisie reste la même la deuxième année.</p>
      </details>
    </section>`;
  }
  function decision(p,data){
    if(p.loan)return ['Prêt en cours',btn('player','Voir le prêt','','',p.id)];
    if(p.joker)return ['Joker médical',btn('rf-joker','Gérer','','',p.id)];
    if(p.age+1>=p.retire)return ['Retraite en juin',''];
    if(p.precontract)return ['Précontrat · '+Renforts.label(p.precontract.league),''];
    if(p.contract===1)return ['Fin de contrat en juin',btn('deal','Prolonger','','',p.id)];
    if(!data.july.staying.includes(p))return ['Clause de descente',''];
    if(p.age+2>=p.retire)return ['Retraite en juin '+(s.year+2),''];
    return ['Jusqu’en juin '+(s.year+p.contract),''];
  }
  function member(p,data,r,academy=false){
    const [label,action]=academy?[potText(p)+' de potentiel',btn('promote','Promouvoir','','',p.id)]:decision(p,data);
    const status=p.injury?'Blessé · '+p.injury+' sem.':p.club!==s.id&&!academy?'Arrivée en juillet':p.pos!==r.pos?POS[p.pos]+' polyvalent':p.age+' ans';
    const salary=p.precontract?.wage??p.wage;
    return `<div class="ef-member row">
       <button class="row stretch" data-act="player" data-id="${p.id}">
         ${rating(p.rating)}<span><b>${esc(p.name)}</b><small>${status} · ${cash(salary)}/an</small></span>
       </button>
       <span>${label}</span>${action}
     </div>`;
  }
  function detail(data,r){
    const here=data.current.filter(p=>Positions.canPlay(p,r.pos));
    const academy=s.academy.filter(p=>Positions.canPlay(p,r.pos)).sort((a,b)=>b.rating-a.rating);
    const list=here.concat(data.july.incoming.filter(p=>Positions.canPlay(p,r.pos)));
    const urgent=p=>p.club===s.id&&p.contract===1&&!p.loan&&!p.joker;
    list.sort((a,b)=>Number(urgent(b))-Number(urgent(a))||b.rating-a.rating);
    const [now,next,later]=r.missing;
    const whenShort=now?'aujourd’hui':next?'en juillet '+(s.year+1):'en juillet '+(s.year+2);
    const missing=now||next||later;
    const title=missing?(missing===1?'Une place à couvrir ':missing+' places à couvrir ')+whenShort:'Poste couvert sur trois saisons';
    const group=(players,limit,young=false)=>{
      const rows=players.map(p=>member(p,data,r,young));
      return rows.slice(0,limit).join('')+(rows.length<=limit?'':`<details><summary>${rows.length-limit===1?'Voir le dernier joueur':'Voir les '+(rows.length-limit)+' autres joueurs'}</summary>${rows.slice(limit).join('')}</details>`);
    };
    return `<section class="panel ef-detail" id="ef-detail">
      <div class="ef-banner">
        <div class="row between wrap"><span class="row">${icon('shirt',19)} ${POS[r.pos]}</span>${btn('ef-jump','Chercher un renfort','user-search','primary')}</div>
        <h2>${title}</h2>
        <span>${r.counts[0]} disponible${r.counts[0]===1?'':'s'} aujourd’hui · ${r.counts[1]} sous contrat en ${season(s.year+1)} · Besoin de ${r.need}</span>
      </div>
      <div class="ef-players"><h3>Professionnels et polyvalents</h3>
        ${group(list,4)||'<p>Aucun professionnel formé à ce poste.</p>'}
        <h3>Centre de formation</h3>
        ${group(academy,2,true)||`<div class="row between wrap"><small>Aucun jeune à ce poste.</small>${navBtn('youth','Détection','target')}</div>`}
      </div>
    </section>`;
  }
  function options(pos){
    const routes={sign:'Hors prêts',open:'Intéressés',free:'Joueurs libres',loan:'Prêts'};
    const orders={rating:'Meilleur niveau',youth:'23 ans et moins',price:'Coût annuel croissant'};
    const amount=(id,label,value)=>field(label,`<input type="number" inputmode="numeric" id="${id}" min="0" placeholder="${value}" value="${esc(filter[id]??'')}">`);
    return `<div class="ef-controls">
      ${field('Poste',sel('ef-pos',POS,pos))}
      ${field('Marché',sel('ef-route',routes,filter['ef-route']))}
      ${field('Priorité',sel('ef-order',orders,filter['ef-order']))}
      ${amount('ef-cost','Frais + prime max. en k€','Selon budget')}
      ${amount('ef-wage','Salaire max. en k€/an',Math.max(0,s.cap-Sim.wages(s)))}
    </div>
    <div class="ef-more row wrap">
      <label class="row"><input type="checkbox" id="ef-jiff" ${filter['ef-jiff']?'checked':''}>JIFF</label>
      <label class="row"><input type="checkbox" id="ef-solvent" ${filter['ef-solvent']?'checked':''}>Sans découvert prévu</label>
      <button class="icon" data-act="ef-reset" aria-label="Réinitialiser la recherche" title="Réinitialiser la recherche">${icon('rotate-ccw')}</button>
    </div>`;
  }
  function suggestion({p,offer,interest,upfront},pos,loan){
    const forecast=Finance.forecast(s,{fee:offer.fee,bonus:offer.bonus,wage:offer.pay});
    const role=loan?'Jusqu’en juin':Business.roles[offer.role]+' · '+offer.years+' an'+(offer.years>1?'s':'');
    const terms=loan?'Prêt · '+offer.share+' % du salaire':!p.club?'Libre':interest==='open'?'Intéressé':'Intérêt à vérifier';
    const forecastLine=forecast?`<button data-act="fin-sim" data-id="${p.id}" data-mode="${loan?'loan':'sign'}"
       title="Voir le détail mois par mois" class="ef-june ${forecast.firstDeficit?'negative':''}">${icon(forecast.firstDeficit?'circle-alert':'wallet',15)}
       Solde en juin · ${cash(forecast.balance)}${forecast.firstDeficit&&forecast.balance>=0?forecast.start<0?' · Déjà à découvert':' · Découvert en '+forecast.firstDeficit.label.toLowerCase():''}${forecast.draw?' · Réserve utilisée '+cash(forecast.draw):''}${icon('chevron-right',16)}</button>`:'';
    return `<article class="ef-target">
      <div class="row between">${tag(terms,interest==='unknown'?'':'mint')}${track(p)}</div>
      <button data-act="player" data-id="${p.id}" class="row">
        ${rating(p.rating)}<span><b>${esc(p.name)}</b>
        <small>${p.age} ans · ${esc(club(p.club)?.short||country(p))}${Finance.jiff(p)?' · JIFF':''}</small></span>
      </button>
      <small>${p.pos!==pos?'Polyvalent · ':''}${role} · Pot. ${potText(p)}</small>
      <div class="row between"><span><small>Frais et prime</small><b>${cash(upfront)}</b></span>
        <span><small>Salaire annuel</small><b>${cash(offer.pay)}</b></span></div>
      ${forecastLine}
      <div class="row">${btn('player','Fiche','user-round','',p.id)}
        ${btn(loan?'mc-borrow':'deal',loan?'Prêt':'Négocier','hand-coins','primary',p.id)}</div>
    </article>`;
  }
  function recommendations(pos){
    const limit=key=>filter[key]?Math.max(0,Number(filter[key])):Infinity;
    const route=filter['ef-route']||'sign';
    const matches=Effectif.targets(s,pos,{route,order:filter['ef-order'],cost:limit('ef-cost'),wage:limit('ef-wage'),jiff:filter['ef-jiff'],solvent:filter['ef-solvent']});
    if(offset>=matches.length)offset=Math.max(0,3*Math.floor((matches.length-1)/3));
    const start=offset;
    const cards=matches.slice(start,start+3).map(item=>suggestion(item,pos,route==='loan')).join('');
    if(!matches.length)return `<div class="ef-none">${icon('search',22)}<div><b>Aucune piste avec ces conditions</b>
      <small>${s.cap<=Sim.wages(s)?'Libérez de la masse salariale avant de recruter.':route==='loan'&&s.week===53?'La période des prêts est terminée.':filter['ef-solvent']&&Finance.forecast(s).firstDeficit?'Un découvert est déjà prévu sans recrue. Consultez les finances du club.':'Modifiez les limites de coût ou essayez un autre marché.'}</small></div>
      ${btn('ef-reset','Effacer les critères','rotate-ccw')}</div>`;
    return `<div class="ef-targets">${cards}</div><div class="row wrap between">
      <small>${start+1}–${Math.min(start+3,matches.length)} sur ${matches.length} piste${matches.length===1?'':'s'} · Une seule signature à la fois</small>
      <div class="row">${start?btn('ef-prev','Précédent','chevron-left'):''}${start+3<matches.length?btn('ef-next','Suivant','chevron-right'):''}</div></div>`;
  }
  function view(){
    const data=Effectif.plan(s,filter['ef-division']);
    const choice=data.rows.find(r=>r.pos===filter['ef-pos'])||data.priority;
    const pos=choice.pos;
    filter['ef-pos']=pos;
    return `<div class="stack ef-plan">
      <div class="ef-grid">${board(data,choice)}<div class="stack">${detail(data,choice)}
        <div class="panel ef-future row wrap between">
        <span>${data.july.count} joueurs engagés pour ${season(s.year+1)} · ${Renforts.label(data.division)}
        <small class="${data.july.room<0?'negative':''}">Marge salariale estimée · ${cash(data.july.room)} hors dérogations</small></span>
        ${btn('rf-future','Préparer juillet','calendar-days')}
      </div>
      </div></div>
      <section class="panel ef-shop" id="ef-shop">
        <div class="row between wrap"><h2>Renforts immédiats</h2>${navBtn('finance','Finances','wallet')}</div>
        <p>${cash(Pricing.room(s))} pour les indemnités · ${cash(s.cap-Sim.wages(s))} de marge salariale annuelle. Les pistes respectent ces deux limites. Cliquez sur le solde de juin pour voir le détail mois par mois.</p>
        ${options(pos)}<div id="ef-results" aria-live="polite">${recommendations(pos)}</div>
      </section>
    </div>`;
  }
  function refresh(){ $('#ef-results').innerHTML=recommendations(filter['ef-pos']) }
  function action(act,id){
    if(!act.startsWith('ef-')||page!=='effectif')return false;
    switch(act){
      case 'ef-post':
        filter['ef-pos']=id;offset=0;render();
        if(matchMedia('(max-width:880px)').matches)$('#ef-detail').scrollIntoView({block:'start'});
        else document.querySelector('.ef-line[aria-pressed=true]').focus({preventScroll:true});
        break;
      case 'ef-jump':$('#ef-shop').scrollIntoView({block:'start'});$('#ef-route').focus({preventScroll:true});break;
      case 'ef-next':case 'ef-prev':
        offset=Math.max(0,offset+(act==='ef-next'?3:-3));refresh();
        if(matchMedia('(max-width:880px)').matches)$('#ef-results').scrollIntoView({block:'start'});
        break;
      case 'ef-reset':filter={'ef-pos':filter['ef-pos'],'ef-division':filter['ef-division']};offset=0;render();break;
    }
    return true;
  }
  function change(el){
    if(page!=='effectif'||!el.id.startsWith('ef-'))return false;
    filter[el.id]=el.type==='checkbox'?el.checked:el.value;
    offset=0;
    if(el.id==='ef-pos'||el.id==='ef-division'){
      const top=$('#ef-shop').getBoundingClientRect().top;
      render();
      if(el.id==='ef-pos')window.scrollBy(0,$('#ef-shop').getBoundingClientRect().top-top);
      $('#'+el.id).focus({preventScroll:true});
    }
    else refresh();
    return true;
  }
  return {view,caption,action,change};
})();
