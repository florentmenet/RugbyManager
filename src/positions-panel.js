/* L'aperçu est local à l'écran. Seul « Appliquer » engage le joueur. */
const PositionsPanel=(()=>{
  'use strict';
  let world,teamId,selected,position,draft,query='',group='';
  const labels=positions=>positions.map(pos=>POS[pos]).join(' · ');
  function row(p){
    const others=Positions.secondary(p);
    return POS[p.pos]+(others.length?`<small class="dev-other">${labels(others)}</small>`:'');
  }
  function status(p){
    const role=Development.active(p);
    if(!role)return 'Choisir un profil';
    const projection=Development.preview(p,role);
    const reason=Development.pause(p);
    return !projection.left?'Objectif atteint':reason?'En pause · '+reason:'Prochain point dans '+projection.next+' sem.';
  }
  function shortcut(p){
    const role=Development.active(p);
    return `<button type="button" class="dev-shortcut" data-act="dev-open" data-id="${p.id}">
      ${icon(role?.icon||'target',21)}<span><b>Plan individuel${role?' · '+role.name:''}</b><small>${status(p)}</small></span>${icon('arrow-up-right',18)}</button>`;
  }
  function setPlayer(p,rolePos){
    selected=p?.id;
    const active=p&&Development.active(p);
    position=rolePos||active?.pos||p?.pos;
    draft=active?.pos===position?active:Development.options(position)[0];
  }
  function reset(){
    world=s;teamId=s.id;group=query='';
    setPlayer(player(s.line[9]));
  }
  function available(){
    const list=Sim.squad(s).concat(nat()?[]:s.academy);
    return list.filter(p=>{
      if(group==='academy'&&!s.academy.includes(p))return false;
      if(group==='multi'&&!Positions.secondary(p).length)return false;
      if(group==='active'&&!Development.active(p))return false;
      if(group==='free'&&Development.active(p))return false;
      if(Object.hasOwn(POS,group)&&!Positions.canPlay(p,group))return false;
      return !query||norm(p.name+' '+Positions.label(p)).includes(norm(query));
    }).sort((a,b)=>b.rating-a.rating||a.name.localeCompare(b.name,'fr'));
  }
  function roster(list){
    if(!list.length)return empty('Aucun joueur trouvé.');
    return list.map(p=>{
      const role=Development.active(p);
      const note=role?.name||(s.academy.includes(p)?'Centre de formation':POS[p.pos]);
      return `<button type="button" class="dev-person" data-act="dev-player" data-id="${p.id}" aria-pressed="${p.id===selected}">
         ${rating(p.rating)}<span><b>${esc(p.name)}</b><small>${note}</small></span>
         ${p.injury||p.returnPlan?icon('heart-pulse',16):role?icon('circle-check',16):icon('chevron-right',16)}</button>`;
    }).join('');
  }
  function panel(p){
    if(!p)return `<div class="panel dev-empty">${empty('Modifiez la recherche pour choisir un joueur.')}</div>`;
    const active=Development.active(p),same=draft===active,roles=Development.options(position);
    const selection=Positions.all(p).map((pos,i)=>`<button data-act="dev-pos" data-id="${pos}" aria-pressed="${position===pos}">
      ${POS[pos]}${i?'':icon('star',13)}</button>`).join('');
    const cards=roles.map(role=>`<button class="dev-role" data-act="dev-role" data-id="${role.key}" aria-pressed="${draft===role}">
      <span class="dev-badge">${icon(role.icon,21)}</span>
      <span><b>${role.name}</b><small>${role.skills.map(k=>Sport.labels[k]).join(' · ')}</small></span>
      ${role===active?'<em>Actif</em>':draft===role?icon('circle-check',18):''}</button>`).join('');
    const plan=Development.preview(p,draft),pause=Development.pause(p);
    const eta=plan.left?'≈ '+plan.weeks+' sem.':'Objectif atteint';
    const head=`<div class="dev-head">
      <div class="dev-crest">${badge(team(),53)}</div>
      <div class="dev-who"><button data-act="player" data-id="${p.id}" title="Voir la fiche">${esc(p.name)} ${icon('arrow-up-right',16)}</button>
        <small>${p.age} ans · ${esc(country(p))} · ${s.academy.includes(p)?'Centre de formation':Positions.secondary(p).length?'Polyvalent':'Monoposte'}</small></div>
      <div class="dev-metric"><small>Général</small>${rating(p.rating)}</div>
      <div class="dev-metric"><small>Potentiel</small><b class="pot">${potText(p)}</b></div>
      <div class="dev-metric"><small>Condition</small><b>${p.injury?'Blessé':p.fitness+' %'}</b></div>
    </div>`;
    const progress=plan.rows.map(r=>`<div class="dev-stat">
       <div><b>${Sport.labels[r.key]}</b><span>${r.now} ${icon('arrow-right',13)} <strong>${r.aim}</strong></span></div>
       <div class="dev-meter"><i style="width:${Math.min(r.now,r.aim)}%"></i><i class="${r.aim<r.now?'loss':''}" style="width:${Math.abs(r.aim-r.now)}%"></i></div>
    </div>`).join('');
    const timing=pause?'En pause · '+pause:plan.left?'Prochain point dans '+plan.next+' sem.':'Aptitudes déjà au maximum visé';
    const progressText=same&&plan.left&&p.tech.work?' · '+Math.floor(100*p.tech.work/48)+' % du prochain point':'';
    const gains=Object.entries(Development.points(p)).filter(([k,n])=>Object.hasOwn(Sport.labels,k)&&n>0).map(([k,n])=>Sport.labels[k]+' +'+n);
    const impact=plan.steps?' · '+plan.steps+' pt'+(plan.steps>1?'s':'')+' à réaffecter':'';
    const losses=Object.entries(plan.losses).filter(([,n])=>n).map(([k,n])=>Sport.labels[k]+' −'+n);
    const next=plan.left?`<span class="dev-time">${icon('timer',15)} ${eta}</span>`:'';
    const note=`<details class="dev-info"><summary>${icon('info',15)} Comment fonctionne ce plan ?</summary>
      <p>Les trois aptitudes visées gagnent jusqu’à 4, 3 et 2 points par la pratique, dans la limite de 99. Ces progrès s’appliquent en match, même si le général est stabilisé. L’estimation suppose une charge constante.</p>
      <p>Chaque joueur peut conserver neuf points de spécialisation. En changeant de profil, il garde ses acquis et recommence le point en cours. Une fois la limite atteinte, chaque nouveau point remplace un ancien point non ciblé. Suspendre le plan conserve les points acquis.</p>
      <p>La progression intensive accélère le travail de 25 % et coûte 4 points de condition une semaine sur deux. Une blessure, la reprise progressive ou la charge de récupération suspend le plan. L’étoile indique le poste principal. Un autre poste affiché est déjà maîtrisé, sans malus de placement.</p>
    </details>`;
    return `<section class="panel dev-work">${head}
      <div class="dev-content">
        <div class="dev-line"><h2>Poste travaillé</h2><div class="dev-positions">${selection}</div></div>
        <div class="dev-roles">${cards}</div>
        <div class="dev-report" aria-live="polite">
          <div class="dev-line"><h2>${draft.name}</h2>${next}</div><p>${draft.text}</p>
          <div class="dev-stats">${progress}</div>
          <small class="dev-status">${timing}${progressText}${impact}</small>
          ${gains.length?'<small class="dev-gains">Acquis · '+gains.join(' · ')+'</small>':''}
          ${losses.length?'<small class="dev-loss">En contrepartie · '+losses.join(' · ')+'</small>':''}
        </div>
        <div class="dev-line dev-bottom">
          ${field('Charge individuelle',sel('dev-load',programs,p.training,'Charge individuelle'))}
          <div class="dev-save">
            ${active?btn('dev-stop','Suspendre','pause','',p.id):''}
            <button type="button" class="btn primary" data-act="dev-save" ${same||!plan.left?'disabled':''}>${icon(same?'circle-check':'check',17)}${same?'Profil actif':active?'Changer de profil':'Appliquer le profil'}</button>
          </div>
        </div>
        ${note}
      </div>
    </section>`;
  }
  function reveal(){
    const roster=$('#dev-roster'),item=roster?.querySelector('[aria-pressed=true]');
    if(!item)return;
    const top=item.getBoundingClientRect().top-roster.getBoundingClientRect().top;
    if(top<0||top+item.offsetHeight>roster.clientHeight){
      roster.scrollTop+=top-(roster.clientHeight-item.offsetHeight)/2;
    }
  }
  function view(){
    if(world!==s||teamId!==s.id)reset();
    const list=available();
    let p=list.find(q=>q.id===selected);
    if(!p||!Positions.canPlay(p,position)){p=p||list[0];setPlayer(p)}
    requestAnimationFrame(reveal);
    const filters={'':'Tous les joueurs',active:'Avec un profil',free:'Sans profil',multi:'Polyvalents',...nat()?{}:{academy:'Centre de formation'},...POS};
    return `<div class="dev-layout">
      <section class="panel dev-side">
        <div class="dev-filters">
          <input type="search" id="dev-search" placeholder="Nom ou poste" aria-label="Rechercher un joueur" value="${esc(query)}">
          ${sel('dev-group',filters,group,'Filtrer les joueurs')}
        </div>
        <div id="dev-roster">${roster(list)}</div>
      </section>
      <div id="dev-editor">${panel(p)}</div>
    </div>`;
  }
  function refresh(focus=false){
    const list=available();
    const p=list.find(q=>q.id===selected)||list[0];
    if(!p||p.id!==selected)setPlayer(p);
    const rosterEl=$('#dev-roster');
    rosterEl.innerHTML=roster(list);
    $('#dev-editor').innerHTML=panel(p);
    if(focus)rosterEl.scrollTop=0;
    reveal();
  }
  function search(text){query=text;refresh(true)}
  function change(el){
    if(page!=='individual')return false;
    if(el.id==='dev-group'){group=el.value;refresh(true);return true}
    if(el.id!=='dev-load')return false;
    if(!Object.hasOwn(programs,el.value))return true;
    const p=player(selected);
    if(p&&known(p)){
      p.training=el.value;save();refresh();toast('Charge individuelle mise à jour.');
    }
    return true;
  }
  function action(act,d){
    if(!act.startsWith('dev-'))return false;
    if(s.live)return true;
    if(act==='dev-open'){
      const p=player(d.id);if(!p||!known(p))return true;
      if(nat()&&s.alt&&s.academy.includes(p)){Office.swap(s);save()}
      reset();setPlayer(p);go('individual');return true;
    }
    if(page!=='individual')return true;
    if(act==='dev-player'){
      const p=player(d.id);
      if(!p||!known(p))return true;
      setPlayer(p);refresh();
      if(matchMedia('(max-width:760px)').matches)$('#dev-editor').scrollIntoView({block:'start'});
      return true;
    }
    const p=player(selected);
    if(!p||!known(p))return true;
    if(act==='dev-pos'&&Positions.canPlay(p,d.id))setPlayer(p,d.id);
    if(act==='dev-role')draft=Development.options(position).find(r=>r.key===d.id)||draft;
    if(act==='dev-save'||act==='dev-stop'){
      const applying=act==='dev-save';
      if(!Development.choose(p,applying?draft.key:''))return true;
      save();toast(applying?draft.name+' · '+p.name:'Plan suspendu. Les points acquis sont conservés.');
      if(group==='active'||group==='free'){group='';$('#dev-group').value=''}
      refresh();return true;
    }
    $('#dev-editor').innerHTML=panel(p);
    $('#dev-editor [data-act="'+act+'"][aria-pressed=true]')?.focus({preventScroll:true});
    return true;
  }
  return {row,shortcut,view,action,change,search};
})();
