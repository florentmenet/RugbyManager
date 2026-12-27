/* Feuille de match. Seules la sélection en cours et la vue du banc sont
   temporaires. Le XV, les rôles et les consignes vivent dans la carrière. */
const Lineup = (() => {
  'use strict';
  let selected = '', tab = 'bench', game, week;
  const spots = [
    [26,13],[50,13],[74,13],
    [38,27],[62,27],
    [15,36],[85,36],[50,41],
    [35,55],[65,55],
    [14,65],[38,70],[62,70],[86,65],[50,85]
  ];
  const plans = {
    balanced:'Alternez le jeu au près et les passes au large.',
    power:'Gardez le ballon dans le pack. Vos avants se fatiguent plus vite.',
    wide:'Écartez le jeu pour déborder la défense. Attention aux pertes de balle.',
    kick:'Gagnez du terrain au pied, quitte à rendre le ballon.',
    offload:'Libérez le ballon après contact. Plus de percées et de risques.',
    pick:'Avancez au ras des rucks et sécurisez les sorties grâce aux gratteurs.',
    maul:'Construisez vos attaques sur les touches et les ballons portés.'
  };
  const workloads = {
    balanced:'Travail collectif et récupération équilibrés.',
    physical:'Progression accélérée, récupération plus lente.',
    skills:'Accent sur la progression technique de l’effectif.',
    rest:'Les joueurs récupèrent plus vite et progressent moins.',
    youth:'Progression accélérée jusqu’à 23 ans, ralentie ensuite.'
  };
  const short = {PR:'Pilier',HK:'Talonneur',LK:'2ᵉ ligne',BR:'3ᵉ ligne',SH:'Mêlée',FH:'Ouverture',CE:'Centre',WG:'Ailier',FB:'Arrière'};
  // Sur les étiquettes, écarter les prénoms intermédiaires les plus longs
  // tout en conservant les particules et les patronymes doubles hispaniques.
  function surname(p) {
    const family=p.name.slice(p.name.indexOf(' ')+1);
    if(family.length<14 || !family.includes(' '))return family;
    const words=family.split(' ');
    if(['ESP','ARG','URU','CHI'].includes(p.nat))return words.slice(-2).join(' ');
    const start=words.findIndex(w=>/^(de|du|des|da|del|le|la|van|von|ter)$/i.test(w));
    return words.slice(start===-1?-1:start).join(' ');
  }
  const energy = p => p.fitness<65?'#ff8b87':p.fitness<84?'#ffcb71':'var(--mint)';
  const wrong = (p,i) => i>=0 && i<15 && p.pos!==KIT[i] && p.previousPos!==KIT[i];
  const out = p => !p || !!p.injury;
  const label = (p,i) => [
    i>=0?'N° '+(i+1):'Réserve', p.name, POS[p.pos], 'Niveau '+p.rating,
    'Condition '+p.fitness+' %', wrong(p,i)?'Hors poste · '+POS[KIT[i]]+' attendu':'',
    p.id===s.captain?'Capitaine':'', p.id===s.kicker?'Buteur':'',
    p.injury?'Indisponible '+p.injury+' sem.':''
  ].filter(Boolean).join(' · ');
  function shirt(team,n) {
    const color = (v,base) => /^#[0-9a-f]{6}$/i.test(v)?v:base;
    const a=color(team.color,'#315ea5'), b=color(team.second,'#ffffff');
    const ink=[299,587,114].reduce((r,k,i)=>r+k*parseInt(a.slice(1+i*2,3+i*2),16),0)>149000?'#111625':'#fff';
    return `<svg class="lu-shirt" viewBox="0 0 64 58" aria-hidden="true">
      <path d="M23 3 12 6 2 22l11 6 4-6-1 32q16 4 32 0l-1-32 4 6 11-6L52 6 41 3q-9 5-18 0Z" fill="${a}" stroke="#fff" stroke-opacity=".6" stroke-width="1.15" stroke-linejoin="round"/>
      <path fill="${b}" d="M23 3 12 6l-9.8 16 11 6 4-6L14 12l9-5zm18 0 11 3 9.8 16-11 6-4-6 3.2-10-9-5z"/>
      <path fill="${a}" d="M4.6 18 15 23.8l1-1.6L6 16zm54.8 0L49 23.8l-1-1.6L58 16z"/>
      <path fill="#fff" opacity=".17" d="M12 6 23 3q9 5 18 0l11 3-3.5 6-10-3-7 4L24 9l-9 3z"/>
      <path fill="#060815" opacity=".24" d="M17 22 14 12l7 8v28l-5 5zm30 0 3-10-7 8v28l5 5zM16 50q16 3 32 0v4q-16 4-32 0z"/>
      <path d="M23 3q9 5 18 0-2 8-9 8T23 3Z" fill="${b}"/>
      <path d="M25 4q7 3 14 0-7 7-14 0Z" fill="#121724" opacity=".76"/>
      <text x="32" y="40" text-anchor="middle" fill="${ink}" style="font:700 26px Barlow,Impact,sans-serif;letter-spacing:-.7px">${n}</text>
    </svg>`;
  }
  function pitch() {
    // Les deux en-buts encadrent les 100 m de jeu. Marquage au sol à 5,
    // 10 et 22 m, couloirs de touche, point médian et poteaux.
    const dashes = [130,410,590,870].map(y=>
      `<path d="M30 ${y}H770" stroke-dasharray="44 31"/>`).join('');
    const marks = [[265,'22'],[500,'50'],[735,'22']].map(([y,n])=>
      `<text x="58" y="${y-8}">${n}</text><text x="742" y="${y-8}">${n}</text>`).join('');
    const goals = [0,180].map(a=>`<g transform="rotate(${a} 400 500)">
      <path d="M371 85l10-55m48 55 10-55m-63 25h58" stroke="#031e1b" stroke-width="5" opacity=".36"/>
      <path d="M371 85V30m58 55V30m-58 25h58" stroke="white" stroke-width="4" stroke-linecap="round"/>
      <path d="M371 85V76m58 9V76" stroke="#172c3c" stroke-width="8"/>
    </g>`).join('');
    return `<svg class="lu-lines" viewBox="0 0 800 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="lu-grass" width="800" height="166" patternUnits="userSpaceOnUse" y="85">
        <rect width="800" height="83" fill="#02211c" opacity=".1"/></pattern>
        <filter id="lu-grain"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" stitchTiles="stitch"/></filter>
      </defs>
      <rect x="30" y="85" width="740" height="830" fill="url(#lu-grass)"/>
      <path fill="#062c29" opacity=".42" d="M30 21H770V85H30ZM30 915H770V979H30Z"/>
      <rect width="800" height="1000" opacity=".13" filter="url(#lu-grain)"/>
      <g stroke="#ceffe6" stroke-width="2.1" stroke-opacity=".54" fill="none">
        <rect x="30" y="21" width="740" height="958"/>
        <path d="M30 85H770M30 265H770M30 500H770M30 735H770M30 915H770M400 487v26"/>
        <g opacity=".65">${dashes}
          <path d="M83 85V915M717 85V915M188 85V915M612 85V915" stroke-dasharray="35 44"/>
        </g>
      </g>
      <g text-anchor="middle" style="font:700 26px Barlow,sans-serif;fill:#d9ffed;opacity:.6">${marks}</g>
      ${goals}
    </svg>`;
  }
  function token(p,i,team) {
    const [x,y]=spots[i], title=esc(label(p,i));
    const fit=selected && selected!==p.id && s.players[selected].pos===KIT[i];
    return `<button type="button" class="lu-token ${fit?'lu-fit':''} ${wrong(p,i)?'lu-wrong':''}"
        data-act="lu-pick" data-id="${p.id}" style="left:${x}%;top:${y}%;--lu-energy:${energy(p)}"
        aria-label="${title}" title="${title}" aria-pressed="${selected===p.id}">
      <span class="lu-kit">
        ${shirt(team,i+1)}
        <span class="lu-grade">${p.rating}</span>
        <span class="lu-badges">${p.id===s.captain?'<b>C</b>':''}${p.id===s.kicker?'<b class="lu-kicker">B</b>':''}</span>
      </span>
      <span class="lu-name ${surname(p).length>=15?'lu-long':''}">${wrong(p,i)?'! ':''}${esc(surname(p))}<i style="width:${p.fitness}%"></i></span>
    </button>`;
  }
  function profile(p) {
    return `<button type="button" class="lu-profile" data-act="player" data-id="${p.id}" title="Fiche de ${esc(p.name)}" aria-label="Fiche de ${esc(p.name)}">${icon('user-round',15)}</button>`;
  }
  function hint(xv) {
    const count=xv.filter(wrong).length;
    if(!selected)return `<span>${icon('arrow-left-right',16)} Choisissez deux joueurs à échanger.</span>${count?`<strong>${count} hors poste</strong>`:''}`;
    const p=s.players[selected];
    return `<span aria-live="polite">${icon('arrow-left-right',16)} <b>${esc(p.name)}</b> · ${short[p.pos]} · ${p.fitness} %</span>
      <span>${profile(p)}<button type="button" class="lu-profile" data-act="lu-clear" title="Annuler" aria-label="Annuler">${icon('x',16)}</button></span>`;
  }
  function row(p,i) {
    const title=esc(label(p,i)), pick=s.players[selected];
    const fit=pick && pick.id!==p.id && p.pos===(Sport.slots(s)[s.line.indexOf(selected)]||pick.pos) && !out(p);
    return `<div class="lu-line">
      <button type="button" data-act="lu-pick" data-id="${p.id}" class="lu-player ${fit?'lu-fit':''}" title="${title}" aria-label="${title}"
         aria-pressed="${selected===p.id}" ${out(p)?'disabled':''}>
        <b>${i===-1?'–':i+1}</b><span>${esc(p.name.slice(0,1)+'. '+surname(p))}</span>
        <small>${short[p.pos]}</small><small style="color:${out(p)?'#ff8b87':energy(p)}">${out(p)?p.injury+' sem.':p.fitness+' %'}</small><strong>${p.rating}</strong>
      </button>${profile(p)}
    </div>`;
  }
  function reserves(squad) {
    const bench=s.line.slice(15).map(id=>s.players[id]);
    const rest=squad.filter(p=>!s.line.includes(p.id)).sort((a,b)=>a.injury-b.injury||b.rating-a.rating);
    return `<section class="panel lu-bench">
      <div class="lu-tabs">
        ${[['bench','Banc',bench],['rest','Réserves',rest]].map(([key,title,list])=>`
          <button type="button" aria-pressed="${tab===key}" data-act="lu-tab" data-tab="${key}">${title} <small>${list.length}</small></button>`).join('')}
        <button type="button" data-act="lu-squad" title="Voir l’effectif" aria-label="Voir l’effectif">${icon('users',17)}</button>
      </div>
      <div class="lu-legend"><span>N°</span><span>Joueur</span><span>Poste</span><span>Cond.</span><span>Niv.</span></div>
      <div class="lu-list">${(tab==='bench'?bench:rest).map((p,i)=>row(p,tab==='bench'?i+15:-1)).join('')||'<div class="lu-empty">Aucun joueur en réserve.</div>'}</div>
    </section>`;
  }
  function control(label,key,options,tip='') {
    return `<label class="lu-control">${label}
      <select id="lu-${key}" data-lu="${key}" title="${esc(tip||label)}">
        ${Object.entries(options).map(([v,text])=>`<option value="${v}" ${s[key]===v?'selected':''}>${esc(text)}</option>`).join('')}
      </select></label>`;
  }
  function option(label,key,options){
    const strategy=Sport.strategy(s,s.id);
    return `<label class="lu-control">${label}<select id="lu-${key}" data-lu="${key}">${opt(options,strategy[key])}</select></label>`;
  }
  function strategyControls(xv){
    const target=(i,name)=>name+' · '+surname(xv[i]);
    const jump={best:'Meilleur sauteur',short:target(3,'Avant'),middle:target(4,'Milieu'),deep:target(7,'Fond')};
    const n=s.line.slice(15).filter(k=>['PR','HK','LK','BR'].includes(s.players[k].pos)).length;
    return `<details class="lu-extra" ${showExtra?'open':''}>
      <summary>Défense, conquête et banc <span>${n} + ${8-n}</span></summary>
      <div>
      ${option('Défense','defense',Sport.defense)}
      ${option('Conquête','conquest',Sport.conquest)}
      ${option('En touche','target',jump)}
      <div class="lu-tip">Le premier bloc sécurise le lancer. Le fond de touche ouvre plus d’espaces en cas de réussite.</div>
      <div class="lu-control">Banc
        <div class="lu-speeds">${[5,6,7].map(count=>`<button type="button" data-act="lu-bench" data-n="${count}" aria-pressed="${count===n}" title="${count} avants et ${8-count} arrières">${count} + ${8-count}</button>`).join('')}</div>
      </div>
      <div class="lu-tip">Les boutons recomposent uniquement le banc. Le premier chiffre indique le nombre d’avants.</div>
      </div>
    </details>`;
  }
  let showExtra=false;
  function tactics(xv) {
    const names=Object.fromEntries(xv.map((p,i)=>[p.id,(i+1)+' · '+p.name.slice(0,1)+'. '+surname(p)]));
    return `<section class="panel lu-plan">
      <div class="lu-plan-title">${icon('clipboard-list',18)} Plan de jeu</div>
      ${control('Tactique','tactic',PLANS,plans[s.tactic])}
      <div class="lu-tip">${plans[s.tactic]}</div>
      <div class="lu-control">Intensité
        <div class="lu-speeds">${Object.entries(INTENSITY).map(([key,text])=>
        `<button type="button" data-act="lu-intensity" data-value="${key}" aria-pressed="${s.intensity===key}" title="${({low:'Économisez vos forces et limitez les fautes.',normal:'Rythme et dépense physique standards.',high:'Plus de rythme, de fatigue et de fautes.'})[key]}">${text}</button>`).join('')}</div>
      </div>
      ${control('Entraînement','training',TRAIN,workloads[s.training])}
      <div class="lu-roles">${control('Capitaine','captain',names)}${control('Buteur','kicker',names)}</div>
      ${strategyControls(xv)}
    </section>`;
  }
  function view() {
    const squad=Sim.squad(s), team=Sim.team(s);
    if(game!==s || week!==s.week){selected='';tab='bench';game=s;week=s.week;}
    if(selected && !squad.some(p=>p.id===selected&&!out(p)))selected='';
    const xv=s.line.slice(0,15).map(id=>s.players[id]);
    const avg=key=>Math.round(xv.reduce((sum,p)=>sum+p[key],0)/(xv.length||1));
    return `<div class="lu-screen">
      <div class="lu-layout">
        <section class="panel lu-main">
          <div class="lu-top">
            <div class="lu-heading">XV de départ</div>
            <div class="lu-averages"><span>Niveau <b>${avg('rating')}</b></span><span>Condition <b>${avg('fitness')} %</b></span></div>
            <button type="button" class="btn primary lu-auto" data-act="lu-auto" title="Choisir les 23 joueurs, le capitaine et le buteur">${icon('wand-sparkles',16)} Optimiser</button>
          </div>
          <div class="lu-pitch">${pitch()}${xv.map((p,i)=>token(p,i,team)).join('')}</div>
          <div class="lu-hint">${hint(xv)}</div>
        </section>
        ${tactics(xv)}${reserves(squad)}
      </div>
    </div>`;
  }
  function update(persist=false,resetScroll=false) {
    showExtra=typeof document!=='undefined'&&document.querySelector('.lu-extra')?.open;
    const list=typeof document!=='undefined' && document.querySelector('.lu-list');
    const offset=list?.scrollTop||0;
    const active=list && document.activeElement;
    const controls=active?.id?.startsWith('lu-')?'#'+active.id:
      active?.dataset?.act?.startsWith('lu-')?'[data-act="'+active.dataset.act+'"]':'';
    const focus=controls?Array.from(document.querySelectorAll(controls)).indexOf(active):-1;
    if(persist)save();
    render();
    if(focus>=0)document.querySelectorAll(controls)[focus]?.focus({preventScroll:true});
    if(list&&!resetScroll){
      const next=document.querySelector('.lu-list');
      if(next)next.scrollTop=offset;
    }
  }
  function swap(id) {
    const active=Sim.squad(s).filter(p=>!out(p)).map(p=>p.id);
    if(!active.includes(id))return;
    if(!active.includes(selected)||selected===id){
      selected=selected===id?'':id;
      update();return;
    }
    const a=s.line.indexOf(selected), b=s.line.indexOf(id);
    if(a<0&&b<0){
      selected=id;
      update();toast('Choisissez maintenant un joueur du XV ou du banc.');return;
    }
    const outgoing=s.players[selected],incoming=s.players[id];
    if(a>=0)s.line[a]=id;
    if(b>=0)s.line[b]=selected;
    selected='';
    Sim.plan(s);
    update(true);
    const warning=wrong(incoming,a)?incoming:wrong(outgoing,b)?outgoing:null;
    toast(warning?warning.name+' joue hors de son poste.':surname(outgoing)+' ↔ '+surname(incoming));
  }
  function action(action,d) {
    switch(action){
      case 'lu-squad': selected='';go('squad');break;
      case 'lu-pick': swap(d.id);break;
      case 'lu-clear': selected='';update();break;
      case 'lu-bench': {
        const n=+d.n;
        if(![5,6,7].includes(n))break;
        (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),bench:n};
        const ok=Sport.arrange(s);selected='';tab='bench';update(true,true);
        toast(ok?'Banc composé avec '+n+' avants et '+(8-n)+' arrière'+(n===7?'':'s')+'.':'Joueurs manquants. Vérifiez la couverture des postes du banc.');
        break;
      }
      case 'lu-auto':
        Sim.plan(s,true);Sport.arrange(s);selected='';tab='bench';update(true,true);
        toast('Composition optimisée selon les postes, la condition et la forme.');break;
      case 'lu-tab': tab=d.tab==='rest'?'rest':'bench';update(false,true);break;
      case 'lu-intensity':
        if(Object.hasOwn(INTENSITY,d.value)){s.intensity=d.value;update(true);}
        break;
      default:return false;
    }
    return true;
  }
  function change(target) {
    const key=target.dataset?.lu, value=target.value;
    if(!key)return false;
    if(['defense','conquest','target'].includes(key)&&Object.hasOwn(Sport[key],value)){
      (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),[key]:value};
      update(true);return true;
    }
    const valid=key==='captain'||key==='kicker'
      ? s.line.slice(0,15).includes(value)
      : key==='tactic' && Object.hasOwn(PLANS,value) || key==='training' && Object.hasOwn(TRAIN,value);
    if(!valid)return false;
    s[key]=value;
    update(true);
    if(key==='training')toast(workloads[value]);
    return true;
  }
  return {view,action,change};
})();
