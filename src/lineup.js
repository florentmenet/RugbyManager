const Lineup = (() => {
  'use strict';
  let selected='',query='',game,scope='',undo=[],duelIds=[],edit;
  const front=p=>['PR','HK','LK','BR'].includes(p.pos);
  const spots = [
    [26,10],[50,10],[74,10],
    [38,26],[62,26],
    [21,42],[79,42],[50,42],
    [37,58],[63,58],
    [14,74],[38,74],[62,74],[86,74],[50,90]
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
  const short = {PR:'Pilier',HK:'Talonneur',LK:'2ᵉ ligne',BR:'3ᵉ ligne',SH:'Mêlée',FH:'Ouverture',CE:'Centre',WG:'Ailier',FB:'Arrière'};
  const positions=p=>Positions.all(p).map(k=>short[k]).join(' / ');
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
  const wrong = (p,i) => i>=0 && i<15 && !Positions.canPlay(p,KIT[i]);
  const out = p => !p || !!p.injury;
  const label = (p,i) => [
    i>=0?'N° '+(i+1):'Réserve', p.name, Positions.label(p), 'Niveau '+p.rating,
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
    const fit=selected && selected!==p.id && !wrong(s.players[selected],i) && !wrong(p,s.line.indexOf(selected));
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
    return `<span aria-live="polite">${icon('arrow-left-right',16)} <span class="lu-selection"><b>${esc(p.name)}</b><small>${positions(p)} · ${p.fitness} %</small></span></span>
      <span>${profile(p)}<button type="button" class="lu-profile" data-act="lu-clear" title="Annuler" aria-label="Annuler">${icon('x',16)}</button></span>`;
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
  function disciplinePanel(){
    const strategy=Sport.strategy(s,s.id),current=MatchPlan.discipline(strategy);
    const {games,penalties,turnovers}=MatchPlan.disciplineRecord(s);
    return `<div class="lu-discipline">
      <div class="row wrap between"><b>Discipline dans les rucks</b>
      ${games?`<small>${games===1?'Dernier match':games+' derniers matchs'} · Pénalités concédées <b>${penalties}</b> · Ballons récupérés <b>${turnovers}</b></small>`:''}</div>
      <div role="group" aria-label="Discipline dans les rucks" class="lu-speeds">${Object.entries(MatchPlan.disciplines).map(([v,label])=>
        `<button type="button" data-act="lu-discipline" data-id="${v}" aria-pressed="${v===current}">${label}</button>`).join('')}</div>
      <small aria-live="polite">${MatchPlan.disciplineTip(strategy,s.intensity)}</small>
    </div>`;
  }
  let showExtra=false;
  function tactics() {
    const xv=s.line.slice(0,15).map(id=>s.players[id]);
    const names=Object.fromEntries(xv.map((p,i)=>[p.id,(i+1)+' · '+p.name.slice(0,1)+'. '+surname(p)]));
    return `<div class="lu-screen lu-direct"><section class="panel lu-plan">
      <div class="lu-plan-title">${icon('clipboard-list',18)} Plan de jeu</div>
      ${control('Tactique','tactic',PLANS,plans[s.tactic])}
      <div class="lu-tip">${plans[s.tactic]}</div>
      <div class="lu-control">Intensité
        <div class="lu-speeds">${Object.entries(INTENSITY).map(([key,text])=>
        `<button type="button" data-act="lu-intensity" data-value="${key}" aria-pressed="${s.intensity===key}" title="${({low:'Économisez vos forces et limitez les fautes.',normal:'Rythme et dépense physique standards.',high:'Plus de rythme, de fatigue et de fautes.'})[key]}">${text}</button>`).join('')}</div>
      </div>

      ${disciplinePanel()}
      <div class="lu-roles">${control('Capitaine','captain',names)}${control('Buteur','kicker',names)}</div>
      ${strategyControls(xv)}${Direct.workshop()}
      <div class="row wrap">${navBtn('lineup','Composition','shirt','primary')}${navBtn('tactics','Entraînement','dumbbell')}</div>
    </section></div>`;
  }
  function fits(p){
    const who=s.players[selected];
    if(!who||p.id===who.id||out(p))return false;
    const i=s.line.indexOf(selected);
    if(i>=0&&i<15)return Positions.canPlay(p,KIT[i]);
    return (i>=0||s.line.includes(p.id))&&Positions.all(who).some(role=>Positions.canPlay(p,role));
  }
  function row(p,i){
    const title=esc(label(p,i));
    return `<div class="lu-line">
      <button type="button" class="lu-player ${fits(p)?'lu-fit':''}" data-act="lu-pick" data-id="${p.id}"
        aria-label="${title}" title="${title}" aria-pressed="${selected===p.id}" ${out(p)?'disabled':''}>
        <b>${selected===p.id?icon('check',16):i<0?icon('shirt',16):i+1}</b>
        <span>${esc(p.name)}<small><span class="lu-positions">${positions(p)}</span><span style="color:${out(p)?'#ff9898':energy(p)}">${out(p)?'Blessé · '+p.injury+' sem.':p.fitness+' %'}</span></small></span>
        <strong>${p.rating}</strong>
      </button>${profile(p)}</div>`;
  }
  function reserveList(squad){
    const q=norm(query.trim());
    const list=squad.filter(p=>!s.line.includes(p.id)&&norm(p.name+' '+Positions.label(p)+' '+positions(p)).includes(q));
    list.sort((a,b)=>Number(fits(b))-Number(fits(a))||a.injury-b.injury||b.rating-a.rating||a.name.localeCompare(b.name,'fr'));
    return list.map(p=>row(p,-1)).join('')||'<div class="lu-empty">Aucun réserviste trouvé.</div>';
  }
  function benchButtons(n,compact=false){
    return `<div class="lu-shapes">${(compact?[5,6]:[5,6,7]).map(k=>`<button type="button" data-act="lu-bench" data-n="${k}" aria-pressed="${k===n}" title="${k} avants et ${8-k} arrières">${k} + ${8-k}</button>`).join('')}</div>`;
  }
  function reserves(squad){
    const bench=s.line.slice(15).map(id=>s.players[id]);
    return `<section class="panel lu-bench" id="lu-bank">
      <div class="lu-top"><h2>Remplaçants</h2>${benchButtons(bench.filter(front).length,true)}</div>
      <div class="lu-list">${bench.map((p,i)=>row(p,i+15)).join('')}</div>
     </section>
     <section class="panel lu-bench" id="lu-reserve">
      <div class="lu-top"><h2>Réservistes</h2>${tag(squad.length-s.line.length,'mint')}
      <button class="lu-profile" data-act="lu-squad" aria-label="Tout l’effectif" title="Tout l’effectif">${icon('users',17)}</button></div>
      <label class="lu-filter">${icon('search',16)}<input type="search" id="lu-query" placeholder="Nom ou poste" aria-label="Rechercher un réserviste par nom ou poste" value="${esc(query)}"></label>
      <div class="lu-list">${reserveList(squad)}</div>
     </section>`;
  }
  if(typeof document!=='undefined')document.addEventListener('input',e=>{
    if(e.target.id!=='lu-query')return;
    query=e.target.value;
    const list=$('#lu-reserve .lu-list');
    list.innerHTML=reserveList(Sim.squad(s));list.scrollTop=0;
  });
  function view(){
    const squad=Sim.squad(s),team=Sim.team(s),stamp=s.id+'/'+s.year+'/'+s.week;
    if(game!==s||stamp!==scope){
      selected=query='';game=s;scope=stamp;undo=[];
    }
    if(selected&&!squad.some(p=>p.id===selected&&!out(p)))selected='';
    const xv=s.line.slice(0,15).map(id=>s.players[id]);
    const avg=key=>Math.round(xv.reduce((sum,p)=>sum+p[key],0)/xv.length);
    return `<div class="lu-screen">
      <div class="lu-tools">
        <div class="lu-hint">${hint(xv)}${!selected&&undo.length?btn('lu-undo','Annuler','rotate-ccw'):''}</div>
        <div class="lu-actions">
          ${btn('lu-cover','Couverture','shield-check')}
          ${btn('lu-duel','Duel','users-round')}
          ${btn('lu-planner','Rotations','calendar-days')}
          ${btn('gameplan','Coaching','clipboard-pen')}
        </div>
        <div class="lu-jumps">${btn('lu-jump','XV','','','lu-start')}${btn('lu-jump','Banc','','','lu-bank')}${btn('lu-jump','Réservistes','','','lu-reserve')}</div>
      </div>
      <div class="lu-layout">
        <section class="panel lu-main" id="lu-start">
          <div class="lu-top">
            <h2>XV de départ</h2>
            <div class="lu-averages"><span>Niv. <b>${avg('rating')}</b></span><span>Forme <b>${avg('fitness')} %</b></span></div>
            <button type="button" class="btn primary lu-auto" data-act="lu-auto" title="Choisir les 23 joueurs, le capitaine et le buteur">${icon('wand-sparkles',16)} Optimiser</button>
          </div>
          <div class="lu-pitch">${pitch()}${xv.map((p,i)=>token(p,i,team)).join('')}</div>
        </section>${reserves(squad)}
      </div>
      <div class="lu-foot">
        <div class="row wrap">${more('strategie','Tactiques')}${tag(PLANS[s.tactic])}${tag(INTENSITY[s.intensity])}</div>
        <div class="row wrap"><span>Capitaine · <b>${esc(surname(s.players[s.captain]))}</b></span>
        <span>Buteur · <b>${esc(surname(s.players[s.kicker]))}</b></span>${more('tactics','Entraînement')}</div>
      </div>
    </div>`;
  }
  function update(persist=false,reset=false){
    showExtra=$('.lu-extra')?.open;
    const scroll=$('#lu-reserve .lu-list')?.scrollTop||0;
    const active=document.activeElement,wasFocused=active?.matches(':focus-visible');
    const id=active?.id,action=active?.dataset?.act,target=active?.dataset?.id;
    if(persist)save();
    render();
    if(wasFocused){
      const el=id?document.getElementById(id):Array.from(document.querySelectorAll('.lu-screen [data-act]')).find(el=>el.dataset.act===action&&el.dataset.id===target);
      el?.focus({preventScroll:true});
    }
    const list=$('#lu-reserve .lu-list');
    if(list&&!reset)list.scrollTop=scroll;
  }
  function remember(){
    undo.push({line:s.line.slice(),kicker:s.kicker,captain:s.captain,bench:Sport.strategy(s,s.id).bench});
    if(undo.length>24)undo.shift();
  }
  function rollback(){
    const old=undo.pop();
    if(!old)return;
    const valid=Rotations.repair(s,old.line);
    if(!valid||valid.some((id,i)=>old.line[i]!==id)){
      undo=[];update();toast('L’effectif a changé. Annulation impossible.');return;
    }
    s.line=old.line;s.captain=old.captain;s.kicker=old.kicker;
    (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),bench:old.bench};
    selected=query='';update(true,true);toast('Composition restaurée.');
  }
  function swap(id){
    const active=Sim.squad(s).filter(p=>!out(p)).map(p=>p.id);
    if(!active.includes(id))return;
    if(!active.includes(selected)||selected===id){
      selected=selected===id?'':id;
      if(s.line.includes(id))query='';
      update(false,s.line.includes(id));return;
    }
    const a=s.line.indexOf(selected), b=s.line.indexOf(id);
    if(a<0&&b<0){
      selected=id;
      update();toast('Choisissez maintenant un joueur du XV ou du banc.');return;
    }
    const outgoing=s.players[selected],incoming=s.players[id];
    remember();
    if(a>=0)s.line[a]=id;
    if(b>=0)s.line[b]=selected;
    selected=query='';
    Sim.plan(s);
    update(true,true);
    const warning=wrong(incoming,a)?incoming:wrong(outgoing,b)?outgoing:null;
    toast(warning?warning.name+' joue hors de son poste.':surname(outgoing)+' ↔ '+surname(incoming));
  }
  function coverage(){
    const {forwards,roles,opener,kicker,covered,safe}=Rotations.coverage(s);
    const ten=s.players[s.line[9]];
    const names=(role,players)=>players.map(p=>{
      const name=esc(surname(p));
      return p.pos===role?name:`<span class="pot" title="${esc(Positions.label(p))}">${name}</span>`;
    }).join(' · ');
    const rows=Object.entries(roles).map(([role,players])=>`<div class="lu-cover-row"><b>${POS[role]}</b><span>${names(role,players)||'<span class="muted">Aucun spécialiste</span>'}</span></div>`).join('');
    openModal('Couverture du banc',`<div class="lu-coverage">
      <div class="row between wrap"><h2>${forwards} avants · ${8-forwards} arrières</h2>${benchButtons(forwards)}</div>
      <p>Choisissez une répartition pour recomposer le banc sans toucher au XV de départ.</p>
      <div class="lu-scenario">
       <div class="row wrap between"><h2>15′ · Sortie du n° 10</h2>${tag(covered?'Poste couvert':'Hors poste',covered?'mint':'pink')}</div>
       <p>Si ${esc(ten.name)} sort, l’adjoint propose ${esc(opener.name)} à l’ouverture. ${covered?'':'Un changement de poste sera nécessaire.'}</p>
       <div class="row wrap">${icon('goal',17)} Buteur après le changement · <b>${esc(kicker.name)}</b></div>
      </div>
      <div class="row wrap">${tag(safe?'Première ligne couverte':'Vérifiez les deux piliers et le talonneur',safe?'mint':'pink')}</div>
      ${Object.entries(roles).some(([pos,players])=>players.some(p=>p.pos!==pos))?'<p>En <span class="pot">violet</span>, les joueurs qui maîtrisent aussi ce poste. Trois remplaçants distincts sont nécessaires en première ligne.</p>':''}
      ${rows}</div>`);
  }
  function duel(pick=selected,other=''){
    const squad=Sim.squad(s).sort((a,b)=>b.rating-a.rating);
    const p=squad.find(p=>p.id===pick)||s.players[s.line[9]];
    const idx=s.line.indexOf(p.id),role=idx>=0&&idx<15?KIT[idx]:p.pos;
    const fit=q=>{
      const slot=s.line.indexOf(q.id);
      if(out(q))return -1;
      if(Positions.canPlay(q,role))return wrong(p,slot)||(idx<0&&slot<0)?2:3;
      return Positions.all(p).some(pos=>Positions.canPlay(q,pos))?1:0;
    };
    const choices=squad.filter(q=>q.id!==p.id).sort((a,b)=>fit(b)-fit(a));
    const q=choices.find(q=>q.id===other)||choices[0];
    duelIds=[p.id,q.id];
    const dropdown=(key,list,choice)=>sel('lu-duel-'+key,
      Object.fromEntries(list.map(t=>[t.id,t.name+' · '+positions(t)])),choice.id,'Joueur '+key);
    const heading=(t,key,list)=>{
      const idx=s.line.indexOf(t.id);
      return `<div>${dropdown(key,list,t)}
        <small class="lu-duel-positions">${positions(t)}</small>
        <div class="row wrap between">${tag(idx<0?'Réserviste':(idx<15?'Titulaire':'Banc')+' · '+(idx+1))}
        ${rating(t.rating)}</div></div>`;
    };
    const a=Rotations.form(s,p.id),b=Rotations.form(s,q.id);
    const line=(name,left,right,unit='')=>{
      const val=(v,opp)=>`<b class="${v!=null&&opp!=null&&v>opp?'positive':''}">${v==null?'—':v.toLocaleString('fr-FR')+unit}</b>`;
      return `<div class="lu-duel-row">${val(left,right)}<span>${name}</span>${val(right,left)}</div>`;
    };
    const rows=[['Matchs','games'],['Temps de jeu','minutes',' min'],['Essais','tries'],['Points','points'],['Forme moyenne','form',' / 10'],['Condition moyenne','fitness',' %'],['Progression¹','progress',' %']];
    const playable=!out(p)&&!out(q)&&duelIds.some(id=>s.line.includes(id));
    const misplaced=playable?[p,q].filter((t,i)=>wrong(t,s.line.indexOf(duelIds[1-i]))):[];
    const summary=t=>!t.weeks?'Aucune semaine':t.weeks+' semaine'+(t.weeks>1?'s':'');
    openModal('Duel pour le maillot',`<div class="lu-duel">
      <div class="lu-pair">${heading(p,1,squad)}${heading(q,2,choices)}</div>
      ${line('Condition actuelle',p.fitness,q.fitness,' %')}${line('Forme actuelle',p.form,q.form,' / 10')}
      <h2>Quatre dernières semaines · club et sélection</h2>
      <div class="lu-duel-row"><b>${summary(a)}</b><span>Observées</span><b>${summary(b)}</b></div>
      ${a.weeks||b.weeks?rows.map(([name,key,unit])=>line(name,a.weeks?a[key]:null,b.weeks?b[key]:null,unit)).join(''):'<p>Les premières observations seront disponibles après la simulation d’une semaine.</p>'}
      ${a.weeks||b.weeks?'<small>¹ Part d’un point de général acquise sur la période, entraînement et temps de jeu compris.</small>':''}
      ${misplaced.length?`<p class="lu-warning">${misplaced.map(t=>esc(t.name)).join(' et ')} ${misplaced.length===1?'jouerait':'joueraient'} hors poste après cet échange.</p>`:''}
      <div class="modalfoot">${playable?btn('lu-trade','Échanger les deux joueurs','arrow-left-right','primary'):'<small>Pour les échanger, choisissez deux joueurs disponibles dont au moins un dans les 23.</small>'}</div></div>`);
  }
  function planner(){
    const fixtures=Rotations.upcoming(s);
    if(!fixtures.length)return openModal('Rotations sur un mois',empty('Aucun match programmé pour le moment.'));
    const lines=fixtures.map(f=>Rotations.repair(s,Rotations.proposed(s,f)||s.line)||s.line);
    const tally=new Map();
    for(const ids of lines)for(const id of ids.slice(0,15))tally.set(id,(tally.get(id)||0)+1);
    const load=lines.length>=3?[...tally].filter(([,n])=>n===lines.length):[];
    const cards=fixtures.map((f,i)=>{
      const selected=Rotations.proposed(s,f),current=f.week===s.week;
      const invalid=selected&&selected.some((id,j)=>id!==lines[i][j]);
      const op=vs(f);
      const players=lines[i].map((id,j)=>`<div class="${j===15?'lu-split':''} ${j<15&&load.some(([k])=>k===id)?'lu-consecutive':''}"><span>${j+1}</span>${esc(surname(s.players[id]))}</div>`).join('');
      return `<section class="lu-fixture">
        <small>${when(f.week)} · ${f.home===s.id?'Domicile':'Extérieur'}</small>
        <div class="row">${badge(op,27)}<b>${esc(op.short)}</b></div>
        ${tag(invalid?'À vérifier':selected?'Planifiée':current?'En cours':'XV actuel',invalid?'pink':selected?'mint':'')}
        ${btn('lu-edit','Préparer','pen-line','',i)}
        ${players}
      </section>`;
    }).join('');
    openModal('Rotations sur un mois',`<div class="lu-planner">
      <p>Les quatre prochains matchs du calendrier. Chaque feuille planifiée s’applique une fois au début de la semaine du match. Vous gardez la main sur les derniers changements.</p>
      ${load.length?`<div class="lu-warning">${icon('activity',17)} ${load.length} joueur${load.length>1?'s':''} en orange dans le XV de départ sur les ${lines.length} rencontres.</div>`:''}
      <div class="lu-compare" style="--lu-count:${lines.length}">${cards}</div>
    </div>`,true);
  }
  function editSheet(index){
    const fixture=Rotations.upcoming(s)[index];
    if(!fixture)return;
    const saved=Rotations.proposed(s,fixture);
    const ids=Rotations.repair(s,saved||s.line);
    if(!ids)return toast('Vous devez disposer de 23 joueurs en état de jouer.');
    edit={index,fixture,ids};
    drawEdit();
  }
  function drawEdit(){
    const {fixture:f,ids,index}=edit;
    const slots=Sport.slots(s),squad=Sim.squad(s).filter(p=>!out(p));
    const rows=ids.map((id,i)=>{
      const options=squad.slice().sort((a,b)=>Number(Positions.canPlay(b,slots[i]))-Number(Positions.canPlay(a,slots[i]))||b.rating-a.rating);
      const cells=options.map(p=>{
        const slot=ids.indexOf(p.id);
        return `<option value="${p.id}" ${id===p.id?'selected':''}>${esc(p.name)} · ${positions(p)} · ${p.rating}${slot>=0&&slot!==i?' · n° '+(slot+1):''}</option>`;
      }).join('');
      const bad=wrong(s.players[id],i);
      return `<label class="lu-slot ${bad?'lu-off':''}"><b>${i+1}</b><select data-lu-slot="${i}" aria-label="Maillot ${i+1}">${cells}</select></label>`;
    });
    const planned=Rotations.proposed(s,f);
    const missing=planned?.some(id=>!squad.some(p=>p.id===id));
    const xs=Rotations.upcoming(s).slice(0,index).map(m=>Rotations.proposed(s,m)||s.line);
    const repeated=xs.length?ids.slice(0,15).filter(id=>xs.every(line=>line.slice(0,15).includes(id))).length:0;
    openModal(when(f.week)+' · '+vs(f).short,`<div class="lu-edit">
      <div class="row wrap">${btn('lu-planner','Retour','chevron-left')}${btn('lu-copy','Copier les 23 actuels','shirt')}${btn('lu-suggest','Faire tourner','wand-sparkles')}</div>
      <p>Choisissez un joueur à chaque poste. Si son numéro apparaît, les deux joueurs échangent leur place. Les titulaires hors poste sont en orange.</p>
      ${missing?'<p class="negative">Le staff a remplacé les joueurs indisponibles. Validez cette nouvelle feuille pour confirmer.</p>':''}
      ${xs.length?`<small>${repeated} titulaires enchaînent ${index+1} rencontres.</small>`:''}
      <div class="lu-sheets"><section><h2>XV de départ</h2>${rows.slice(0,15).join('')}</section>
        <section><h2>Remplaçants</h2>${rows.slice(15).join('')}</section></div>
      <div class="modalfoot row wrap">
        ${planned?btn('lu-delete','Supprimer la rotation','x'):''}
        ${btn('lu-confirm',f.week===s.week?'Appliquer aux 23':'Planifier les 23','check','primary')}
      </div></div>`,true);
  }
  function change(target){
    if(target.id==='lu-duel-1'||target.id==='lu-duel-2'){
      const [a,b]=duelIds;
      if(target.id==='lu-duel-1')duel(target.value,target.value===b?a:'');
      else duel(a,target.value);
      return true;
    }
    if(target.dataset.luSlot!==undefined&&edit){
      const i=+target.dataset.luSlot,id=target.value,other=edit.ids.indexOf(id);
      if(!Rotations.canUse(s,id)||!Number.isInteger(i)||i<0||i>22)return true;
      if(other>=0)edit.ids[other]=edit.ids[i];
      edit.ids[i]=id;
      const scroll=$('.dialog').scrollTop;
      drawEdit();
      $('.dialog').scrollTop=scroll;
      $('[data-lu-slot="'+i+'"]').focus({preventScroll:true});
      return true;
    }
    const key=target.dataset?.lu,value=target.value;
    if(!key)return false;
    if(['defense','conquest','target'].includes(key)&&Object.hasOwn(Sport[key],value)){
      (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),[key]:value};
      update(true);return true;
    }
    if(['captain','kicker'].includes(key)?s.line.slice(0,15).includes(value):key==='tactic'&&Object.hasOwn(PLANS,value)){
      s[key]=value;
      update(true);
    }
    return true;
  }
  function action(act,d){
    switch(act){
      case 'lu-squad':selected='';go('squad');break;
      case 'lu-jump':document.getElementById(d.id)?.scrollIntoView({block:'start'});break;
      case 'lu-pick':swap(d.id);break;
      case 'lu-change':
        go('lineup');selected='';query='';swap(d.id);break;
      case 'lu-clear':selected='';update();break;
      case 'lu-undo':rollback();break;
      case 'lu-cover':coverage();break;
      case 'lu-duel':duel(d.id||selected,d.other);break;
      case 'lu-trade':closeModal();selected=duelIds[0];swap(duelIds[1]);break;
      case 'lu-planner':planner();break;
      case 'lu-edit':editSheet(+d.id);break;
      case 'lu-suggest':{
        const prev=Rotations.upcoming(s).slice(0,edit.index).map(f=>Rotations.proposed(s,f)||s.line);
        edit.ids=Rotations.suggestion(s,prev.length?prev:[s.line])||edit.ids;
        drawEdit();break;
      }
      case 'lu-copy':edit.ids=s.line.slice();drawEdit();break;
      case 'lu-delete':Rotations.store(s,edit.fixture,null);save();planner();break;
      case 'lu-confirm':{
        const now=edit.fixture.week===s.week;
        if(now)remember();
        if(!Rotations.store(s,edit.fixture,edit.ids)){
          if(now)undo.pop();
          toast('Cette composition n’est plus disponible.');break;
        }
        selected=query='';update(true,true);
        if(now){closeModal();toast('Feuille de match mise à jour.')}
        else{planner();toast('Rotation enregistrée pour le '+when(edit.fixture.week)+'.')}
        break;
      }
      case 'lu-bench':{
        const n=+d.n,opened=!!$('.lu-coverage');
        if(![5,6,7].includes(n))break;
        if(page==='lineup')remember();else undo=[];
        (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),bench:n};
        const ok=Sport.arrange(s);selected=query='';update(true,true);
        if(opened)coverage();
        toast(ok?'Banc composé avec '+n+' avants et '+(8-n)+' arrière'+(n===7?'':'s')+'.':'Joueurs manquants. Vérifiez la couverture des postes du banc.');
        break;
      }
      case 'lu-auto':
        remember();Sim.plan(s,true);Sport.arrange(s);selected=query='';update(true,true);
        toast('Composition optimisée selon les postes, la condition et la forme.');break;
      case 'lu-discipline':
        if(MatchPlan.setDiscipline(s,d.id))update(true);
        break;
      case 'lu-intensity':
        if(Object.hasOwn(INTENSITY,d.value)){s.intensity=d.value;update(true);}
        break;
      default:return false;
    }
    return true;
  }
  return {view,action,change,tactics};
})();
