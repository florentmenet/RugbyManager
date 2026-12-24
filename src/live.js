/* Le match est entièrement contenu dans s.live. Seuls les choix de présentation
   et le minuteur restent locaux à cet écran. Une partie chargée reprend en pause. */
const Live = (() => {
  'use strict';
  let timer = null, current = null, speed = 1, selected = -1, statsOpen = false, highlights = false;
  const side = m => Number(m.away.id === s.id);
  const own = m => side(m) ? m.away : m.home;
  const opponent = m => side(m) ? m.home : m.away;
  const teams = m => [m.home, m.away].map(t => s.teams[t.id] || t);
  const usable = p => p && !p.red && !p.yellowUntil && !p.out;
  const score = pair => pair.join(' – ');
  const number = n => String(n).padStart(2, '0');
  const shortName = p => p.name.trim().replace(/^\S+\s+/, '');
  const shirt = (c, fallback) => /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
  const eventLabels = {
    try:'Essai', conversion:'Transformation', drop:'Drop', penalty:'Pénalité', miss:'Échec au pied',
    sub:'Changement', yellow:'Carton jaune', red:'Carton rouge', return:'Retour en jeu',
    tackle:'Récupération', break:'Percée', scrum:'Mêlée', lineout:'Touche', extra:'Prolongation', shootout:'Tirs au but'
  };
  const hints = {
    balanced:'Alternez le jeu au près et les passes au large pour contenir les relances adverses.',
    power:'Sollicitez le pack pour garder le ballon et contrer le jeu au pied. Les avants fatiguent plus vite.',
    wide:'Écartez vers les ailes pour contourner un pack puissant. La pluie rend les passes plus risquées.',
    kick:'Repoussez la ligne adverse au pied et économisez votre énergie. Vous concéderez un peu de possession.',
    offload:'Cherchez la continuité après contact. Les percées sont plus fréquentes, les pertes de balle aussi.'
  };
  function stop(){
    clearTimeout(timer);
    timer = null;
  }
  function stage(m, archive){
    const t = teams(m)[0];
    const f = !archive && Sim.next(s);
    const round = f && (f.stage === 'Saison régulière' ? 'Journée '+f.round : f.stage);
    return esc([LEAGUES[t.league],round].filter(Boolean).join('  ·  '));
  }
  function header(m, archive){
    const clubs = teams(m);
    const fixture = clubs.map((t,i) => `<div class="lv-club">${badge(t,76)}
      <div><strong>${esc(t.short || t.name)}</strong><small>${i ? 'Extérieur' : 'Domicile'}</small></div></div>`);
    const kicks = m.shootout || m.events.find(e=>e.type==='shootout');
    const extra = m.minute > 80 || m.events.some(e=>e.minute>80 || e.type==='extra') || kicks;
    const winner = kicks ? (m.shootout ? +(kicks[1]>kicks[0]) : kicks.side) :
      m.score[0]===m.score[1] ? -1 : +(m.score[1]>m.score[0]);
    const result = winner === -1 ? 'Match nul' : winner === side(m) ? 'Victoire' : 'Défaite';
    const phase = m.done ? result : timer!==null ? (m.minute>=80 ? 'Prolongation' : 'En direct') :
      m.minute===40 ? 'Mi-temps' : m.minute>=80 ? 'Prolongation' : m.minute ? 'En pause' : 'Avant-match';
    const time = m.done ? (extra ? '100′' : '80′') : number(m.minute)+'′';
    const half = m.events.filter(e=>e.minute<=40 && e.points).at(-1)?.score || [0,0];
    return `<section class="lv-hero panel">
      <div class="lv-meta"><b>${stage(m,archive)}</b><span>${icon('map-pin',14)} ${esc(clubs[0].stadium)}</span><span>${icon('cloud',15)} ${esc(m.weather)}</span></div>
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
    if(m.done)return `<div class="lv-controls"><strong>${icon('trophy',17)} Bilan de la rencontre</strong>
      <button class="btn primary" data-act="live-exit">Retour au bureau ${icon('arrow-right',16)}</button></div>`;
    const playing=timer!==null;
    const label=playing?'Pause':m.minute===0?'Coup d’envoi':m.minute===40?'Seconde période':m.minute===80?'Prolongation':'Reprendre';
    return `<div class="lv-controls">
      <div class="lv-commands">
        <button class="btn primary" data-act="live-play">${icon(playing?'pause':'play',16)}${label}</button>
        <button class="btn" data-act="live-step" title="Avancer de cinq minutes et mettre en pause">${icon('fast-forward',16)} +5 min</button>
        <button class="btn" data-act="live-speed" title="Changer la vitesse de lecture">×${speed}</button>
      </div>
      <span class="lv-tip">${m.minute===40&&!playing?'Ajustez vos consignes avant la reprise.':m.minute<40?'Pause automatique à la mi-temps.':m.minute>=80?'Deux périodes de dix minutes.':'Vous pouvez intervenir à tout moment.'}</span>
      <button class="btn" data-act="live-finish" title="Confier les changements restants à votre adjoint et terminer le match">${icon('skip-forward',16)} Simuler la fin</button>
    </div>`;
  }
  function log(m, archive){
    const clubs=teams(m);
    const entries = m.events.filter(e=>archive || !highlights || e.points || ['yellow','red','extra','shootout'].includes(e.type)).reverse();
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
  function stats(m){
    const st=m.stats,clubs=teams(m);
    const lines=[
      ['Possession','possession',' %'], ['Occupation','territory',' %'], ['Mètres gagnés','metres'],
      ['Essais','tries'], ['Transformations','conversions'], ['Pénalités réussies','kicks'], ['Drops','drops'],
      ['Plaquages','tackles'], ['Ballons récupérés','turnovers'], ['Mêlées gagnées','scrumsWon','','scrums'],
      ['Touches gagnées','lineoutsWon','','lineouts'], ['Pénalités concédées','penalties'], ['Cartons jaunes','yellow'], ['Cartons rouges','red']
    ];
    return `<div class="lv-stats">
      <div class="lv-stat-teams"><span>${badge(clubs[0],23)} ${esc(clubs[0].abbr)}</span><span>${esc(clubs[1].abbr)} ${badge(clubs[1],23)}</span></div>
      ${lines.map(([label,key,unit='',total])=>{
        const pair=key==='tries'?m.tries:st[key], sum=pair[0]+pair[1];
        const value=i=>pair[i]+unit+(total?'/'+st[total][i]:'');
        return `<div class="lv-stat"><b>${value(0)}</b><span>${label}</span><b>${value(1)}</b></div>
          <div class="lv-meter ${sum?'':'lv-blank'}"><i style="width:${sum?100*pair[0]/sum:0}%"></i></div>`;
      }).join('')}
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
        title="${esc(p.name)} · ${esc(POS[p.pos])} · ${card||energy+' % d’énergie'}" ${usable(p)&&t.subs<8?'':'disabled'}>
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
      .sort((a,b)=>Number(b.p.pos===pos)-Number(a.p.pos===pos)||b.p.rating-a.p.rating);
    return `<section class="panel lv-right">
      <div class="lv-heading">${icon('arrow-left-right')} Remplacement <button class="lv-chip" data-act="live-cancel" aria-label="Annuler">${icon('x',15)}</button></div>
      <div class="lv-options">
        <div class="lv-note"><b>Sortie · N° ${selected+1} · ${esc(POS[pos])}</b>
          <strong>${esc(off.name)}</strong>
          <span>Niv. ${off.rating} · Énergie ${Math.round(off.energy)} %</span>
        </div>
        <div class="lv-mini">Choisir le remplaçant</div>
        ${reserves.map(({p,i})=>`<button class="lv-reserve" data-act="live-sub" data-i="${i}">
          <b>${i+1}</b><span>${esc(p.name)}<small class="${pos===p.pos?'lv-good':''}">${esc(POS[p.pos])} · Énergie ${Math.round(p.energy)} %</small></span><b>${p.rating}</b>
        </button>`).join('')}
        <p>En vert, les spécialistes du poste. Un changement est définitif.</p>
        <button class="btn" data-act="live-cancel">Annuler</button>
      </div>
    </section>`;
  }
  function tactics(m){
    const t=own(m), other=opponent(m);
    if(selected>=0)return bench(m);
    const fatigue=t.lineup.slice(0,15).filter(usable).sort((a,b)=>a.energy-b.energy)[0];
    const weather={'Vent fort':'Les rafales compliquent les tirs au but.','Pluie':'Attention aux passes après contact sur ce terrain glissant.'};
    const advice= t.intensity==='high'?'Le rythme élevé use vos joueurs et augmente le risque de faute.':
      t.intensity==='low'?'Un rythme modéré préserve les organismes et limite les fautes.':'Gardez un œil sur l’énergie de votre première ligne.';
    return `<section class="panel lv-right">
      <div class="lv-heading">${icon('sliders-horizontal')} Consignes</div>
      <div class="lv-options">
        <div class="lv-mini">Plan de jeu</div>
        <div class="lv-plans">${Object.entries(PLANS).map(([v,name])=>`<button class="lv-chip ${v===t.tactic?'lv-active':''}" data-act="live-plan" data-v="${v}" aria-pressed="${v===t.tactic}">${name}</button>`).join('')}</div>
        <p>${hints[t.tactic]}</p>
        <div class="lv-mini">Intensité</div>
        <div class="lv-intensity">${Object.entries(INTENSITY).map(([v,name])=>`<button class="lv-chip ${v===t.intensity?'lv-active':''}" data-act="live-intensity" data-v="${v}" aria-pressed="${v===t.intensity}">${name}</button>`).join('')}</div>
        <p>${advice}</p>
        <div class="lv-note"><b>Plan adverse · ${PLANS[other.tactic]}</b>
          <span>${weather[m.weather]||'Conditions favorables au jeu à la main.'}</span>
        </div>
        ${fatigue&&t.subs<8?`<button class="lv-tired" data-act="live-select" data-i="${t.lineup.indexOf(fatigue)}"><span>Énergie la plus basse</span>
          <strong>${esc(fatigue.name)} · ${Math.round(fatigue.energy)} %</strong>
          ${icon('arrow-left-right',17)}</button>`:''}
      </div>
    </section>`;
  }
  function view(m,isArchive=false){
    if(!isArchive && current!==m){
      stop(); current=m; selected=-1; statsOpen=false; highlights=false;
    }
    return `<div class="lv-root ${isArchive?'lv-archive':''}">
      ${header(m,isArchive)}
      ${isArchive?'':controls(m)}
      <div class="lv-grid ${m.done?'lv-done':''}">${log(m,isArchive)}${center(m)}${m.done?'':tactics(m)}</div>
    </div>`;
  }
  function step(m){
    Match.step(m);
    if(m.done||[40,80,90].includes(m.minute))stop();
    save();render();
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
    if(act==='live-filter'){highlights=!highlights;render();return true;}
    if(m.done)return true;
    const t=own(m), i=Number(d.i);
    if(['live-step','live-play','live-finish'].includes(act))selected=-1;
    switch(act){
      case 'live-step':stop();step(m);return true;
      case 'live-play':if(timer===null)play(m);else stop();break;
      case 'live-speed':speed=speed===4?1:speed*2;if(timer!==null)play(m);break;
      case 'live-finish':stop();Match.auto(m,side(m));Match.finish(m);save();break;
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
    render();
    if(['live-select','live-cancel','live-sub'].includes(act))
      document.querySelector(selected<0?'.lv-center':'.lv-right')?.scrollIntoView({block:'nearest'});
    return true;
  }
  return {view,action,stop};
})();
