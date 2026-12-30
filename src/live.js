/* Le match est entièrement contenu dans s.live. Seuls les choix de présentation
   et le minuteur restent locaux à cet écran. Une partie chargée reprend en pause. */
const Live = (() => {
  'use strict';
  let timer = null, current = null, speed = 1, selected = -1, statsOpen = false, highlights = false, ladder = false;
  const side = m => Number(m.away.id === s.id);
  const own = m => side(m) ? m.away : m.home;
  const opponent = m => side(m) ? m.home : m.away;
  const teams = m => [m.home, m.away].map(t => s.teams[t.id] || t);
  const usable = p => p && !p.red && !p.yellowUntil && !p.out;
  const score = pair => pair.join(' – ');
  const number = n => String(n).padStart(2, '0');
  const shortName = p => p.name.trim().replace(/^\S+\s+/, '');
  const matchRoles = p => Positions.label({...p,secondary:p.secondary||[]});
  const shirt = (c, fallback) => /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
  const eventLabels = {speech:'Causerie',tactic:'Consignes adverses',fifty:'Recherche du 50:22',combo:'Combinaison',cover:'Couverture',farewell:'Passage du brassard',
    try:'Essai', conversion:'Transformation', drop:'Drop', penalty:'Pénalité', miss:'Échec au pied',
    sub:'Changement', yellow:'Carton jaune', red:'Carton rouge', return:'Retour en jeu',
    tackle:'Récupération', break:'Percée', scrum:'Mêlée', lineout:'Touche', extra:'Prolongation', shootout:'Tirs au but', tap:'Pénalité rapide'
  };
  const hints = {
    balanced:'Alternez le jeu au près et les passes au large pour contenir les relances adverses.',
    power:'Sollicitez le pack pour garder le ballon et contrer le jeu au pied. Les avants fatiguent plus vite.',
    wide:'Écartez vers les ailes pour contourner un pack puissant. La pluie rend les passes plus risquées.',
    kick:'Repoussez la ligne adverse au pied et économisez votre énergie. Vous concéderez un peu de possession.',
    offload:'Cherchez la continuité après contact. Les percées sont plus fréquentes, les pertes de balle aussi.',
    maul:'Cherchez la touche pour structurer un ballon porté. Privilégiez la conquête sous la pluie.',
    pick:'Enchaînez de courtes charges au ras des regroupements pour réduire les passes risquées.'
  };
  function stop(){
    clearTimeout(timer);
    timer = null;
  }
  function stage(m, archive){
    const t = teams(m)[0];
    const f = archive ? m : Sim.next(s);
    const round = f && (f.stage === 'Saison régulière' && f.round ? 'Journée '+f.round : f.stage);
    return esc([f?.cup?Cups.title(f.cup):LEAGUES[t.league],round,m.derby?'Derby':''].filter(Boolean).join('  ·  '));
  }
  function header(m, archive){
    const clubs = teams(m);
    const fixture = clubs.map((t,i) => `<div class="lv-club">${badge(t,76)}
      <div><strong>${esc(t.short || t.name)}</strong><small>${m.neutral?'Terrain neutre':i ? 'Extérieur' : 'Domicile'}</small></div></div>`);
    const kicks = m.shootout || m.events.find(e=>e.type==='shootout');
    const extra = m.minute > 80 || m.events.some(e=>e.minute>80 || e.type==='extra') || kicks;
    const winner = kicks ? (m.shootout ? +(kicks[1]>kicks[0]) : kicks.side) :
      m.score[0]===m.score[1] ? -1 : +(m.score[1]>m.score[0]);
    const result = winner === -1 ? 'Match nul' : winner === side(m) ? 'Victoire' : 'Défaite';
    const phase = m.done ? result : m.decision?'Pénalité':timer!==null ? (m.minute>=80 ? 'Prolongation' : 'En direct') :
      m.minute===40 ? 'Mi-temps' : m.minute>=80 ? 'Prolongation' : m.minute ? 'En pause' : 'Avant-match';
    const time = m.done ? (extra ? '100′' : '80′') : number(m.minute)+'′';
    const half = m.events.filter(e=>e.minute<=40 && e.points).at(-1)?.score || [0,0];
    return `<section class="lv-hero panel">
      <div class="lv-meta"><b>${stage(m,archive)}</b><span>${icon('map-pin',14)} ${esc(m.venue||clubs[0].stadium)}</span><span>${icon('cloud',15)} ${esc(m.weather)}</span></div>
      <div class="lv-board">
        ${fixture[0]}
        <div class="lv-main-score" aria-live="polite">
          <div class="lv-status ${timer!==null&&!archive?'lv-playing':''} ${m.done&&winner>=0&&winner!==side(m)?'lv-defeat':''}">${time} · ${phase}</div>
          <div class="lv-numbers"><b>${m.score[0]}</b><span>–</span><b>${m.score[1]}</b></div>
          <div class="lv-subscore">${m.shootout?'Tirs au but '+score(m.shootout):m.done?'Mi-temps '+score(half):'Essais '+score(m.tries)}</div>
        </div>
        ${fixture[1]}
      </div>
      ${m.done?'':`<div class="lv-clock"><i style="width:${100*m.minute/(m.minute>=80?100:80)}%"></i></div>`}
    </section>`;
  }
  function controls(m){
    if(m.suggestion)return MatchPlan.prompt(m);
    if(m.decision){
      const {distance,kicker,chances}=m.decision;
      const target=Direct.standings(s,m)?.need;
      const recommend=target>3?['touch','scrum','tap'].sort((a,b)=>chances[b]-chances[a])[0]:target===3?'posts':m.decision.recommend;
      const choices={posts:'Tenter les trois points',touch:'Chercher la touche',scrum:'Demander la mêlée',tap:'Jouer à la main'};
      return `<section class="lv-decision panel" role="group" aria-label="Décision sur pénalité">
        <div class="row between wrap"><h2>${m.minute}′ · Pénalité à ${distance} mètres</h2>
        <span>${icon('target',15)} ${esc(kicker)} · ${esc(m.weather)}</span></div>
        <div class="lv-decision-buttons">${Object.entries(choices).map(([v,label])=>`<button class="btn ${v===recommend?'primary':''}" data-act="live-decide" data-v="${v}">
          <strong>${label}</strong><span>${Math.round(chances[v]*100)} % ${v==='posts'?'de réussite':'d’essai'}</span>
        </button>`).join('')}</div>
        <div class="row between wrap"><span>Conseil de l’adjoint · ${choices[recommend]}</span>
        <button class="btn" data-act="live-finish">${icon('skip-forward',15)} Déléguer la fin</button></div>
      </section>`;
    }
    if(m.done)return `<div class="lv-controls"><strong>${icon('trophy',17)} Bilan de la rencontre</strong>
      <button class="btn primary" data-act="live-exit">Retour à l’accueil ${icon('arrow-right',16)}</button></div>`;
    const playing=timer!==null;
    const label=playing?'Pause':m.minute===0?'Coup d’envoi':m.minute===40?'Seconde période':m.minute===80?'Prolongation':'Reprendre';
    return `<div class="lv-controls">
      <div class="lv-commands">
        <button class="btn primary" data-act="live-play">${icon(playing?'pause':'play',16)}${label}</button>
        <button class="btn" data-act="live-step" title="Avancer de cinq minutes et mettre en pause">${icon('fast-forward',16)} +5 min</button>
        <button class="btn" data-act="live-speed" title="Changer la vitesse de lecture">×${speed}</button>
      </div>
      <span class="lv-tip">${m.minute===40&&!playing?'Ajustez vos consignes avant la reprise.':m.minute<40?'Pause automatique à la mi-temps.':m.minute>=80?'Deux périodes de dix minutes.':'Vous pouvez intervenir à tout moment.'}</span>
      <div class="row wrap"><button class="btn" data-act="live-watch">${icon('sliders-horizontal',16)} Direct à la carte</button>
      <button class="btn" data-act="live-finish" title="Confier les changements restants à votre adjoint et terminer le match">${icon('skip-forward',16)} Simuler la fin</button></div>
    </div>`;
  }
  function log(m, archive){
    const clubs=teams(m);
    const entries = m.events.filter(e=>archive || !highlights || e.points || ['yellow','red','extra','shootout','tactic','speech','fifty','combo','return','cover','farewell'].includes(e.type)).reverse();
    const rows = entries.map(e => {
      const t=clubs[e.side], neutral=e.type==='extra';
      const tag=e.type==='red'?'lv-red':e.type==='yellow'?'lv-yellow':e.points?'lv-good':'';
      return `<div class="lv-event">
        <time>${e.minute}′</time>
        <div>${neutral?'':badge(t,25)}</div>
        <div><div class="lv-event-label ${tag}">${esc(eventLabels[e.type]||'Action')}
          ${e.points?`<strong>+${e.points} · ${score(e.score)}</strong>`:neutral?'':`<span>${esc(t.abbr)}</span>`}</div>
          <p>${esc(e.text)}</p></div>
      </div>`;
    }).join('');
    const empty = m.done || m.minute ? 'Aucune action à afficher pour le moment.' :
       'Les deux équipes sont en place. Donnez le coup d’envoi pour lancer le match.';
    return `<section class="panel lv-stream">
      <div class="lv-heading">${icon('activity')} ${archive?'Temps forts':'Fil du match'}
        ${archive?'':`<button data-act="live-filter" aria-pressed="${highlights}" class="lv-chip ${highlights?'lv-active':''}">Temps forts</button>`}</div>
      <div class="lv-feed" tabindex="0">${rows || `<div class="lv-empty">${icon('activity',28)}<p>${empty}</p></div>`}</div>
    </section>`;
  }
  function incidentText(m,kind,entry){
    const {side,minute,fromPenalty}=entry;
    if(fromPenalty){
      return kind==='lineouts'?'Pénaltouche volée par la défense.':'Mêlée perdue après le choix sur pénalité.';
    }
    // Une phase peut donner un carton et des points. La transformation
    // figure déjà dans le fil du match, on montre ici le fait de jeu initial.
    const sequence=m.events.filter(event=>{
      if(event.minute<minute||event.minute>minute+1)return false;
      if(event.side===side)return event.type==='red'||event.type==='yellow';
      return event.type==='penalty'||event.type==='try';
    });
    const action={
      scrums:'Introduction perdue.',
      lineouts:'Lancer intercepté.',
      penalties:'Pénalité concédée.'
    }[kind];
    return [action,...sequence.map(event=>event.text)].join(' ');
  }
  function incidentList(m,kind,clubs){
    const incidents=m.incidents[kind];
    const periods=[['1re période',0,40],['2e période',40,80],['Prolongation',80,100]];
    return periods.map(([period,start,end])=>{
      const entries=incidents.filter(e=>e.minute>start&&e.minute<=end);
      if(!entries.length)return '';
      const count=clubs.map((t,i)=>esc(t.abbr)+' '+entries.filter(e=>e.side===i).length);
      return `<div class="lv-period"><strong>${period}</strong><span>${count.join(' · ')}</span></div>
        ${entries.map(entry=>`<div class="lv-incident">
          <time>${entry.minute}′</time>
          <b>${esc(clubs[entry.side].abbr)}</b>
          <span>${esc(incidentText(m,kind,entry))}</span>
        </div>`).join('')}`;
    }).join('');
  }
  function review(m,clubs){
    const st=m.stats;
    const lost=kind=>st[kind]&&st[kind+'Won']&&st[kind].map((total,i)=>total-st[kind+'Won'][i]);
    const categories=[
      ['lineouts','Touches perdues',lost('lineouts')],
      ['scrums','Mêlées perdues',lost('scrums')],
      ['penalties','Pénalités concédées',st.penalties]
    ];
    let incomplete=false;
    const rows=categories.map(([kind,label,totals])=>{
      if(!totals)return '';
      const recorded=m.incidents?.[kind]?.length||0;
      if(recorded<totals[0]+totals[1])incomplete=true;
      const content=`<b>${totals[0]}</b><span>${label}${recorded?icon('chevron-down',14):''}</span><b>${totals[1]}</b>`;
      if(!recorded)return `<div class="lv-stat lv-summary">${content}</div>`;
      return `<details class="lv-review">
        <summary class="lv-stat lv-summary">${content}</summary>
        <div class="lv-incidents">${incidentList(m,kind,clubs)}</div>
      </details>`;
    }).join('');
    return rows+(incomplete?'<p class="lv-incomplete">Cette sauvegarde ne contient pas toutes les minutes des actions. Les totaux couvrent le match complet.</p>':'');
  }
  document.addEventListener('toggle',event=>{
    const section=event.target;
    if(section.open&&section.matches('.lv-review'))section.scrollIntoView({block:'nearest'});
  },true);
  function stats(m){
    const st=m.stats,clubs=teams(m);
    const lines=[
      ['Possession','possession',' %'], ['Occupation','territory',' %'], ['Mètres gagnés','metres'],
      ['Essais','tries'], ['Transformations','conversions'], ['Pénalités réussies','kicks'], ['Drops','drops'],
      ['Plaquages','tackles'], ['Ballons récupérés','turnovers'], ['Mêlées gagnées','scrumsWon','','scrums'],
      ['Touches gagnées','lineoutsWon','','lineouts'], ['Cartons jaunes','yellow'], ['Cartons rouges','red']
    ];
    if(st.fifty)lines.splice(-2,0,['50:22 réussis','fiftyWon','','fifty']);
    if(!m.done)lines.splice(-2,0,['Pénalités concédées','penalties']);
    return `<div class="lv-stats">
      <div class="lv-stat-teams"><span>${badge(clubs[0],23)} ${esc(clubs[0].abbr)}</span><span>${esc(clubs[1].abbr)} ${badge(clubs[1],23)}</span></div>
      ${lines.map(([label,key,unit='',total])=>{
        const pair=key==='tries'?m.tries:st[key];
        if(!pair||(total&&!st[total]))return '';
        const sum=pair[0]+pair[1];
        const value=i=>pair[i]+unit+(total?'/'+st[total][i]:'');
        return `<div class="lv-stat"><b>${value(0)}</b><span>${label}</span><b>${value(1)}</b></div>
          <div class="lv-meter ${sum?'':'lv-blank'}"><i style="width:${sum?100*pair[0]/sum:0}%"></i></div>`;
      }).join('')}
      ${m.done?review(m,clubs):''}
    </div>`;
  }
  function pitch(m){
    const t=own(m), club=teams(m)[side(m)];
    // Les numéros représentent les postes à occuper, y compris après un changement.
    const spots=[[30,9],[50,9],[70,9],[39,25],[61,25],[22,41],[78,41],[50,41],
      [34,57],[66,57],[13,73],[38,73],[62,73],[87,73],[50,90]];
    const players=t.lineup.slice(0,15).map((p,i)=>{
      if(!p)return '';
      const card=p.red?'Exclu':p.yellowUntil?'Retour '+p.yellowUntil+'′':'';
      const energy=Math.round(p.energy);
      return `<button class="lv-man ${i===selected?'lv-picked':''}" data-act="live-select" data-i="${i}" style="left:${spots[i][0]}%;top:${spots[i][1]}%"
        title="${esc(p.name)} · ${esc(matchRoles(p))} · ${card||energy+' % d’énergie'}" ${usable(p)&&t.subs<8?'':'disabled'}>
        <span class="lv-shirt">${i+1}${p.red||p.yellowUntil?`<i class="${p.red?'lv-red-card':'lv-yellow-card'}"></i>`:p.id===t.captain?'<i>C</i>':p.id===t.kicker?'<i>B</i>':''}</span>
        <span class="lv-surname">${esc(shortName(p))}</span>
        ${card?`<small>${card}</small>`:`<span class="lv-energy"><i style="width:${energy}%;background:${energy<58?'#ff8b79':energy<76?'#ffcb71':'var(--mint)'}"></i></span>`}
      </button>`;
    }).join('');
    return `<div class="lv-pitch" style="--lv-kit:${shirt(club.color,'#503ed0')};--lv-trim:${shirt(club.second,'#ffffff')}">
      <svg class="lv-markings" viewBox="0 0 360 420" preserveAspectRatio="none" aria-hidden="true">
        <path d="M7 8H353V412H7ZM7 33H353M7 387H353M7 210H353M7 111H353M7 309H353"/>
        <path stroke-dasharray="7 7" d="M7 174H353M7 246H353M7 51H353M7 369H353M32 33V387M328 33V387M82 33V387M278 33V387"/>
        <path stroke-width="3" d="M165 12V34H195V12M165 408V386H195V408"/>
      </svg>${players}
    </div><div class="lv-help">${t.subs>=8?'Vos huit changements ont été effectués.':'Sélectionnez un joueur pour le remplacer.'}</div>`;
  }
  function center(m){
    if(m.done)return `<section class="panel lv-center"><div class="lv-heading">${icon('chart-no-axes-column')} Statistiques</div>${stats(m)}</section>`;
    return `<section class="panel lv-center"><div class="lv-heading">
       <button class="lv-tab ${!statsOpen?'lv-active':''}" data-act="live-pitch">${icon('arrow-left-right',16)} Mon XV</button>
       <button class="lv-tab ${statsOpen?'lv-active':''}" data-act="live-stats">${icon('chart-no-axes-column',16)} Statistiques</button>
       <span>${own(m).subs}/8</span></div>${statsOpen?stats(m):pitch(m)}</section>`;
  }
  function bench(m){
    const t=own(m), off=t.lineup[selected], pos=KIT[selected];
    const reserves=t.lineup.slice(15).map((p,k)=>({p,i:k+15})).filter(({p})=>usable(p))
      .map(row=>({...row,cost:Match.positionCost(row.p,selected)}))
      .sort((a,b)=>a.cost-b.cost||b.p.rating-a.p.rating);
    return `<section class="panel lv-right">
      <div class="lv-heading">${icon('arrow-left-right')} Remplacement <button class="lv-chip" data-act="live-cancel" aria-label="Annuler">${icon('x',15)}</button></div>
      <div class="lv-options">
        <div class="lv-note"><b>Sortie · N° ${selected+1} · ${esc(POS[pos])}</b>
          <strong>${esc(off.name)}</strong>
          <span>Niv. ${off.rating} · Énergie ${Math.round(off.energy)} %</span>
        </div>
        <div class="lv-mini">Choisir le remplaçant</div>
        ${reserves.map(({p,i,cost})=>`<button class="lv-reserve" data-act="live-sub" data-i="${i}" title="${esc(matchRoles(p))}">
          <b>${i+1}</b><span>${esc(p.name)}<small class="${cost?'':'lv-good'}">${esc(POS[p.pos])} · ${Math.round(p.energy)} %</small>
          <small class="${cost?'negative':'lv-good'}">${cost?'Hors poste (−'+cost+')':pos===p.pos?'Poste principal':'Poste secondaire maîtrisé'}</small></span><b>${p.rating}</b>
        </button>`).join('')}
        <p>Les joueurs en vert occupent le poste sans pénalité. Un changement est définitif.</p>
        <button class="btn" data-act="live-cancel">Annuler</button>
      </div>
    </section>`;
  }
  function instructions(t){
    const options=(key,name,list,defaultKey)=>`<div class="lv-mini">${name}</div>
      <div class="lv-plans">${Object.entries(list).map(([v,title])=>{
        const active=(t.strategy?.[key]||defaultKey)===v;
        return `<button class="lv-chip ${active?'lv-active':''}" data-act="live-tactic" data-k="${key}" data-v="${v}" aria-pressed="${active}">${esc(title)}</button>`;
      }).join('')}</div>`;
    const jump={best:'Meilleur sauteur'};
    for(const [key,i] of [['short',3],['middle',4],['deep',7]]){
      jump[key]=Sport.target[key]+' · '+shortName(t.lineup[i]);
    }
    return options('defense','Défense',Sport.defense,'slide')+
      options('conquest','Conquête',Sport.conquest,'balanced')+
      options('target','Lancer en touche',jump,'best');
  }
  function tactics(m){
    const t=own(m), other=opponent(m);
    if(selected>=0)return bench(m);
    const fatigue=t.lineup.slice(0,15).filter(usable).sort((a,b)=>a.energy-b.energy)[0];
    const weather={'Vent fort':'Les rafales compliquent le jeu au pied et les tirs au but.','Pluie':'Privilégiez les avants ou l’occupation. Les passes au large et après contact sont plus risquées.'};
    const advice= t.intensity==='high'?'Le rythme élevé use vos joueurs et augmente le risque de faute.':
      t.intensity==='low'?'Un rythme modéré préserve les organismes et limite les fautes.':'Gardez un œil sur l’énergie de votre première ligne.';
    return `<section class="panel lv-right">
      <div class="lv-heading">${icon('sliders-horizontal')} Consignes</div>
      <div class="lv-options">
        <div class="lv-mini">Plan de jeu</div>
        <div class="lv-plans">${Object.entries(PLANS).map(([v,name])=>`<button class="lv-chip ${v===t.tactic?'lv-active':''}" data-act="live-plan" data-v="${v}" aria-pressed="${v===t.tactic}">${name}</button>`).join('')}</div>
        <p>${hints[t.tactic]}</p>
        <div class="lv-mini">Discipline dans les rucks</div>
        <div class="lv-intensity" role="group" aria-label="Discipline dans les rucks">${Object.entries(MatchPlan.disciplines).map(([v,name])=>{
          const active=MatchPlan.discipline(t.strategy)===v;
          return `<button class="lv-chip ${active?'lv-active':''}" data-act="live-discipline" data-v="${v}" aria-pressed="${active}">${name}</button>`;
        }).join('')}</div>
        <p>Pénalités concédées · ${m.stats.penalties[side(m)]}<br>Ballons récupérés · ${m.stats.turnovers[side(m)]}<br>${MatchPlan.disciplineTip(t.strategy,t.intensity)}</p>
        ${Direct.tactics(t)}
        <div class="lv-mini">Intensité</div>
        <div class="lv-intensity">${Object.entries(INTENSITY).map(([v,name])=>`<button class="lv-chip ${v===t.intensity?'lv-active':''}" data-act="live-intensity" data-v="${v}" aria-pressed="${v===t.intensity}">${name}</button>`).join('')}</div>
        <p>${advice}</p>
        ${Generations.influence(t)?'<div class="lv-note"><b>Bonus collectif actif</b><span>Un joueur à 100 renforce votre XV tant qu’il est sur le terrain.</span></div>':''}
        <div class="lv-note"><b>Plan adverse · ${PLANS[other.tactic]}</b>
          <span>Défense · ${Sport.defense[other.strategy?.defense||'slide']}</span>
          <span>${weather[m.weather]||'Conditions favorables au jeu à la main.'}</span>
        </div>
        ${instructions(t)}
        ${fatigue&&t.subs<8?`<button class="lv-tired" data-act="live-select" data-i="${t.lineup.indexOf(fatigue)}"><span>Énergie la plus basse</span>
          <strong>${esc(fatigue.name)} · ${Math.round(fatigue.energy)} %</strong>
          ${icon('arrow-left-right',17)}</button>`:''}
      </div>
    </section>`;
  }
  function view(m,isArchive=false){
    if(!isArchive && current!==m){
      stop(); current=m; selected=-1; statsOpen=false; highlights=false;ladder=false;
    }
    return `<div class="lv-root ${isArchive?'lv-archive':''}">
      ${header(m,isArchive)}
      ${isArchive?'':Direct.multiplex(m,ladder)}
      ${!isArchive&&!m.done&&m.pauseReason?`<div class="dr-stop" role="status">${icon('bell',16)} ${esc(m.pauseReason)}</div>`:''}
      ${isArchive?'':controls(m)}
      ${isArchive||m.done||m.suggestion||m.decision?'':Direct.coverPanel(own(m))}
      <div class="lv-grid ${m.done?'lv-done':''}">${log(m,isArchive)}${center(m)}${m.done?'':tactics(m)}</div>
    </div>`;
  }
  function draw(){
    const scroll=document.querySelector('.lv-options')?.scrollTop||0;
    render();
    const options=document.querySelector('.lv-options');
    if(options)options.scrollTop=scroll;
  }
  function step(m){
    const before=m.minute,idx=m.events.length;
    Match.step(m,true);
    const changed=Direct.update(s,m,before);
    const card=m.events.slice(idx).some(e=>e.side===side(m)&&e.type==='yellow');
    if(m.done||m.decision||m.suggestion||card||changed||[40,80,90].includes(m.minute))stop();
    save();draw();
    if(m.decision||m.suggestion)document.querySelector('.lv-decision')?.scrollIntoView({block:'nearest'});
  }
  function play(m){
    stop();
    timer=setTimeout(()=>{
      if(m!==s.live||m.done){stop();return;}
      play(m); step(m);
    },2400/speed);
  }
  function action(act,d={}){
    if(!act.startsWith('live-'))return false;
    const m=s.live;
    if(!m)return true;
    if(act==='live-exit' && m.done){
      stop();current=null;Sim.tick(s);save();go('home');return true;
    }
    if(act==='live-filter'){highlights=!highlights;draw();return true;}
    if(act==='live-table'){ladder=!ladder;draw();return true}
    if(m.done)return true;
    const t=own(m), i=Number(d.i);
    if(m.suggestion&&act!=='live-finish'){
      if(['live-accept','live-refuse'].includes(act)){
        MatchPlan.respond(m,act==='live-accept');
        MatchPlan.check(m,true);selected=-1;save();draw();
      }else toast('Validez ou refusez le changement proposé.');
      return true;
    }
    if(m.decision&&act==='live-decide'){
      if(Match.decide(m,d.v)){MatchPlan.check(m,true);save();draw()}
      return true;
    }
    if(m.decision&&!['live-finish','live-pitch','live-stats'].includes(act)){
      document.querySelector('.lv-decision')?.scrollIntoView({block:'nearest'});
      toast('Choisissez d’abord comment jouer la pénalité.');return true;
    }
    if(['live-step','live-play','live-finish'].includes(act))selected=-1;
    switch(act){
      case 'live-watch':stop();selected=-1;draw();Direct.watchMenu(m);return true;
      case 'live-forward':stop();Direct.forward(m);save();draw();return true;
      case 'live-fifty':t.strategy??={};t.strategy.fifty=!t.strategy.fifty;save();break;
      case 'live-call':
        if(i===0||t.strategy?.calls?.some(c=>c.id===i)){t.strategy.call=i;save()}
        break;
      case 'live-cover':
        if(Direct.cover(t,d.v))save();
        break;
      case 'live-step':stop();step(m);return true;
      case 'live-play':if(timer===null)play(m);else stop();break;
      case 'live-speed':speed=speed===4?1:speed*2;if(timer!==null)play(m);break;
      case 'live-finish':stop();Match.auto(m,side(m));Match.finish(m);save();break;
      case 'live-discipline':
        if(Object.hasOwn(MatchPlan.disciplines,d.v)){
          (t.strategy??={}).discipline=d.v;save();
        }
        break;
      case 'live-tactic':
        if(['defense','conquest','target'].includes(d.k)&&Object.hasOwn(Sport[d.k],d.v)){
          (t.strategy??={})[d.k]=d.v;save();
        }
        break;
      case 'live-plan':
      case 'live-intensity':
        if(Match.change(m,side(m),act==='live-plan'?d.v:t.tactic,act==='live-intensity'?d.v:t.intensity))save();
        break;
      case 'live-pitch':
      case 'live-stats':statsOpen=act==='live-stats';selected=-1;break;
      case 'live-cancel':selected=-1;break;
      case 'live-select':
        if(!(i>=0 && i<15 && usable(t.lineup[i]) && t.subs<8))return true;
        stop();statsOpen=false;selected=selected===i?-1:i;break;
      case 'live-sub':
        if(Match.sub(m,side(m),selected,i)){selected=-1;save();}
        else toast('Ce changement est impossible.');
        break;
      default:return false;
    }
    if(['live-select','live-cancel','live-sub'].includes(act))render();else draw();
    if(['live-select','live-cancel','live-sub'].includes(act))
      document.querySelector(selected<0?'.lv-center':'.lv-right')?.scrollIntoView({block:'nearest'});
    return true;
  }
  return {view,action,stop};
})();
