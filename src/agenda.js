/* Feuille de route du mois. Les dates correspondent aux samedis jouables. */
const Agenda=(()=>{
  function date(week,year){
    const first=new Date(year,6,1);
    first.setDate(1+(6-first.getDay()+7)%7+(Math.min(52,week)-1)*7);
    return first;
  }
  function monthEnd(world){
    let week=world.week;
    const month=date(week,world.year).getMonth();
    while(week<52&&date(week+1,world.year).getMonth()===month)week++;
    return week;
  }
  function clubDesk(world){
    return world.teams[world.id].national&&world.alt?world.alt:world;
  }
  function expectedReports(world,end){
    if(world.week>52)return [];
    const club=clubDesk(world);
    const jobs=world.jobs.concat(club===world?[]:club.jobs.filter(j=>j.youth));
    // Un rapport est daté du samedi traité, avant le retour au bureau.
    return jobs.filter(j=>world.week+j.remaining-1<=end).map(j=>{
      const scout=(j.youth?club:world).scouts.find(a=>a.id===j.staff);
      return {type:j.youth?'youth':'reports',title:j.youth?'Rapport de détection':'Rapport de supervision',
        detail:scout?.name||'Recruteur',due:world.week+j.remaining-1};
    }).sort((a,b)=>a.due-b.due);
  }

  // Les offres cessent d'être acceptables dès end. Un candidat est encore
  // disponible le jour de clôture, jusqu'à la simulation de cette semaine.
  function actionable(world,offer){
    const p=world.players[offer.id];
    if(!p||p.joker||p.precontract||!world.teams[offer.to]||p.club!==offer.from||offer.end<=Business.day(world))return false;
    if(offer.type==='bid')return p.club===Office.host(world);
    const club=clubDesk(world);
    return !Business.unavailable(club===world?world:{...world,id:club.id},p);
  }
  function decisions(world){
    const host=Office.host(world);
    if(world.teams[host].national)return [];
    const desk=host===world.id?world:{...world,id:host};
    const july=world.year*52;
    const actions=[];
    for(const d of world.deals){
      const p=world.players[d.id],other=world.teams[d.to];
      if(!actionable(world,d))continue;
      actions.push({
        type:'offer',id:p.id,due:d.end-july,
        title:d.type==='bid'?'Offre pour '+p.name:'Concurrence pour '+p.name,
        detail:other.short,fee:d.fee
      });
    }
    for(const p of Sim.all(world)){
      if(p.club===host&&p.joker)actions.push({
        type:'joker',id:p.id,due:Math.min(52,p.joker.end?p.joker.end-july:52),
        title:'Joker médical · '+p.name,detail:'Prolonger ou libérer',salary:p.wage
      });
      const n=p.neg&&Business.negotiation(desk,p);
      if(!n||Business.unavailable(desk,p))continue;
      actions.push({
        type:'negotiation',id:p.id,due:Math.min(53,n.end-july),
        title:'Répondre à '+p.name,detail:'Contre-proposition',salary:n.counter.pay
      });
    }
    for(const q of world.prospects){
      actions.push({
        type:'prospect',id:q.p.id,due:q.until-july+1,
        title:q.p.name,detail:'Candidature · '+POS[q.p.pos]+' · '+q.p.age+' ans'
      });
    }
    if(world.week>=48){
      const contracts=Sim.pool(world,world.teams[host]).filter(p=>!p.loan&&!p.joker&&!p.precontract&&p.contract===1&&p.retire>p.age+1);
      const older=world.academy.filter(p=>p.age>=21);
      if(contracts.length)actions.push({type:'contracts',due:53,title:'Contrats à renouveler',detail:contracts.length+' avant le changement de saison'});
      if(older.length)actions.push({type:'academy',due:53,title:'Dernière année au centre',detail:older.map(p=>p.name).join(', ')});
    }
    return actions.sort((a,b)=>a.due-b.due);
  }

  function lastMatch(f){
    if(!f)return '';
    const outcome=!f.winner?'':f.winner===s.id?'positive':'negative';
    return `<button class="ag-shortcut" data-act="game" data-id="${f.week}">
      <span class="stretch"><small>Dernier match · ${when(f.week)}</small>
        <span class="ag-score">${esc(club(f.home).abbr)} <b class="${outcome}">${f.score.join(' – ')}</b> ${esc(club(f.away).abbr)}</span>
      </span>${icon('chevron-right',16)}</button>`;
  }
  function summary(games){
    const list=decisions(s),last=games.filter(f=>f.score).at(-1);
    const end=monthEnd(s),reports=expectedReports(s,end);
    const first=reports.length&&(!list.length||list[0].due>end)?reports[0]:list[0];
    const urgent=first&&first.due<=s.week+1;
    const matches=games.filter(f=>!f.score&&f.week<=end).length;
    const detail=first?first.title+' · '+deadline(first):
      matches?matches+' match'+(matches>1?'s':'')+' à préparer':'Aucune échéance ce mois-ci';
    return `<section class="panel ag-summary">
      ${lastMatch(last)}
      <button class="ag-shortcut" data-act="agenda">
        <span class="stretch"><small>Feuille de route · ${monthName()}</small><b class="${urgent?'ag-urgent':''}">${esc(detail)}</b></span>
        ${list.length?tag(list.length,urgent?'pink':''):''}${icon('chevron-right',16)}
      </button></section>`;
  }
  function monthName(){
    return date(s.week,s.year).toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  }
  function deadline({due:week,type}){
    // Un dossier de jeune peut rester ouvert jusqu'au premier samedi de
    // juillet. Les contrats, eux, doivent être traités avant la bascule.
    if(week===53&&type!=='prospect')return 'Avant juillet';
    if(week<=s.week&&week<=52)return 'Aujourd’hui';
    const offset=Math.floor((week-1)/52);
    return when(week-52*offset,'short',s.year+offset);
  }
  function row(item){
    let detail=item.detail;
    if(item.fee!=null)detail+=' · '+cash(item.fee);
    if(item.salary!=null)detail+=' · '+cash(item.salary)+'/an';
    return `<button class="ag-row" data-act="agenda-item" data-kind="${item.type}" data-id="${esc(item.id||'')}">
      <span class="stretch"><b>${esc(item.title)}</b><small>${esc(detail)}</small></span>
      <span class="${item.due<=s.week+1?'ag-urgent':''}">${deadline(item)}</span>
      ${icon('chevron-right',16)}</button>`;
  }
  function monthly(newOffers=[],reportArrived=false){
    const end=monthEnd(s);
    const list=decisions(s);
    const incoming=list.filter(item=>item.type==='offer'&&newOffers.some(d=>d.id===item.id));
    const remaining=list.filter(item=>!incoming.includes(item));
    const due=remaining.filter(item=>item.due<=Math.min(end,52)||item.due===53&&item.type!=='prospect'&&end>=52);
    const later=remaining.filter(item=>!due.includes(item));
    const games=Sim.fixtures(s).filter(f=>!f.score&&f.week<=end);
    const reports=expectedReports(s,end);
    openModal('Feuille de route · '+monthName(),`<div class="ag-list">
      ${incoming.length?'<h3>Mercato · nouvelles offres</h3>'+incoming.map(row).join(''):''}
      ${reportArrived?navBtn('youth','Consulter le nouveau rapport','target'):''}
      ${due.length?'<h3>Décisions du mois</h3>'+due.map(row).join(''):incoming.length?'':'<p>Aucune réponse attendue ce mois-ci.</p>'}
      ${later.length?`<details${!due.length&&later.length<=3?' open':''}><summary>Autres dossiers ouverts (${later.length})</summary>${later.map(row).join('')}</details>`:''}
      ${reports.length?'<h3>Rapports attendus</h3>'+reports.map(row).join(''):''}
      <h3>Matchs à préparer</h3>
      ${games.map(f=>row({type:'match',id:f.week,title:vs(f).name,due:f.week,
        detail:comp(f)+' · '+(f.home===s.id?'Domicile':'Extérieur')})).join('')||'<p>Aucun autre match programmé ce mois-ci.</p>'}
      </div>`);
  }

  function openItem({kind,id}){
    if(kind==='joker'){
      go('deals');
      return handle('rf-joker',{id});
    }
    if(kind==='match')return showGame(id);
    if(kind==='reports')return go('reports');
    if(kind==='youth'||kind==='academy')return go(kind);
    if(kind==='contracts'){
      if(nat()&&s.alt)Office.swap(s);
      return handle('expiry',{});
    }
    if(kind==='negotiation'){
      go('deals');
      return handle('deal',{id});
    }
    const youth=kind==='prospect';
    go(youth?'youth':'deals');
    const attribute=youth?'prospect':'offer';
    const target=document.querySelector('[data-'+attribute+'="'+CSS.escape(id)+'"]');
    if(!target)return;
    target.scrollIntoView({block:'center'});
    target.classList.add('ag-focused');
    target.querySelector('button')?.focus({preventScroll:true});
  }
  // Semaine de retour au bureau en cas de délégation, ou lendemain du match
  // si Continuer mène au direct. Un rapport jeunesse interrompt le trajet.
  function returnWeek(world,until){
    if(until)return Math.min(53,until);
    const match=Sim.next(world);
    const second=world.alt&&Sim.fixtures(world,world.alt.id).find(f=>!f.score);
    const reports=clubDesk(world).jobs.filter(j=>j.youth).map(j=>world.week+j.remaining);
    return Math.min(53,(match?.week??52)+1,(second?.week??52)+1,...reports);
  }
  function expiring(world,until){
    const back=returnWeek(world,until);
    return decisions(world).filter(item=>item.due<back);
  }
  function warning(list){
    if(!list.length)return '';
    return `<div class="ag-list"><h3>Échéances pendant la simulation</h3>
      <p>Choisissez un dossier pour le traiter. En poursuivant, vous risquez de perdre ces possibilités.</p>
      ${list.map(row).join('')}</div>`;
  }
  function guard(until){
    const list=expiring(s,until);
    if(!list.length)return false;
    confirmBox('Avant de continuer',warning(list),'agenda-proceed',until,'Continuer quand même');
    return true;
  }
  return {date,monthEnd,expectedReports,actionable,decisions,summary,monthly,openItem,guard,warning,expiring};
})();
