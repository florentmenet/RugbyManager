/* Choix du banc. Le carnet appartient au club. La copie de la feuille
   de match peut changer en cours de jeu sans altérer la semaine suivante. */
const Direct=(()=>{
  'use strict';
  const releases={maul:'Maul porté',short:'Retour intérieur',wide:'Renversement au large'};
  const alerts={card:'Infériorité numérique',penalty:'Pénalité décisive',tight:'Écart de 7 points ou moins dès la 65ᵉ',table:'Enjeu au classement'};
  const available=p=>p&&!p.red&&!p.yellowUntil&&!p.out;
  const slot=(t,n)=>t.lineup[n-1];
  const ours=(w,m)=>m.home.id===w.id?m.home:m.away;
  const read=(w,id=w.id)=>w.directByTeam?.[id]||{calls:[],active:0};
  const book=w=>(w.directByTeam??={})[w.id]??={calls:[],active:0};
  const day=w=>w.year+'/'+w.week;
  function program(w,id,{name,jump,decoy,finish,release}){
    const b=book(w),old=b.calls.find(c=>c.id===id);
    name=String(name||'').trim();
    if(!name||name.length>26||/[<>"\u0000]/.test(name))return 'Choisissez un nom de 1 à 26 caractères, sans chevrons ni guillemets droits.';
    if((id&&!old)||(!id&&b.calls.length>=5))return 'Le carnet peut contenir cinq combinaisons.';
    if(![jump,decoy,finish].every(Number.isInteger)||jump<4||jump>8||decoy<4||decoy>8||jump===decoy||
      finish<1||finish>15||!Object.hasOwn(releases,release))return 'Choisissez deux sauteurs différents et un finisseur parmi les titulaires.';
    const same=old&&jump===old.jump&&decoy===old.decoy&&finish===old.finish&&release===old.release;
    if(!old)b.serial=(b.serial||0)+1;
    const c={id:id||b.serial,name,jump,decoy,finish,release,
      level:same?old.level:0,seen:same?old.seen:0};
    if(old)Object.assign(old,c);else b.calls.push(c);
    b.active=c.id;
    return '';
  }
  function practice(w,id){
    const b=book(w),c=b.calls.find(c=>c.id===id);
    if(!c||w.week>52||b.drill===day(w)||c.level>=3)return 'Atelier déjà réalisé ou combinaison maîtrisée.';
    const group=[...new Set([2,c.jump,c.decoy,c.finish])].map(n=>w.players[w.line[n-1]]);
    if(!group.every(p=>p&&!p.injury&&p.fitness>35))return 'Vérifiez les titulaires blessés ou trop fatigués.';
    for(const p of group)p.fitness-=2;
    b.drill=day(w);c.level++;
    return '';
  }
  function attach(w,t){
    const b=read(w,t.id);
    if(!b.calls.length&&!b.fifty)return;
    t.strategy={...t.strategy,calls:b.calls.map(c=>({...c,used:0})),call:b.active,fifty:!!b.fifty};
  }
  function archive(w,m){
    for(const t of [m.home,m.away]){
      for(const call of t.strategy?.calls||[]){
        const c=read(w,t.id).calls.find(r=>r.id===call.id);
        if(c)c.seen=clamp(c.seen+(call.used||0)-(call.used?0:3),0,30);
      }
    }
  }
  function routine(t){
    const c=t.strategy?.calls?.find(a=>a.id===t.strategy.call);
    if(!c||![2,c.jump,c.decoy,c.finish].every(n=>available(slot(t,n))))return null;
    const jumper=slot(t,c.jump),decoy=slot(t,c.decoy),finisher=slot(t,c.finish);
    const skill=c.release==='maul'?'power':c.release==='short'?'burst':'pace';
    const quality=(finisher.skills?.[skill]??finisher.rating)-.2*(100-finisher.energy);
    const disguise=(decoy.skills?.jump??decoy.rating)-.16*(100-decoy.energy);
    const read=clamp((c.seen+c.used-5)/10,0,1);
    const fit=(c.release==='maul'&&c.finish<=8||c.release==='wide'&&c.finish>=11||c.release==='short'&&c.finish!==c.jump)?1:0;
    // Le leurre sécurise le lancer. La sortie et le finisseur agissent sur
    // le franchissement, avec un coût croissant si l’annonce est trop répétée.
    const lift=clamp((disguise-70)*.11+c.level*1.1-read*7,-9,6);
    const edge=clamp((quality-70)*.11+fit*1.4+c.level*1.4-read*8,-10,8);
    return {c,jumper,decoy,finisher,lift,edge};
  }

  // La redistribution des tâches ne fait entrer personne du banc.
  // Les maillots restent en place, y compris si un changement est programmé.
  function coverOptions(t){
    const absent=t.lineup.slice(0,15).find(p=>p?.yellowUntil);
    if(!absent)return [];
    const role=t.lineup.indexOf(absent);
    const options=[];
    if([8,9].includes(role)){
      const back=slot(t,15),half=slot(t,role===9?9:10);
      if(available(back))options.push({key:'back',label:'Le 15 monte en '+(role+1),
        hint:back.name+' prend la distribution. Les ailiers reculent pour couvrir le fond.',
        effect:{passing:4,foot:Math.max(3,((back.skills?.kick??back.rating)-26)/5),run:-4,def:-1}});
      if(available(half))options.push({key:'half',label:'Sorties au pied du '+(role===9?9:10),
        hint:half.name+' dégage sous pression. Vous gardez votre arrière en couverture.',
        effect:{foot:Math.max(2,((half.skills?.kick??half.rating)-26)/7),def:2,passing:-3}});
    }
    options.push({key:'compact',label:'Resserrer les lignes',hint:'Renforcez l’axe et les rucks. Laissez de l’espace sur les ailes.',
       effect:{pack:3,ruck:4,run:-4,foot:-2}},
      {key:'deep',label:'Couvrir le large',hint:'Conservez la largeur du rideau défensif au prix de soutiens plus tardifs.',
       effect:{def:3,pack:-4,ruck:-3}},
      {key:'normal',label:'Rôles habituels',hint:'Retour automatique au XV initial à la fin du carton.',effect:{}});
    return options.map(o=>({...o,id:absent.id,until:absent.yellowUntil,name:absent.name}));
  }
  function cover(t,key){
    const option=coverOptions(t).find(o=>o.key===key);
    if(!option)return false;
    t.cover={key,id:option.id};
    return true;
  }
  function adjust(t,values){
    const choice=t.cover&&coverOptions(t).find(o=>o.id===t.cover.id&&o.key===t.cover.key);
    if(choice)for(const [key,n] of Object.entries(choice.effect))values[key]+=n;
    return values;
  }

  // Chaque terrain est simulé une seule fois. La feuille de statistiques
  // sert au règlement de la journée, le fil n’expose que les points déjà joués.
  function kickoff(w,f,m,setup){
    if(f.stage!=='Saison régulière'||f.cup||w.teams[w.id].national)return;
    const l=Sim.league(w);
    if(!l||l.rounds!==f.round)return;
    const others=l.fixtures.filter(o=>o.week===f.week&&o.stage===f.stage&&!o.score&&o.home!==f.home);
    if(!others.length)return;
    const games=others.map(o=>{
      const game=Match.finish(setup(o));
      const {home,away,score,tries,winner,derby}=game;
      const side=t=>({id:t.id,intensity:t.intensity,lineup:t.lineup.map(({id,minutes,points,tries,red})=>({id,minutes,points,tries,red}))});
      const events=game.events.filter(e=>e.points).map(({minute,side,points,type})=>({minute,side,points,type}));
      return {home:side(home),away:side(away),minute:80,done:true,score,tries,winner,derby,events};
    });
    m.multiplex={league:l.id,games};
  }
  function parallel(m,f){
    return m?.multiplex?.games.find(g=>g.home.id===f.home&&g.away.id===f.away);
  }
  function zone(l,rank){
    const id=l.id,n=l.teams.length;
    if(['TOP14','PROD2'].includes(id)){
      if(rank===n)return 'Relégation';
      if(rank===n-1)return 'Barrage de maintien';
    }
    if(id==='NAT'&&n===16&&rank>14)return 'Relégation';
    if(['TOP14','PROD2','NAT'].includes(id)||id.startsWith('NAT2')){
      if(rank<=2)return id.startsWith('NAT2')?'Qualification directe':'Demi-finale directe';
      if(rank<=6)return 'Barrage';
    }
    if(id==='PREM'&&rank<=4)return 'Demi-finale';
    if(id==='URC'&&rank<=8)return 'Quart de finale';
    if(id==='SR'&&rank<=6)return 'Barrage';
    if(id==='JPN'&&rank<=6)return rank<=2?'Demi-finale directe':'Barrage';
    return 'Hors phases finales';
  }
  function snapshot(game,minute){
    const score=[0,0],tries=[0,0];
    for(const e of game.events)if(e.minute<=minute){
      score[e.side]+=e.points;
      if(e.type==='try')tries[e.side]++;
    }
    return {home:game.home.id,away:game.away.id,score,tries};
  }
  function standings(w,m,minute=m.minute){
    if(!m.multiplex)return null;
    const l=Sim.league(w,m.multiplex.league);
    const games=m.multiplex.games.map(g=>snapshot(g,minute));
    const ours=Number(m.away.id===w.id);
    const project=(points=0)=>{
      const score=m.score.slice(),tries=m.tries.slice();
      score[ours]+=points;
      if(points>=5)tries[ours]++;
      const fixtures=l.fixtures.map(f=>{
        if(f.week!==w.week||f.stage!=='Saison régulière')return f;
        const current=f.home===m.home.id?{score,tries}:games.find(g=>g.home===f.home);
        return current?{...f,...current}:f;
      });
      const rows=Calendar.table({...l,fixtures});
      const rank=rows.findIndex(r=>r.id===w.id)+1;
      return {rank,rows,zone:zone(l,rank),pts:rows[rank-1].pts};
    };
    const now=project();
    let advice='',need=0;
    if(!m.done)for(const n of [3,5,7]){
      const next=project(n);
      if(next.zone===now.zone)continue;
      need=n;
      advice=(n===3?'Trois points suffisent':n===5?'Il faut un essai':'Il faut un essai transformé')+
        ' pour passer '+(next.rank===1?'1er':next.rank+'e')+' à scores inchangés ailleurs.';
      break;
    }
    return {...now,games,advice,need};
  }
  function update(w,m,before){
    if(m.minute<=before)return false;
    delete m.pauseReason;
    if(!m.multiplex||m.done)return false;
    const old=standings(w,m,before),now=standings(w,m);
    // Garder notre propre score identique pour isoler l’effet des autres stades.
    if(old.zone===now.zone&&old.need===now.need)return false;
    const names=now.games.filter((g,i)=>g.score.some((v,j)=>v!==old.games[i].score[j]))
      .map(g=>w.teams[g.home].abbr+' '+g.score.join('–')+' '+w.teams[g.away].abbr);
    if(!names.length)return false;
    m.pauseReason='Multiplex · '+names.join(' / ')+' · '+now.zone+'. '+now.advice;
    return true;
  }
  function preferences(w){
    return {card:true,penalty:true,tight:true,table:true,...read(w).alerts};
  }
  function skip(w,m,choices=preferences(w)){
    if(m.done||m.suggestion||m.decision)return false;
    const t=ours(w,m),manual=t.manual,side=Number(t===m.away);
    const selected=Object.keys(alerts).filter(k=>choices[k]);
    if(!selected.length)return false;
    book(w).alerts=Object.fromEntries(Object.keys(alerts).map(k=>[k,!!choices[k]]));
    t.manual=false;
    t.watchPenalty=!!choices.penalty;
    try{
      while(!m.done){
        const index=m.events.length,minute=m.minute;
        Match.step(m,true);
        const changed=update(w,m,minute);
        if(m.done||m.suggestion||m.decision)break;
        const card=m.events.slice(index).find(e=>e.side===side&&['red','yellow'].includes(e.type));
        if(card&&choices.card){m.pauseReason='Infériorité numérique · '+card.text;break}
        if(changed&&choices.table)break;
        if(choices.tight&&m.minute>=65&&Math.abs(m.score[0]-m.score[1])<=7){
          m.pauseReason='Fin de match serrée · Au plus sept points séparent les deux équipes.';break;
        }
      }
    }finally{
      t.manual=manual;delete t.watchPenalty;
    }
    return true;
  }

  // Interface du carnet, commune aux écrans Entraînement et Tactiques.
  function workshop(){
    const b=read(s),active=b.calls.find(c=>c.id===b.active);
    return `<section class="panel pad dr-workshop"><div class="row wrap between">
      <div><h2 class="row">${icon('book-open')} Carnet de combinaisons</h2>
      <p>${active?esc(active.name)+' · '+releases[active.release]:'Préparez vos touches offensives et choisissez votre sortie.'}</p></div>
      ${btn('dr-notes',b.calls.length?'Ouvrir le carnet':'Créer une combinaison','clipboard-pen','primary')}</div>
      <div class="row wrap between dr-tactic"><p>Visez une touche indirecte dans les 22 depuis votre moitié de terrain. Un échec rend le ballon.</p>
      ${btn('dr-fifty',b.fifty?'50:22 activé':'Chercher le 50:22',b.fifty?'check':'target',b.fifty?'primary':'')}</div></section>`;
  }
  function editor(id=0){
    const c=read(s).calls.find(a=>a.id===id)||{name:'',jump:4,decoy:5,finish:2,release:'maul'};
    const labels=s.line.slice(0,15).map((id,i)=>[i+1,(i+1)+' · '+(s.players[id]?.name||POS[KIT[i]])]);
    const forwards=Object.fromEntries(labels.slice(3,8));
    openModal(id?'Modifier l’annonce':'Nouvelle combinaison',`<div class="stack">
      ${field('Annonce',`<input id="dr-name" maxlength="26" placeholder="La Basque" value="${esc(c.name)}">`)}
      <div class="gridtwo">${field('Sauteur',sel('dr-jump',forwards,c.jump))}${field('Leurre',sel('dr-decoy',forwards,c.decoy))}
      ${field('Sortie du ballon',sel('dr-release',releases,c.release))}${field('Finisseur',sel('dr-finish',Object.fromEntries(labels),c.finish))}</div>
      <p>Le leurre mobilise le contre. Privilégiez la puissance sur maul, l’accélération en retour intérieur et la vitesse au large. Les consignes suivent les numéros, même après remplacement.</p>
      ${id?'<p>Changer les rôles ou la sortie surprend à nouveau la défense. Il faudra répéter la nouvelle combinaison.</p>':''}
      <div class="row wrap">${btn('dr-apply','Enregistrer et activer','check','primary',id)}${btn(read(s).calls.length?'dr-notes':'close','Annuler')}</div></div>`);
  }
  function notes(){
    const b=read(s);
    openModal('Carnet de combinaisons',`<div class="stack">
      <p>Le sauteur choisi est prioritaire. Variez les sorties pour éviter que vos adversaires ne les anticipent. Un atelier par semaine, −2 de condition pour chaque participant.</p>
      ${b.calls.map(c=>`<div class="block dr-call"><div class="row wrap between"><h2>${esc(c.name)}</h2>
        ${b.active===c.id?tag('Active','mint'):''}</div>
        <p>${releases[c.release]} · Sauteur n° ${c.jump} · Leurre n° ${c.decoy} · Finisseur n° ${c.finish}</p>
        <p>Maîtrise ${c.level}/3 · ${c.seen>10?'Très surveillée':c.seen>5?'Repérée par les défenses':'Effet de surprise'}</p>
        <div class="row wrap">
        ${btn('dr-use',b.active===c.id?'Désactiver':'Activer',b.active===c.id?'pause':'play','',c.id)}
        ${c.level<3&&s.week<=52&&b.drill!==day(s)?btn('dr-practice','Répéter','dumbbell','',c.id):''}
        ${btn('dr-edit','Modifier','pen-line','',c.id)}${btn('dr-remove','Retirer','x','',c.id)}</div></div>`).join('')}
      <div class="row wrap">${b.calls.length<5?btn('dr-edit','Nouvelle combinaison','plus','primary',0):''}
      ${btn('close','Terminé','check')}${b.drill===day(s)?'<small>Atelier réalisé cette semaine.</small>':''}</div></div>`);
  }
  function action(act,d){
    if(!act.startsWith('dr-'))return false;
    if(s.live)return true;
    const id=Number(d.id),b=book(s);
    if(act==='dr-edit'){editor(id);return true}
    if(act==='dr-notes'){b.calls.length?notes():editor();return true}
    if(act==='dr-fifty'){b.fifty=!b.fifty;finish();return true}
    let error='';
    if(act==='dr-apply')error=program(s,id,{name:$('#dr-name').value,jump:+$('#dr-jump').value,decoy:+$('#dr-decoy').value,finish:+$('#dr-finish').value,release:$('#dr-release').value});
    if(act==='dr-practice')error=practice(s,id);
    if(act==='dr-use')b.active=b.active===id?0:id;
    if(act==='dr-remove'){
      b.calls=b.calls.filter(c=>c.id!==id);
      if(b.active===id)b.active=0;
    }
    if(error){toast(error);return true}
    save();render();notes();
    return true;
  }
  function watchMenu(m){
    const current=preferences(s);
    openModal('Direct à la carte',`<div class="stack"><p>Votre adjoint gère les changements et avance jusqu’à la prochaine situation cochée. Si aucune ne se présente, il termine le match.</p>
      ${Object.entries(alerts).filter(([k])=>k!=='table'||m.multiplex).map(([k,label])=>`<label class="dr-check">
        <input type="checkbox" id="dr-alert-${k}" ${current[k]?'checked':''}><span>${label}</span></label>`).join('')}
      <small>Une pénalité est décisive à partir de la 60ᵉ si l’écart ne dépasse pas un essai transformé.</small>
      <div class="row wrap">${btn('live-forward','Aller au prochain temps fort','fast-forward','primary')}${btn('close','Retour au match')}</div></div>`);
  }
  function forward(m){
    const chosen=preferences(s);
    let enabled=false;
    for(const k of Object.keys(alerts)){
      const input=$('#dr-alert-'+k);
      if(!input)continue;
      chosen[k]=input.checked;
      enabled||=input.checked;
    }
    if(!enabled)return toast('Sélectionnez au moins une situation.');
    closeModal();
    skip(s,m,chosen);
  }
  function tactics(t){
    const selected=t.strategy?.call,active=routine(t);
    const calls=t.strategy?.calls||[];
    return `<div class="lv-mini">Jeu au pied</div><div class="lv-plans">
      <button class="lv-chip ${t.strategy?.fifty?'lv-active':''}" data-act="live-fifty" aria-pressed="${!!t.strategy?.fifty}">Chercher le 50:22</button></div>
      <p>${t.fiftyWatched?'Leur arrière couvre le fond. Profitez des espaces au large.':'Un rebond en touche dans les 22 adverses depuis votre moitié vous laisse le lancer. Une tentative ratée rend le ballon.'}</p>
      ${calls.length?`<div class="lv-mini">Combinaison en touche</div><div class="lv-plans">${[{id:0,name:'Libre'},...calls].map(c=>
        `<button class="lv-chip ${c.id===selected?'lv-active':''}" data-act="live-call" data-i="${Number(c.id)}" aria-pressed="${c.id===selected}">${esc(c.name)}</button>`).join('')}</div>
        ${selected?`<p>${active?releases[active.c.release]+' · '+esc(active.jumper.name)+' → '+esc(active.finisher.name)+(active.c.seen+active.c.used>5?' · Défense en alerte':''):'Participant absent, lancer libre pour le moment.'}</p>`:''}`:''}`;
  }
  function coverPanel(t){
    const options=coverOptions(t);
    if(!options.length)return '';
    const chosen=options.find(o=>o.key===t.cover?.key&&o.id===t.cover.id)||options.at(-1);
    return `<div class="dr-cover"><b>${icon('timer',15)} ${esc(chosen.name)} · Retour à la ${chosen.until}ᵉ</b>
      <div class="lv-plans">${options.map(o=>`<button class="lv-chip ${o===chosen?'lv-active':''}" data-act="live-cover" data-v="${o.key}" aria-pressed="${o===chosen}">${esc(o.label)}</button>`).join('')}</div>
      <span>${esc(chosen.hint)}${chosen.key!=='normal'?' Fin de la consigne au retour du joueur.':''}</span></div>`;
  }
  function multiplex(m,expanded){
    const current=standings(s,m);
    if(!current)return '';
    const {rank,zone:label,pts,rows,games,advice}=current;
    return `<section class="panel dr-mux"><div class="row wrap between">
      <b>${icon('activity',17)} Multiplex · ${rank===1?'1er':rank+'e'} · ${pts} pts · ${esc(label)}</b>
      <span>${m.done?'Fin de la journée':advice||'Classement provisoire'}</span>
      <button class="lv-chip" data-act="live-table" aria-expanded="${expanded}">${expanded?'Masquer le classement':'Classement'} ${icon('chevron-down',14)}</button></div>
      <div class="dr-scores">${games.map(g=>`<span>${esc(club(g.home).abbr)} <b>${g.score.join(' – ')}</b> ${esc(club(g.away).abbr)}</span>`).join('')}</div>
      ${expanded?`<div class="dr-ladder">${rows.map((r,i)=>`<div class="${r.id===s.id?'dr-mine':''}"><b>${i+1}</b><span>${esc(club(r.id).short)}</span><small>${signed(r.diff)}</small><b>${r.pts} pts</b></div>`).join('')}</div>`:''}</section>`;
  }
  return {program,practice,attach,archive,routine,cover,adjust,workshop,action,kickoff,parallel,standings,update,
    skip,watchMenu,forward,tactics,coverPanel,multiplex};
})();
