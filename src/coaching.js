/* Staff technique. Les contrats sont attachés au club. Les effets ne sont
   appliqués qu'aux copies préparées pour le match et jamais aux fiches. */
const Coaching=(()=>{
  'use strict';
  const roles={
    assistant:{title:'Entraîneur adjoint',group:'Tout le groupe',drills:{
      discipline:['Discipline','discipline'],defense:['Plaquage','tackle'],endurance:['Endurance','stamina']}},
    forwards:{title:'Entraîneur des avants',group:'Avants',drills:{
      scrum:['Mêlée','scrum'],lineout:['Touche','jump'],ruck:['Grattage','ruck']}},
    backs:{title:'Entraîneur des arrières',group:'Trois-quarts et charnière',drills:{
      skill:['Passe','pass'],read:['Vision du jeu','vision'],speed:['Accélération','burst']}},
    kicking:{title:'Spécialiste du jeu au pied',group:'Buteurs et ouvreurs',drills:{
      posts:['Précision du buteur','kick'],territory:['Occupation','kick'],pressure:['Sang-froid du buteur','nerve']}}
  };
  const keys=Object.keys(roles);
  const pack=['PR','HK','LK','BR'],fieldKickers=['SH','FH','FB'];
  const clubStaff=(world,id=world.id)=>world.technical?.[id]?.staff||{};
  const active=(world,c)=>!!c&&c.until>world.year;
  const payroll=(world,id=world.id)=>Object.values(clubStaff(world,id)).reduce((sum,c)=>sum+(active(world,c)?c.wage:0),0);
  const has=(role,focus)=>Object.hasOwn(roles,role)&&Object.hasOwn(roles[role].drills,focus);
  const drill=(role,focus)=>roles[role].drills[focus][0];
  const format=value=>value.toLocaleString('fr-FR',{maximumFractionDigits:2});
  const fits=(role,focus,pos,kicker)=>role==='assistant'||(role==='forwards'?pack.includes(pos):
    role==='backs'?!pack.includes(pos):focus==='territory'?fieldKickers.includes(pos):kicker);
  const amount=(c,focus=c.focus)=>Math.min(2.5,c.quality*.4+(focus===c.best ? .5 : 0));
  const bonus=c=>amount(c)*Math.min(4,c.weeks)/4;
  const weeksLeft=(world,c)=>Math.max(0,52*(c.until-world.year)-world.week+1);
  const buyout=(world,c)=>Math.round(c.wage*Math.min(13,weeksLeft(world,c))/52);
  // Même liste tout au long de la saison. Ouvrir le menu ne consomme aucun tirage du moteur.
  function randomFor(text){
    let n=29;
    for(const c of text)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
    return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  }
  function candidates(world,role){
    if(!Object.hasOwn(roles,role)||Sim.team(world).national)return [];
    const team=Sim.team(world),random=randomFor(team.id+'-'+world.year+'-'+role);
    const pick=list=>list[Math.floor(list.length*random())];
    const weights=[1,.72,.44,.28];
    const weight=weights[Business.lower(team)]*(role==='assistant'?1.25:role==='kicking'?.8:1);
    const options=Object.keys(roles[role].drills),list=[];
    const taken=new Set(Object.values(clubStaff(world)).map(c=>c.id));
    const add=(a,best,former)=>{
      if(taken.has(a.id))return;
      const wage=Math.round((22+4.5*a.quality**2)*weight*(former?.85:1));
      list.push({...a,best,former,wage,fee:Math.ceil(wage*(former?.1:.2))});
    };
    const start=Math.floor(random()*options.length);
    [2,3+Math.floor(random()*2),5].forEach((quality,i)=>{
      const nat=i===0?team.nat:pick(['FRA','ENG','RSA','NZL','ARG','SCO','WAL','IRL','ITA','AUS','JPN']);
      const id='tech-'+team.id+'-'+role+'-'+world.year+'-'+i;
      add({id,nat,quality,name:localName(nat,random)},options[(start+i)%options.length],false);
    });
    for(const a of world.alumni||[]){
      if(a.pos&&!fits(role,'territory',a.pos,false))continue;
      const best={PR:'scrum',LK:'lineout',HK:'lineout',BR:'ruck',SH:'skill',FH:'read',CE:'skill',WG:'speed',FB:'read'}[a.pos];
      const index=(Number(a.id.slice(1))||0)%options.length;
      add(a,has(role,best)?best:options[index],true);
    }
    return list;
  }
  function charge(world,price,label){
    if(price<=0)return;
    const accounts=world.finance?.now;
    if(accounts)accounts[label]=(accounts[label]||0)-price;
    Sim.cash(world,-price,label);
  }
  function hire(world,role,id,focus,years){
    if(!has(role,focus)||![1,2].includes(years)||world.week===53&&years===1)return 'Vérifiez la durée et l’atelier choisis.';
    const a=candidates(world,role).find(v=>v.id===id);
    if(!a)return 'Ce candidat n’est plus disponible.';
    const current=clubStaff(world)[role],cost=active(world,current)?buyout(world,current):0;
    if(cost+a.fee>world.budget)return 'Budget insuffisant pour la signature et les éventuelles indemnités.';
    const technical=world.technical??={};
    const team=technical[world.id]??={staff:{},accrued:0};
    charge(world,cost,'Indemnités du staff');
    charge(world,a.fee,'Recrutement du staff');
    team.staff[role]={...a,focus,weeks:0,until:world.year+years};
    if(a.former){
      world.alumni=world.alumni.filter(v=>v.id!==id);
      world.staffPool=world.staffPool.filter(v=>v.id!==id);
    }
    return '';
  }
  function coach(world,role,change,id){
    const c=clubStaff(world)[role];
    if(!Object.hasOwn(roles,role)||!active(world,c)||c.id!==id)return 'Ce poste a changé.';
    if(change==='renew'){
      if(c.until!==world.year+1)return 'Prolongation possible lors de la dernière saison.';
      const fee=Math.ceil(c.wage*.1);
      if(fee>world.budget)return 'Budget insuffisant pour la prime de prolongation.';
      charge(world,fee,'Prolongations du staff');
      c.until++;
    }else if(change==='release'){
      const fee=buyout(world,c);
      if(fee>0&&fee>world.budget)return 'Budget insuffisant pour cette rupture de contrat.';
      charge(world,fee,'Indemnités du staff');
      delete clubStaff(world)[role];
    }else if(has(role,change)){
      if(change!==c.focus){c.focus=change;c.weeks=0}
    }else return 'Atelier inconnu.';
    return '';
  }
  function side(world,t){
    if(!world.technical?.[t.id]||world.teams[t.id]?.national)return t;
    const staff=clubStaff(world,t.id);
    for(const role of keys){
      const c=staff[role];
      if(!active(world,c)||!c.weeks||!has(role,c.focus))continue;
      const key=roles[role].drills[c.focus][1];
      for(const player of t.lineup){
        if(!player.skills||!fits(role,c.focus,player.pos,player.id===t.kicker))continue;
        player.skills={...player.skills,[key]:Math.min(99,player.skills[key]+bonus(c))};
      }
    }
    return t;
  }
  function week(world){
    const team=world.technical?.[world.id];
    if(!team||Sim.team(world).national)return;
    const expiring=[];
    for(const c of Object.values(team.staff)){
      if(!active(world,c))continue;
      c.weeks=Math.min(4,c.weeks+1);
      if(c.until===world.year+1)expiring.push(c.name);
    }
    // Cumul en 52es de k€. Une arrivée en milieu de mois ou un renvoi
    // avant paiement ne change pas la somme due pour les semaines travaillées.
    team.accrued+=payroll(world);
    if([4,8,0].includes(world.week%13)){
      const salary=Math.round(team.accrued/52);
      charge(world,salary,'Salaires du staff technique');
      team.accrued-=salary*52;
    }
    if(world.week===40&&expiring.length){
      Sim.notify(world,'Staff technique','Contrats à examiner avant juillet',expiring.join(', ')+'. Dans Staff, ouvrez le poste à prolonger avant l’intersaison.','staff');
    }
  }
  function year(world){
    for(const [id,team] of Object.entries(world.technical||{})){
      const departed=[];
      for(const [role,c] of Object.entries(team.staff)){
        if(active(world,c))continue;
        departed.push(c.name);delete team.staff[role];
      }
      team.accrued=0;
      Duo.each(world,()=>{
        if(id===world.id&&departed.length)Sim.notify(world,'Staff technique','Postes à pourvoir','Fin de contrat pour '+departed.join(', ')+'. Vous pouvez engager un spécialiste ou proposer un poste à un ancien joueur.','staff');
      });
    }
  }

  function view(){
    if(nat())return '';
    const staff=clubStaff(s);
    const count=keys.filter(k=>active(s,staff[k])).length;
    return `<section class="panel ct-panel">
      ${headline('Staff technique',tag(count+' / 4 · '+cash(payroll(s))+'/an'),'users')}
      <p class="padtext">Chaque spécialiste anime un atelier. Le bonus en match progresse pendant quatre semaines, sans dépasser 99 par aptitude. Changer d’atelier relance le cycle.</p>
      <div class="ct-grid">${keys.map(role=>{
        const c=staff[role],r=roles[role];
        if(!active(s,c))return `<article class="ct-post"><h3>${r.title}</h3>
         <small>${Object.values(r.drills).map(v=>v[0]).join(' · ')}</small>
         ${btn('ct-pool','Recruter','user-round-plus','',role)}</article>`;
        const leaving=c.until===s.year+1;
        return `<article class="ct-post ct-active"><h3>${r.title}</h3>
          <div class="row"><span class="avatar">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b><small>${stars(c.quality)} · ${cash(c.wage)}/an</small></div></div>
          <div><div class="row wrap between"><span>${drill(role,c.focus)}</span><b class="positive">+${format(bonus(c))}</b></div>${bar(c.weeks*25)}</div>
          <div class="row between wrap"><small class="${leaving?'negative':''}">Fin juin ${c.until}</small>${btn('ct-manage','Gérer','','',role)}</div></article>`;
      }).join('')}</div>
    </section>`;
  }
  function baseline(role,focus){
    const members=s.line.slice(0,15).map(id=>s.players[id]).filter(p=>p&&fits(role,focus,p.pos,p.id===s.kicker));
    if(!members.length)return '—';
    const skill=roles[role].drills[focus][1];
    return format(Math.round(10*members.reduce((sum,p)=>sum+Sport.skills(p)[skill],0)/members.length)/10);
  }
  function workshops(role,c){
    const list=Object.keys(roles[role].drills);
    return `<div class="block ct-work"><h3>Atelier hebdomadaire</h3>
      <p>Les notes indiquent le niveau moyen des titulaires concernés avant l’atelier. L’étoile signale la spécialité de l’entraîneur.</p>
      ${list.map(k=>`<label class="row">
        <input type="radio" name="ctDrill" value="${k}" ${k===(c.focus||c.best)?'checked':''}>
        <span class="stretch"><b>${drill(role,k)} ${k===c.best?'<span class="stars">★</span>':''}</b>
         <small>${role==='kicking'?(k==='territory'?'N° 9, 10 et 15':esc(s.players[s.kicker]?.name||'Buteur')):roles[role].group} · ${baseline(role,k)} / 99</small></span>
        ${tag('+'+format(amount(c,k))+' à 4 sem.','mint')}
       </label>`).join('')}
     </div>`;
  }
  function pool(role){
    const r=roles[role],people=candidates(s,role);
    function row(c){
      return `<div class="ct-person row wrap">
         <div class="stretch">${staffName(c)}<small>${c.former&&c.pos?esc(POS[c.pos])+' · ':''}${drill(role,c.best)}</small></div>
         <span><b>${cash(c.wage)}/an</b><small>Prime ${cash(c.fee)}</small></span>
         ${btn('ct-offer','Choisir','chevron-right','',role+'.'+esc(c.id))}
       </div>`;
    }
    const former=people.filter(c=>c.former);
    openModal(r.title,`<div class="ct-market">
      <p>Les spécialistes disponibles changent chaque saison. Les primes sont versées à la signature. Les salaires sont prélevés chaque mois, hors plafond des joueurs.</p>
      ${people.filter(c=>!c.former).map(row).join('')}
      ${former.length?`<details><summary>Joueurs reconvertis · ${former.length}</summary>${former.map(row).join('')}</details>`:'<small>Certains retraités pourront aussi vous rejoindre à l’intersaison.</small>'}
      <div class="modalfoot row wrap">${btn('ct-manage','Retour','chevron-left','',role)}</div>
    </div>`);
  }
  function offer(role,id){
    const c=candidates(s,role).find(a=>a.id===id);
    if(!c)return pool(role);
    const previous=clubStaff(s)[role],cost=active(s,previous)?buyout(s,previous):0;
    const terms={[s.year+2]:'Juin '+(s.year+2)};
    if(s.week<53)terms[s.year+1]='Juin '+(s.year+1);
    openModal('Engager · '+roles[role].title,`${staffName(c)}
      <p>${cash(c.wage)} par an · Prime de ${cash(c.fee)}.</p>
      ${active(s,previous)?`<p>${esc(previous.name)} sera remplacé. L’indemnité s’élève à ${cash(cost)}.</p>`:''}
      ${field('Fin de contrat',sel('ctTerm',terms,s.year+2))}
      ${workshops(role,c)}
      <div class="modalfoot row wrap between">${btn('ct-pool','Retour','chevron-left','',role)}
       ${btn('ct-hire','Signer · '+cash(c.fee+cost),'check','primary',role+'.'+esc(c.id))}</div>`);
  }
  function manage(role){
    const c=clubStaff(s)[role];
    if(!active(s,c))return closeModal();
    openModal(roles[role].title,`${staffName(c)}
      <p>${cash(c.wage)}/an · Sous contrat jusqu’en juin ${c.until}.</p>
      <div class="row wrap">
        ${c.until===s.year+1?btn('ct-renew','Prolonger un an · '+cash(Math.ceil(c.wage*.1)),'refresh-cw','',role):''}
        ${btn('ct-pool','Remplacer','arrow-left-right','',role)}
        ${btn('ct-leave','Résilier','x','plain',role)}
      </div>
      ${workshops(role,c)}
      <p>Le bonus actuel de +${format(bonus(c))} en ${drill(role,c.focus).toLowerCase()} repart de zéro si vous changez d’atelier.</p>
      <div class="modalfoot row wrap">${btn('close','Fermer')}${btn('ct-save','Valider l’atelier','check','primary',role)}</div>`);
  }
  function action(act,d){
    if(!act.startsWith('ct-'))return false;
    const [role,id]=String(d.id).split('.');
    if(nat()||!Object.hasOwn(roles,role))return true;
    const c=clubStaff(s)[role];
    const current=()=>$('input[name=ctDrill]:checked')?.value;
    switch(act){
      case 'ct-pool':pool(role);break;
      case 'ct-offer':offer(role,id);break;
      case 'ct-hire':operation(hire(s,role,id,current(),Number($('#ctTerm').value)-s.year),'Contrat signé. Le premier atelier aura lieu cette semaine.');break;
      case 'ct-manage':manage(role);break;
      case 'ct-save':operation(coach(s,role,current(),c?.id),'Atelier enregistré.');break;
      case 'ct-renew':confirmBox('Prolonger le contrat',`<p>${esc(c.name)} restera jusqu’en juin ${c.until+1} au même salaire. La prime de ${cash(Math.ceil(c.wage*.1))} sera versée immédiatement.</p>`,'ct-confirm-renew',role+'.'+esc(c.id),'Prolonger');break;
      case 'ct-confirm-renew':operation(coach(s,role,'renew',id),'Contrat prolongé d’un an.');break;
      case 'ct-leave':confirmBox('Résilier le contrat',`<p>${esc(c.name)} quittera le staff immédiatement. L’atelier et son bonus prendront fin. L’indemnité de rupture de ${cash(buyout(s,c))} couvre au plus treize semaines de salaire.</p>`,'ct-confirm-release',role+'.'+esc(c.id),'Résilier');break;
      case 'ct-confirm-release':operation(coach(s,role,'release',id),'Contrat résilié.');break;
    }
    return true;
  }
  return {view,action,week,year,side,payroll,candidates,hire,coach};
})();
