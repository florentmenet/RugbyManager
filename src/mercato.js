/* Suivi du marché et engagements pris envers les joueurs. Les prix sont en k€. */
const Mercato=(()=>{
  'use strict';
  const mood=p=>tag('Moral '+(p.morale??70)+'/100',(p.morale??70)>=70?'mint':p.morale<50?'pink':'');
  const currentBid=p=>(s.deals||[]).find(d=>d.id===p.id&&d.end>Business.day(s)&&d.from===p.club);
  const canBorrow=p=>!Business.loanTerms(s,p).error;
  function interestLabel(p,interest){
    if(interest==='open')return 'Intéressé par le club';
    if(interest==='unknown')return 'Intérêt à vérifier';
    if(p.loan)return 'Déjà prêté';
    if(p.precontract)return 'Précontrat signé';
    if(p.joker)return 'Joker médical';
    if(Business.managed(s,p.club))return 'Autre manager';
    if(Business.blocked(s,p))return 'Discussions suspendues';
    if(canBorrow(p))return 'Prêt seulement';
    return 'Projet refusé';
  }
  function interestNote(p){
    const interest=Business.marketInterest(s,p);
    if(!interest)return '';
    const tip=interest==='closed'?` title="${esc(Business.unavailable(s,p))}"`:'';
    return `<small class="mc-interest mc-${interest}"${tip}>${interestLabel(p,interest)}</small>`;
  }
  function dealButton(p){
    if(p.joker||p.precontract||Business.marketInterest(s,p)==='closed')return '';
    return btn('deal',p.club===s.id?'Prolonger':'Négocier','hand-coins','primary',p.id);
  }
  const check=(id,label,checked)=>`<label class="row"><input class="renew" type="checkbox" id="${id}" ${checked?'checked':''}>${label}</label>`;
  const person=p=>`<button class="row stretch" data-act="player" data-id="${p.id}">${rating(p.rating)}<span><b>${esc(p.name)}</b><small>${POS[p.pos]} · ${p.age} ans</small></span></button>`;
  function loanInfo(p){
    return `<p>Prêt de ${esc(s.teams[p.loan.from]?.name)} · ${Math.max(0,p.loan.end-Business.day(s))} sem. restantes · ${cash(p.wage)}/an à votre charge.</p>
      ${p.loan.legacy?'<small>Option signée avant la mise à jour. La trésorerie et la masse salariale suffisent pour la lever.</small>':''}
      ${p.loan.option?btn('mc-option','Lever l’option · '+cash(p.loan.option),'hand-coins','',p.id):tag('Sans option d’achat')}`;
  }
  function status(p){
    const c=p.promise;
    return `<div class="row wrap">${mood(p)}${tag(Business.roles[c?.role]||'Rotation')}
      ${p.exit?tag('Départ demandé','pink'):p.worry?tag('Entretien demandé','pink'):''}
      ${c?.rise?tag('+10 % en cas de montée'):''}${c?.clause?tag('Libéré si relégation'):''}</div>`;
  }
  function profile(p){
    if(nat()||s.academy.includes(p)||!s.players[p.id])return '';
    if(p.club===s.id)return Renforts.profile(p)+`<div class="block">${status(p)}
      ${p.loan?loanInfo(p):''}
      ${Relations.button(p)}</div>`;
    const interest=Business.marketInterest(s,p),r=currentBid(p);
    const waiting=s.jobs.some(job=>job.player===p.id);
    let info=Business.unavailable(s,p);
    if(interest==='unknown'){
      info=waiting?'Observation en cours. Rapport attendu dans une semaine.':'Envoyez un recruteur pour vérifier son intérêt en une semaine ou négociez directement.';
    }
    const color={closed:'pink',open:'mint',unknown:''};
    return Renforts.profile(p)+`<div class="block"><div class="row between wrap">${tag(interestLabel(p,interest),color[interest])}
      ${canBorrow(p)?btn('mc-borrow','Demander un prêt','arrow-left-right','',p.id):''}</div>
      ${info?`<p>${esc(info)}</p>`:''}
      ${r?`<p>${esc(s.teams[r.to]?.short)} a proposé ${cash(r.fee)}. Réponse attendue dans ${r.end-Business.day(s)} semaines.</p>`:''}</div>`;
  }
  const metric=(title,x)=>`<div><small>${title}</small><b class="${x<0?'negative':''}">${num(x)} k€</b></div>`;
  function outlook({fee,bonus,wage,weeks}){
    const forecast=Finance.projections(s),base=forecast(),plan=forecast({fee,bonus,wage,weeks});
    if(!plan)return '';
    const first=plan.firstDeficit;
    const alert=first?`<span class="negative">Découvert prévu ${first.week===s.week&&plan.start<0?'dès la signature':'en '+first.label.toLowerCase()} · ${cash(first.balance)}</span>`:'';
    const reserve=plan.draw?'Prélèvement prévu sur la réserve · '+cash(plan.draw):'';
    return metric('Juin sans accord',base.balance)+metric('Juin avec accord',plan.balance)+
      (alert||reserve?`<small class="mc-alert">${[alert,reserve].filter(Boolean).join('<br>')}</small>`:'');
  }
  function afterOffer(p,o){
    const money=s.budget-o.fee-o.bonus,wage=o.pay-(p.club===s.id?p.wage:0),room=s.cap-Sim.wages(s)-wage;
    return metric('Transferts restants',Math.min(Pricing.room(s)-o.fee,money))+metric('Trésorerie',money)+metric('Marge par an',room)+
      metric('Coût sur '+o.years+' an'+(o.years>1?'s':''),o.pay*o.years+o.fee+o.bonus)+outlook({fee:o.fee,bonus:o.bonus,wage});
  }
  function loanImpact(p){
    const {pay,fee}=Business.loanTerms(s,p,+$('#mcShare').value);
    $('#mc-loan').innerHTML=metric('Marge par an',s.cap-Sim.wages(s)-pay)+outlook({fee,wage:pay,weeks:+$('#mcPeriod').value});
  }
  function deal(p,mode='initial'){
    const renew=p.club===s.id,err=Business.unavailable(s,p);
    if(err)return identity(p)+`<div class="block"><b class="negative">Négociation impossible</b><p>${esc(err)}</p>
      <div class="row wrap">${btn('player','Retour','chevron-left','',p.id)}${canBorrow(p)?btn('mc-borrow','Demander un prêt','arrow-left-right','primary',p.id):''}</div></div>`;
    const n=Business.negotiation(s,p),o=Business.proposal(s,p,mode),pref=Business.profile(s,p),seller=Business.seller(s,p);
    const previous=n?`<section class="mc-reply">
      <div class="row wrap between"><b>Contre-proposition · tour ${n.round}</b>${tag((n.end-Business.day(s))+' sem.','mint')}</div>
      <p>${esc(n.issues.join(' '))}</p>
      <small>Votre dernière offre · ${num(n.sent.fee)} k€ de transfert · ${num(n.sent.pay)} k€/an · ${n.sent.years} an${n.sent.years>1?'s':''} · prime de ${num(n.sent.bonus)} k€</small>
      ${!renew&&n.round===2?'<small class="negative">Dernière tentative avant six semaines de blocage.</small>':''}
    </section>`:'';
    const preset=(key,label)=>btn('mc-'+key,label,'',mode===key?'primary':'',p.id);
    return identity(p)+`<div class="mc-neg" data-player="${p.id}">
      ${previous}
      ${renew?'':'<small>Valeur sportive · '+cash(Sim.value(p))+' &nbsp; / &nbsp; Indemnité estimée · '+cash(Sim.cost(p))+'</small>'}
      <div class="row wrap between"><b>${pref.label} · ${pref.years} an${pref.years>1?'s':''} souhaité${pref.years>1?'s':''}</b>${tag(seller.label)}</div>
      <p>${pref.description}${seller.competition?' '+esc(s.teams[seller.competition.to].short)+' propose déjà '+num(seller.competition.fee)+' k€.':''}</p>
      <div class="row wrap mc-presets">${preset('initial',n?'Contre-offre':'Demandes')+preset('cash','Sans prime')+preset('cap','Salaire réduit')}</div>
      <div class="gridtwo">
      ${renew||!p.club?'':field('Indemnité en k€',moneyInput('fee',o.fee))}
      ${field('Salaire annuel en k€',moneyInput('pay',o.pay,1))}
      ${field('Durée, saison en cours incluse',sel('term',years(p),o.years))}
      ${field('Prime de signature en k€',moneyInput('mcBonus',o.bonus))}
      ${field('Rôle promis',sel('mcRole',Business.roles,o.role))}</div>
      ${Business.lower(team())||o.rise||o.clause?`<div>${check('mcClause','Départ libre en cas de relégation',o.clause)}
      ${check('mcRise','Hausse de 10 % du salaire en cas de montée',o.rise)}</div>`:''}
      <div class="mc-impact" aria-live="polite">${afterOffer(p,o)}</div>
      <small>Estimation hors clauses. La prime est payée immédiatement.${renew?'':' Trois offres distinctes refusées suspendent les discussions pendant six semaines.'}</small>
      </div><div class="modalfoot row wrap between">${btn('player','Retour','chevron-left','',p.id)}${btn('submitdeal','Envoyer l’offre','check','primary',p.id)}</div>`;
  }
  const terms=()=>({role:$('#mcRole').value,bonus:+$('#mcBonus').value,clause:!!$('#mcClause')?.checked,rise:!!$('#mcRise')?.checked});
  const readOffer=()=>({fee:+($('#fee')?.value||0),pay:+$('#pay').value,years:+$('#term').value,...terms()});
  if(typeof document!=='undefined')document.addEventListener('input',e=>{
    if(['mcShare','mcPeriod'].includes(e.target.id))return loanImpact(s.players[$('#mc-loan').dataset.player]);
    const form=e.target.closest('.mc-neg');if(!form)return;
    const p=s.players[form.dataset.player];if(!p)return;
    form.querySelector('.mc-impact').innerHTML=afterOffer(p,readOffer());
    form.querySelectorAll('.mc-presets button').forEach(button=>button.classList.remove('primary'));
  });
  function submit(p){
    const o=readOffer(),n=Business.negotiation(s,p);
    const err=Business.bid(s,p,o.fee,o.pay,o.years,o);
    if(!err){finish('Contrat signé.');return}
    const next=Business.negotiation(s,p);
    if(next!==n){
      save();render();openModal(next?'Réponse à votre offre':'Fin des discussions',deal(p));
    }else toast(err);
  }
  function borrow(p){
    const optPrice=Math.ceil(Sim.cost(p)*1.12),weeks=53-s.week,loan=Business.loanTerms(s,p);
    const periods=Object.fromEntries([...new Set([13,26,weeks])].filter(n=>n<=weeks).map(n=>[n,n===weeks?'Fin de saison · '+n+' sem.':n+' semaines']));
    const split=Object.fromEntries([40,50,60,70,80,90,100].map(n=>[n,n+' % · '+cash(Math.ceil(n*p.wage/100))+'/an']));
    openModal('Négocier un prêt',identity(p)+`<div class="block">
      <p>Le club réclame une indemnité de prêt de ${cash(loan.fee)}. Marge salariale de ${cash(s.cap-Sim.wages(s))} par an.</p>
      <div class="gridtwo">${field('Durée',sel('mcPeriod',periods,weeks))}${field('Salaire à votre charge',sel('mcShare',split,loan.share))}</div>
      <div class="mc-impact" id="mc-loan" data-player="${p.id}" aria-live="polite"></div>
      <div class="block">${check('mcOption','Option d’achat de '+cash(optPrice),false)}</div>
      <p>L’option doit être exercée sur la fiche du joueur avant la fin du prêt. Il doit accepter le projet et retrouver son salaire complet.</p>
      <div class="modalfoot row wrap">${btn('player','Retour','chevron-left','',p.id)}${btn('mc-contract','Conclure le prêt','check','primary',p.id)}</div></div>`);
    loanImpact(p);
  }
  function counter(p,d){
    const t=s.teams[d.to];
    confirmBox('Négocier avec '+t.short,identity(p)+`<p>${esc(t.short)} propose ${num(d.fee)} k€. Vous pouvez faire une seule contre-proposition. Le club pourra accepter, proposer son dernier prix ou se retirer si vous réclamez plus de 35 % supplémentaires.</p>
    ${field('Indemnité demandée en k€',moneyInput('mcAsk',Math.ceil(d.fee*1.1),d.fee+1))}
    <p>La vente nécessitera ensuite votre accord.</p>`,'mc-suggest',p.id,'Transmettre');
  }
  function offers(d){
    const p=s.players[d.id],t=s.teams[d.to],ours=d.type==='bid';
    const label=d.request?(d.request===d.fee?'Votre prix accepté':d.fee===d.initial?'Offre maintenue':'Dernier prix'):ours?'Offre reçue':'Concurrence';
    const actions=ours
      ?btn('mc-refuse','Refuser','x','',p.id)+(d.request?'':btn('mc-counter','Négocier','hand-coins','',p.id))+btn('mc-accept','Accepter','check','primary',p.id)
      :Business.unavailable(s,p)?interestNote(p):btn('deal','Surenchérir','hand-coins','',p.id);
    return `<div class="ph border row wrap mc-offer" data-offer="${esc(p.id)}">${person(p)}<div class="row">${badge(t,30)}<span><b>${esc(t.short)} · ${num(d.fee)} k€</b><small>${label} · ${d.end-Business.day(s)} sem.</small>
      ${d.request?`<small>Offre initiale ${num(d.initial)} k€ · Demande ${num(d.request)} k€</small>`:''}</span></div>
      <div class="row wrap">${actions}</div></div>`;
  }
  function pending(){
    const open=Sim.all(s).filter(p=>Business.negotiation(s,p)&&!Business.unavailable(s,p));
    if(!open.length)return '';
    return `<section class="panel">${headline('Négociations en cours',tag(open.length))}
      ${open.map(p=>{
        const n=Business.negotiation(s,p);
        return `<div class="ph border row wrap mc-offer">${person(p)}<span>${num(n.counter.pay)} k€/an · ${n.counter.years} an${n.counter.years>1?'s':''}
          <small>Réponse attendue sous ${n.end-Business.day(s)} sem.</small></span>${btn('deal','Reprendre','hand-coins','',p.id)}</div>`;
      }).join('')}</section>`;
  }
  function view(){
    const roster=Sim.squad(s).sort((a,b)=>(a.morale??70)-(b.morale??70)),deals=(s.deals||[]).filter(d=>s.players[d.id]&&currentBid(s.players[d.id])===d);
    return `<div class="stack">${budgetInfo()}${Renforts.banner()}${pending()}
      <section class="panel">${headline('Offres et concurrence',navBtn('market','Transferts','arrow-left-right'))}
      ${deals.map(offers).join('')||empty('Aucune offre en cours. Les clubs peuvent aussi se positionner sur vos favoris.')}</section>
      <section class="panel">${headline('Vie du groupe',tag(roster.filter(p=>p.worry||p.exit).length+' entretien(s)'))}
      ${roster.map(p=>`<div class="ph border row between wrap">${person(p)}${status(p)}
        ${Relations.button(p)}${p.loan?btn('player','Prêt · '+Math.max(0,p.loan.end-Business.day(s))+' sem.','arrow-left-right','',p.id):''}</div>`).join('')}</section>
      <section class="panel">${headline('Derniers mouvements')}
      ${s.moves.slice(0,20).map(m=>`<div class="ph border row between wrap"><span>${esc(m.name)}<small>${m.year}</small></span><span class="row">${esc(s.teams[m.from]?.short||'Libre')} ${icon('arrow-right',16)} ${esc(s.teams[m.to]?.short)}</span><b>${cash(m.amount)}</b></div>`).join('')||empty('Aucun mouvement enregistré.')}</section></div>`;
  }
  function action(act,d){
    if(act.startsWith('rf-'))return Renforts.action(act,d);
    if(!act.startsWith('mc-')&&act!=='submitdeal')return false;
    const p=s.players[d.id];
    if(!p||nat())return true;
    if(act==='submitdeal')submit(p);
    else if(['mc-initial','mc-cash','mc-cap'].includes(act))openModal(p.club===s.id?'Prolongation':'Offre de contrat',deal(p,act.slice(3)));
    else if(act==='mc-borrow'&&canBorrow(p))borrow(p);
    else if(act==='mc-contract'&&canBorrow(p))operation(Business.loan(s,p,+$('#mcShare').value,+$('#mcPeriod').value,$('#mcOption').checked),'Le joueur rejoint votre groupe en prêt.');
    else if(act==='mc-option'&&p.club===s.id&&p.loan?.option)confirmBox('Lever l’option',identity(p)+'<p>Indemnité de '+cash(p.loan.option)+' et salaire annuel de '+cash(p.loan.wage)+' pendant trois ans.</p>','mc-buy',p.id,'Signer');
    else if(act==='mc-buy'&&p.club===s.id&&p.loan?.option)operation(Business.redeem(s,p),'Contrat de trois saisons signé.');
    else if(['mc-refuse','mc-accept','mc-send','mc-counter','mc-suggest'].includes(act)){
      const bid=currentBid(p);
      if(!bid||bid.type!=='bid'||p.club!==s.id)return true;
      if(act==='mc-counter')counter(p,bid);
      else if(act==='mc-suggest'){
        const err=Business.counterSale(s,p,bid,+$('#mcAsk').value);
        const result=!s.deals.includes(bid)?'Le club a retiré son offre.':bid.request===bid.fee?'Votre prix est accepté. Validez la vente.':'Le club propose un dernier prix de '+num(bid.fee)+' k€.';
        operation(err,result);
      }else if(act==='mc-accept')confirmBox('Accepter le transfert',identity(p)+'<p>Transfert immédiat vers '+esc(s.teams[bid.to].name)+' pour '+cash(bid.fee)+'.</p>','mc-send',p.id,'Vendre');
      else{
        const err=act==='mc-send'?Business.send(s,p,s.teams[bid.to],bid.fee,true):'';
        if(!err)s.deals=s.deals.filter(x=>x!==bid);
        operation(err,act==='mc-send'?'Transfert conclu.':'Offre refusée.');
      }
    }
    return true;
  }
  return {view,profile,deal,terms,action,interestNote,dealButton};
})();
