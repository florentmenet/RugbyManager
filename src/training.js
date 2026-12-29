/* Le programme récurrent, les automatismes et les séances de la semaine
   appartiennent à chaque équipe, y compris en cas de double mandat. */
const Training=(()=>{
 'use strict';
 const drills=[
 {name:'Attaque',icon:'goal',description:'Passes et soutiens',exercise:'Décalage à trois contre deux',fatigue:[2,5,10],gain:[2,4,5],advice:'Travaillez les passes après contact pour créer un surnombre sur l’aile.'},
 {name:'Défense',icon:'shield',description:'Plaquages et montée',exercise:'Montée en ligne',fatigue:[3,7,13],gain:[2,4,5],advice:'Travaillez le replacement des ailiers et la communication du dernier défenseur.'},
 {name:'Conquête',icon:'users-round',description:'Touche et mêlée',exercise:'Combinaisons en touche',fatigue:[3,6,12],gain:[1,3,5],advice:'Faites répéter les annonces de touche aux deux talonneurs pour garder les mêmes repères après les changements.'},
 {name:'Récupération',icon:'heart-pulse',description:'Mobilité et relâchement',exercise:'Retour au calme actif',fatigue:[-9,-6,-2],gain:[5,4,2],advice:'Une séance légère de mobilité laisse plus de temps pour récupérer avant le prochain match.'}
];
 const loads=['Légère','Modérée','Forte'];
 const units=['Titulaires','Remplaçants','Réservistes'];
 const skills=[['pass','vision','agility'],['tackle','discipline','ruck'],['jump','scrum','power'],[]];
 const week=w=>w.year*52+w.week;
 const read=(w,id=w.id)=>w.practice?.[id]||{};
 const state=(w,id=w.id)=>((w.practice??={})[id]??={});
 const valid=plan=>Number.isInteger(plan?.theme)&&!!drills[plan.theme]&&Array.isArray(plan.levels)&&plan.levels.length===3&&plan.levels.every(l=>[0,1,2].includes(l));
 const getPlan=(w,id=w.id)=>{const plan=read(w,id).plan;return valid(plan)?plan:null};
 const copy=plan=>({theme:plan.theme,levels:[...plan.levels]});
 const uniform=plan=>plan.levels.every(l=>l===plan.levels[0]);
 function label(w){
   const plan=getPlan(w);
   return plan?drills[plan.theme].name+' · '+(uniform(plan)?loads[plan.levels[0]]:'Par groupe'):TRAIN[w.training];
 }
 function schedule(w,plan){
   if(!valid(plan))return false;
   state(w).plan=copy(plan);return true;
 }
 function ownerOf(w,p){
   // Le staff de la sélection organise la semaine des internationaux convoqués.
   if(w.alt?.callups?.includes(p.id))return w.alt;
   if(w.callups.includes(p.id)||w.id===p.club)return w;
   if(w.alt?.id===p.club)return w.alt;
 }
 const indexOfSlot=i=>i<0?2:i<15?0:1;
 function session(w,p){
   const owner=ownerOf(w,p);
   if(!owner)return null;
   const plan=getPlan(w,owner.id);
   if(!plan)return null;
   const level=plan.levels[indexOfSlot(owner.line.indexOf(p.id))];
   const base=owner.training;
   const recover=({physical:13,skills:18,rest:29,youth:19,balanced:20})[base]??20;
   const method=base==='rest'?.5:base==='youth'?(p.age<=23?1.5:.65):base==='skills'?1.17:base==='physical'?1.1:1;
   const factor=plan.theme===3?[.54,.71,.85][level]:[0,.87,.90,1,1.05,1.16][drills[plan.theme].gain[level]];
   return {recover:Math.max(3,recover-drills[plan.theme].fatigue[level]),method:method*factor};
 }
 const pairId=(nine,ten)=>nine+'-'+ten;
 const prepared=(w,key,id=w.id)=>read(w,id)[key]?.week===week(w)?read(w,id)[key]:null;
 function pendingScenario(w,id=w.id){
   const test=read(w,id).scenario;
   return test?.year===w.year&&!test.used?test:null;
 }
 function pairScore(w,id,k){
   const pair=read(w,id).pairs?.[k];
   if(!pair)return 0;
   // Après quatre semaines sans jouer ensemble, les repères s'estompent.
   return clamp(pair.score-Math.max(0,week(w)-pair.last-4)*2,0,100);
 }
 function reinforce(w,id,key,gain,played=0){
   const pairs=state(w,id).pairs??={};
   pairs[key]={score:Math.min(100,pairScore(w,id,key)+gain),last:week(w),minutes:(pairs[key]?.minutes||0)+played};
   for(const k of Object.keys(pairs))if(!pairScore(w,id,k)&&week(w)-pairs[k].last>52)delete pairs[k];
 }
 function side(w,t){
   const plan=getPlan(w,t.id),links={};
   for(const key of Object.keys(read(w,t.id).pairs||{})){
     const n=pairScore(w,t.id,key);
     if(n&&key.split('-').every(id=>t.lineup.some(p=>p.id===id)))links[key]=n;
   }
   const test=pendingScenario(w,t.id);
   t.strategy.prepared={links,minutes:{},scenario:test&&{kind:test.kind,results:test.results.map(({key,grade})=>({key,grade}))}};
   if(!plan||plan.theme===3)return;
   for(const [i,p] of t.lineup.entries()){
     const level=plan.levels[indexOfSlot(i)];
     // Les aptitudes de Sport sont mises en cache. Ne modifier que la copie de match.
     p.skills={...p.skills};
     for(const k of skills[plan.theme])p.skills[k]=Math.min(99,p.skills[k]+level+1);
   }
 }
 const available=p=>p&&!p.red&&!p.yellowUntil&&!p.out;
 function minutes(m){
   for(const t of [m.home,m.away]){
     const data=t.strategy?.prepared;
     if(!data)continue;
     const a=t.lineup[8],b=t.lineup[9];
     if(!available(a)||!available(b))continue;
     const key=pairId(a.id,b.id);
     data.minutes[key]=(data.minutes[key]||0)+5;
   }
 }
 function match(w,m){
   for(const t of [m.home,m.away]){
     const data=t.strategy?.prepared;
     if(!data)continue;
     if(data.scenario&&pendingScenario(w,t.id))read(w,t.id).scenario.used=true;
     for(const [key,n] of Object.entries(data.minutes))if(n>0)reinforce(w,t.id,key,n/10,n);
   }
 }
 function bonus(t,m){
   const data=t.strategy?.prepared;
   if(!data||!available(t.lineup[8])||!available(t.lineup[9]))return 0;
   const key=pairId(t.lineup[8].id,t.lineup[9].id);
   let points=(data.links[key]||0)*.014;
   const test=data.scenario;
   if(test&&m.minute>=70){
     const gap=(m.score[0]-m.score[1])*(m.home===t?1:-1);
     if(test.kind==='lead'?gap>0&&gap<=7:test.kind==='try'?gap<-3&&gap>=-7:gap>=-3&&gap<=0){
       const result=test.results.find(r=>r.key===key);
       if(result)points+=result.grade*.014;
     }
   }
   return Math.min(2.8,points);
 }

 // Les ateliers se jouent une seule fois par semaine. Les essais ne touchent
 // ni au calendrier, ni aux minutes officielles, ni au générateur de la saison.
 function options(w,pos){
   const xv=w.line.slice(8,10);
   return Sim.squad(w).filter(p=>!p.injury&&!xv.includes(p.id)&&Positions.canPlay(p,pos))
     .sort((a,b)=>b.rating-a.rating||b.fitness-a.fitness);
 }
 function pairs(w){
   const current=w.line.slice(8,10),backup=[];
   for(const [i,pos] of ['SH','FH'].entries()){
     const pool=options(w,pos).filter(p=>!backup.includes(p.id));
     backup.push(pool.find(p=>p.id===read(w).backup?.[i])?.id||pool[0]?.id);
   }
   return [current,backup].filter(ids=>ids.length===2&&new Set(ids).size===2&&ids.every(id=>w.players[id]&&!w.players[id].injury));
 }
 function practise(w,index){
   const ids=pairs(w)[index];
   if(!ids||w.week>52||w.live||prepared(w,'practice'))return false;
   const key=pairId(...ids);
   reinforce(w,w.id,key,5);
   for(const id of ids)w.players[id].fitness=Math.max(0,w.players[id].fitness-1);
   state(w).practice={week:week(w),ids};
   return true;
 }
 const scenarios={
   lead:{name:'Tenir deux points d’avance',text:'76ᵉ minute, vous menez de deux points dans vos 22 mètres. Comment sortir de la pression ?',choices:[['Dégager en touche','pass','kick','vision'],['Conserver le ballon','ruck','pass','discipline']]},
   try:{name:'Remonter cinq points',text:'74ᵉ minute, cinq points de retard. Vous jouez une pénalité à dix mètres de l’en-but.',choices:[['Jouer au large','pass','vision','agility'],['Attaquer au ras','burst','pass','power']]},
   draw:{name:'Débloquer un match serré',text:'79ᵉ minute, un point de retard. Vous êtes à 35 mètres des poteaux.',choices:[['Préparer un drop','pass','kick','nerve'],['Provoquer la faute','agility','vision','ruck']]}
 };
 function rehearse(w,kind,i){
   if(!Object.hasOwn(scenarios,kind)||![0,1].includes(i)||prepared(w,'scenario')||w.week>52||w.live)return false;
   const choices=scenarios[kind].choices,label=choices[i][0];
   const results=pairs(w).map(ids=>{
     const [nine,ten]=ids.map(id=>w.players[id]),n=Sport.skills(nine),t=Sport.skills(ten),key=pairId(...ids);
     const tired=(200-nine.fitness-ten.fitness)*.18;
     const assess=([,a,b,c])=>{
       const technique=n[a]*.33+t[b]*.37+(n[c]+t[c])*.15;
       return clamp(Math.round(technique*.86+(n.nerve+t.nerve)*.07+pairScore(w,w.id,key)*.06-tired),0,99);
     };
     const grade=assess(choices[i]),other=assess(choices[1-i]);
     return {ids,key,grade,other,alternative:choices[1-i][0]};
   });
   if(!results.length)return false;
   state(w).scenario={kind,label,results,week:week(w),year:w.year};
   return true;
 }
 function opponent(w){
   const f=Sim.next(w),id=f&&(f.home===w.id?f.away:f.home);
   if(!id||!w.teams[id])return {name:'Jeu libre',tactic:'balanced'};
   const other=w.teams[id];
   const pool=other.temporary?Sim.all(w).filter(p=>p.eligible&&['ENG','IRL','WAL','SCO'].includes(p.nat)):Sim.pool(w,other);
   const rival=Rival.plan(w,id,{[id]:pool,[w.id]:Sim.squad(w)},w.id,f);
   return {name:other.short,tactic:rival?.tactic||'balanced'};
 }
 function opposition(w){
   if(w.week>52||w.live||prepared(w,'opposition'))return false;
   const xv=w.line.slice(0,15).map(id=>w.players[id]);
   const pool=Sim.squad(w).filter(p=>!p.injury&&!w.line.includes(p.id));
   const extras=w.line.slice(15).map(id=>w.players[id]).filter(p=>p&&!p.injury);
   if(pool.length<15)pool.push(...extras);
   if(pool.length<15||xv.length!==15||xv.some(p=>!p||p.injury))return false;
   const reserves=Sim.optimal(pool).slice(0,15).map(id=>w.players[id]);
   const foe=opponent(w);
   const mock=(list,tactic)=>({name:'Atelier',manual:true,tactic,intensity:'normal',captain:list[7].id,kicker:list[9].id,
     lineup:list.map(p=>({id:p.id,name:p.name,age:p.age,fitness:p.fitness,pos:p.pos,secondary:Positions.secondary(p),rating:p.rating,skills:Sport.skills(p)}))});
   const game=Match.start(mock(xv,w.tactic),mock(reserves,foe.tactic),week(w)*97+w.id.length);
   for(let i=0;i<4;i++)Match.step(game);
   const most=game.away.lineup.slice().sort((a,b)=>{
     const merit=p=>p.rating+p.points*2+p.tries*3+w.players[p.id].form*3+(p.energy-80)*.3-(p.red?30:0)-p.cautions*10;
     return merit(b)-merit(a);
   }).slice(0,2);
   const st=game.stats;
   const leaks=[
     [st.scrums[0]-st.scrumsWon[0],'Mêlée à stabiliser. Travaillez la conquête.'],
     [st.lineouts[0]-st.lineoutsWon[0],'Lancers perdus. Répétez les annonces de touche.'],
     [st.penalties[0],'Surveillez les fautes. Réduisez le rythme des contacts.'],
     [game.tries[1]*2,'Les réservistes ont franchi le rideau. Répétez la montée défensive.']
   ].sort((a,b)=>b[0]-a[0]);
   const text=leaks[0][0]?leaks[0][1]:game.score[0]?'Séquences propres. Gardez les mêmes repères.':'Aucun point inscrit. Répétez les décalages en attaque.';
   for(const p of [...xv,...reserves])p.fitness=Math.max(0,p.fitness-2);
   for(const candidate of most){
     const p=w.players[candidate.id];
     p.morale=Math.min(100,(p.morale??70)+2);
   }
   state(w).opposition={week:week(w),foe,score:game.score,text,players:most.map(p=>p.id),participants:reserves.map(p=>p.id)};
   return true;
 }

 // Le brouillon de l'écran n'a pas d'effet tant que la séance n'est pas validée.
 let draft;
 function draftOf(w){
   if(!draft||draft.game!==w||draft.id!==w.id||draft.stamp!==week(w)){
     draft={game:w,id:w.id,stamp:week(w),workout:copy(getPlan(w)||{theme:1,levels:[0,1,2]}),scenario:'lead'};
   }
   return draft;
 }
 const tiny=(v,css='')=>`<small class="${css}">${v}</small>`;
 const mk=(tag,html,css='')=>`<${tag} class="${css}">${html}</${tag}>`;
 const panel=(html,css='')=>mk('section',html,'panel '+css);
 const lab=t=>mk('div',t,'eyebrow');
 const header=(title,r='')=>mk('div','<h2>'+title+'</h2>'+r,'head');

 function exerciseDiagram(theme){
  const marker=(x,y,rival=false)=>`<g transform="translate(${x} ${y})"><ellipse cy="3" rx="8" ry="7" fill="#060b25" opacity=".5"/><circle r="7" fill="${rival?'#ff7186':'#91ffe0'}" stroke="${rival?'#9c273d':'#11826b'}" stroke-width="2"/><circle r="3" fill="#fff" opacity=".76"/></g>`;
  const dots=(list,rival)=>list.map(([x,y])=>marker(x,y,rival)).join('');
  const arrow=d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="2" marker-end="url(#playArrow)" stroke-linecap="round"/>`;
  const pass=d=>`<path d="${d}" fill="none" stroke="#ffdb7b" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/>`;
  const ball=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#ffdb7b" stroke="#3b2b30" transform="rotate(-33 ${x} ${y})"/>`;
  const xs=[90,145,200,255,310];
  const patterns=[
   ()=>dots([[93,78],[193,95],[293,111]])+dots([[128,38],[220,46]],true)+pass('M111 64L183 91 M205 68L283 107')+ball(110,65)+arrow('M93 67Q91 47 108 37')+arrow('M193 84L193 55')+arrow('M293 100Q291 51 325 21'),
   ()=>dots(xs.map(x=>[x,98]))+xs.map(x=>arrow(`M${x} 85v-29`)).join('')+dots([[78,27],[139,23],[207,24],[272,32],[322,21]],true)+pass('M71 75H329')+ball(260,42),
   ()=>dots([[54,70],[131,85],[160,85],[233,85],[258,85],[283,85],[345,116]])+dots([[130,43],[158,43],[227,43],[252,43],[277,43]],true)+pass('M68 67Q152 40 256 73L335 111')+ball(206,60)+arrow('M345 103L345 53'),
   ()=>`<path d="M37 68H132L152 39L177 96L203 13L232 116L253 62L266 79L282 51L293 68H363" fill="none" stroke="#94ffe4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="203" cy="65" r="52" stroke="#c3ffed" stroke-opacity=".35" stroke-width="4" stroke-dasharray="1 6" fill="none"/>`
  ];
  return `<svg class="exercise" viewBox="0 0 400 136" aria-hidden="true"><defs><marker id="playArrow" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="strokeWidth" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5 0 10Z" fill="#fff"/></marker></defs>${patterns[theme]()}</svg>`;
 }
 const toggleBtn=(a,html,checked,style,label)=>`<button type="button" class="${style}" data-act="tr-${a}" aria-pressed="${checked}" aria-label="${label}">${html}</button>`;
 function loadRow(group,index){
  const {workout}=draftOf(s);
  const current=index<0?(uniform(workout)?workout.levels[0]:-1):workout.levels[index];
  return mk('div',`<b>${group}</b>`+loads.map((level,l)=>{
   const strength=`<span class="meter" aria-hidden="true">${'<i></i>'.repeat(l+1)}</span>`;
   return toggleBtn('load'+(index<0?'all':index)+'-'+l,strength+level,l===current,'level lvl-'+l,group+' · '+level);
  }).join(''),'load-row'+(index<0?' collective':''));
 }
 function intensityAdvice(){
  const {workout}=draftOf(s);
  const [xv,bench,res]=workout.levels;
  if(workout.theme===3)return drills[3].advice;
  if(xv===2)return 'Une séance forte risque de fatiguer votre XV. Pensez à alléger la charge des titulaires.';
  if(xv<res)return 'Vos titulaires gardent de la fraîcheur. Les réservistes compensent leur manque de temps de jeu.';
  if(bench===2)return 'Gardez de la fraîcheur sur le banc. Vos remplaçants pourraient entrer dès la première période.';
  return drills[workout.theme].advice;
 }
 function training(){
  const {workout}=draftOf(s),booked=getPlan(s);
  const drill=drills[workout.theme];
  const applied=booked&&booked.theme===workout.theme&&workout.levels.every((l,i)=>booked.levels[i]===l);
  const options=drills.map((d,i)=>toggleBtn('theme'+i,
   `<span class="drill-icon">${icon(d.icon,23)}</span><span><b>${d.name}</b>${tiny(d.description)}</span>${i===workout.theme?icon('circle-check',17):''}`,
   i===workout.theme,'drill-option opt'+i,d.name)).join('');
  const theme=panel(header('Thème de la séance',booked?btn('tr-stop','Désactiver','x','plain'):tiny('Chaque semaine','config-status'))+mk('div',options,'drill-options'),'prep-theme');
  const intensity=panel(header('Intensité',tiny(uniform(workout)?'Commune':'Personnalisée','config-status'))+loadRow('Tout le groupe',-1)+units.map(loadRow).join(''),'prep-levels');
  const graphic=`<div class="drill-hero">${lab(icon(drill.icon,17)+drill.name)}<h2>${drill.exercise}</h2>${exerciseDiagram(workout.theme)}</div>`;
  const impact=units.map((unit,i)=>{
   const level=workout.levels[i],gain=drill.gain[level],fatigue=drill.fatigue[level];
   return `<div class="effect-row"><b>${unit}</b><span class="gains" aria-label="${gain} sur 5">${'<i></i>'.repeat(gain)}${'<i class="blank"></i>'.repeat(5-gain)}<em>${gain}/5</em></span><strong class="${fatigue>8?'high':fatigue<0?'recovery':''}">${fatigue>0?'+':'−'}${Math.abs(fatigue)} pts</strong></div>`;
  }).join('');
  const preview=`<div class="workout-report" aria-live="polite">
   <div class="effect-row effect-head"><span>Effets estimés</span><span>${workout.theme===3?"Fraîcheur":"Progrès"}</span><span>Fatigue</span></div>${impact}
   <div class="assistant-tip">${icon('message-square-text',19)}<p><b>Conseil de l’adjoint</b>${intensityAdvice()}</p></div>
   ${applied?navBtn('lineup','Séance planifiée · Voir le XV','check','primary confirm-plan'):btn('tr-schedule',booked?'Mettre à jour la séance':'Planifier la séance','calendar-clock','primary confirm-plan')}
   </div>`;
  return `<div class="training-layout"><div class="preparation">${theme}${intensity}</div>${panel(graphic+preview,'preview-plan')}</div>`;
 }
 const rosterNames=ids=>ids.map(id=>esc(s.players[id]?.name||'Joueur parti')).join(' · ');
 const workshopHeader=(name,ico,done)=>`<div class="row wrap between"><h2 class="row">${icon(ico,19)}${name}</h2>${done?tag('Réalisé','mint'):''}</div>`;
 function links(){
   const list=pairs(s),done=prepared(s,'practice');
   const links=list.map((ids,i)=>{
     const k=pairId(...ids),n=Math.round(pairScore(s,s.id,k));
     return `<div class="tr-pair">
       <div class="row between"><small>${i?'Deuxième paire':'N° 9 et 10 du XV'}</small><b class="positive">${n} %</b></div>
       <b>${rosterNames(ids)}</b>${bar(n)}
       <div class="row between"><small>${read(s).pairs?.[k]?.minutes||0} min ensemble</small>${!done?btn('tr-pair','Travailler','dumbbell','',i):''}</div></div>`;
   }).join('');
   const choose=['SH','FH'].map((pos,i)=>{
     const opts=Object.fromEntries(options(s,pos).map(p=>[p.id,p.name]));
     return field(i?'N° 10 bis':'N° 9 bis',sel('tr-backup'+i,Object.keys(opts).length?opts:{'':'Indisponible'},list[1]?.[i]));
   }).join('');
   return panel(workshopHeader('Automatismes','users-round',done)+
     (done?`<p>${rosterNames(done.ids)} ont travaillé ensemble cette semaine.</p>`:'<p>Une répétition par semaine. Jusqu’à 5 points d’entente pour 1 point de condition par joueur.</p>')+
     links+`<div class="tr-pickers">${choose}</div><small>L’entente augmente aussi en match. Après quatre semaines sans jouer ensemble, elle diminue.</small>`,'tr-card');
 }
 function oppositionCard(){
   const done=prepared(s,'opposition'),foe=done?.foe||opponent(s);
   const preview=`<p>Les réservistes imitent le jeu de ${esc(foe.name)}. Le banc complète leur XV si besoin.</p>${tag('Plan · '+PLANS[foe.tactic])}`;
   let report;
   if(done){
     const picks=done.players.map(id=>s.players[id]?`<button data-act="player" data-id="${id}" class="row between tr-pick">${esc(s.players[id].name)}${icon('chevron-right',16)}</button>`:'').join('');
     report=`<div class="tr-score"><small>XV de départ</small><b>${done.score.join(' – ')}</b><small>Réserve</small></div>
       <p>${esc(done.text)}</p><small>À revoir dans les 23 · Moral +2</small>${picks}${navBtn('lineup','Composer le XV','shirt')}`;
   }else if(Sim.squad(s).filter(p=>!p.injury).length>=30){
     report=`<div class="tr-score">${icon('timer',23)}<b>20 min</b>${icon('users-round',23)}</div><p>Le staff repère vos faiblesses et recommande deux joueurs. Chaque participant perd 2 points de condition.</p>${btn('tr-oppose','Jouer l’opposition','play')}`;
   }else report='<p>Il faut 30 joueurs disponibles pour organiser deux XV.</p>'+navBtn(nat()?'market':'squad',nat()?'Convoquer':'Effectif','users');
   return panel(workshopHeader('Opposition du jeudi','arrow-left-right',done)+preview+report,'tr-card');
 }
 function scenarioCard(){
   const done=prepared(s,'scenario'),kind=done?.kind||draftOf(s).scenario;
   const exercise=scenarios[kind],pending=pendingScenario(s);
   const prompt=`<p>${exercise.text}</p>`;
   const controls=field('Situation',sel('tr-scenario',Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,v.name])),kind));
   const results=done?done.results.map(r=>`<div class="tr-result"><div class="row between"><b>${rosterNames(r.ids)}</b><strong>${r.grade}/100</strong></div>${bar(r.grade)}${r.alternative?tiny('Autre option · '+esc(r.alternative)+' · '+r.other+'/100'):''}</div>`).join(''):'';
   const choices=exercise.choices.map(([text],i)=>btn('tr-trial',text,'','',i)).join('');
   const text=done?prompt+tag(esc(done.label),'mint')+results+`<small>Dès la 70ᵉ, si la situation se présente, la paire en jeu bénéficie d’un bonus selon sa note sur l’option travaillée.</small>`:
     (pending?tiny('Déjà préparé · '+esc(pending.label)+'. Un nouvel essai remplacera cette consigne.'):'')+controls+prompt+choices+`<small>${pairs(s).length===2?'Comparez vos deux charnières.':'Sélectionnez un deuxième 9 et un deuxième 10 pour comparer les paires.'} Un seul scénario par semaine. Effet en fin de match lors de la prochaine rencontre de la saison.</small>`;
   return panel(workshopHeader('Fin de match','flag',done)+text,'tr-card');
 }
 function view(){
   const list=Sim.squad(s).sort((a,b)=>(b.rating-b.initial+b.growth)-(a.rating-a.initial+a.growth));
   const rows=list.map(p=>`<button class="trainingline" data-act="player" data-id="${p.id}"><b>${esc(p.name)}</b><span>${Development.active(p)?.name||programs[p.training]}</span>${rating(p.rating)}<span class="positive">+${p.rating-p.initial}</span><span>${p.injury?'Blessé':p.rating===100?'Sommet atteint':p.rating>=p.pot||p.age>=34?Generations.signal(s,p)?'Sous observation':'Stabilisé':Math.floor(100*p.growth)+' %'}${bar(p.growth*100)}</span><b class="pot">${potText(p)} POT</b></button>`).join('');
   return `<div class="stack tr-page">
     ${training()}
     ${Direct.workshop()}
     <div class="row between wrap"><h2>Ateliers de la semaine</h2>${more('lineup','Composition')}</div>
     ${s.week<=52?`<div class="tr-workshops">${links()}${oppositionCard()}${scenarioCard()}</div>`:'<p>Les ateliers reprendront en juillet.</p>'}
     <div class="gridtwo"><section class="panel pad"><h2>Programme de fond</h2><p>La séance s’ajoute à ce programme chaque semaine jusqu’à sa désactivation. La fatigue affichée réduit la récupération de fin de semaine. Les exercices techniques améliorent les aptitudes ciblées de 1 à 3 points en match.</p>${field('Priorité collective',sel('training',TRAIN,s.training))}</section>
     <section class="panel pad"><h2>Consignes du prochain match</h2><p>Une intensité élevée augmente le rythme du match, les fautes et la fatigue.</p><div class="gridtwo">${field('Plan de jeu',sel('tactic',PLANS,s.tactic))}${field('Intensité en match',sel('intensity',INTENSITY,s.intensity))}</div></section></div>
     ${Rival.view()}<section class="panel">${headline('Progression individuelle',more('individual','Plans individuels'))}<p class="padtext">Sur la fiche de chaque joueur, ouvrez le plan individuel pour choisir son profil technique et sa charge.</p>${rows}</section></div>`;
 }
 function action(act,d){
   if(!act.startsWith('tr-'))return false;
   if(s.live||page!=='tactics')return true;
   const current=draftOf(s),workout=current.workout;
   const load=/^tr-load(all|[012])-([012])$/.exec(act);
   let message='';
   if(load){
     if(load[1]==='all')workout.levels.fill(+load[2]);
     else workout.levels[+load[1]]=+load[2];
   }else if(/^tr-theme[0-3]$/.test(act))workout.theme=+act.at(-1);
   else if(act==='tr-schedule'&&schedule(s,workout))message='Séance hebdomadaire planifiée.';
   else if(act==='tr-stop'){delete state(s).plan;message='Séance désactivée. Le programme de fond reste en place.'}
   else if(act==='tr-pair'&&practise(s,Number(d.id)))message='Les deux joueurs ont travaillé leurs automatismes.';
   else if(act==='tr-oppose'&&opposition(s))message='Opposition terminée. Le rapport est disponible.';
   else if(act==='tr-trial'&&rehearse(s,current.scenario,Number(d.id)))message='Scénario répété pour votre prochain match.';
   else{toast('Cet atelier est indisponible cette semaine.');return true}
   if(message){save();toast(message)}
   if(load||act.startsWith('tr-theme')||act==='tr-stop'||act==='tr-schedule'){
     const layout=$('.training-layout');
     layout.outerHTML=training();
     $('.training-layout [data-act="'+act+'"]')?.focus({preventScroll:true});
   }else render();
   return true;
 }
 function change(el){
   if(!el.id?.startsWith('tr-'))return false;
   if(el.id==='tr-scenario'&&Object.hasOwn(scenarios,el.value))draftOf(s).scenario=el.value;
   else if(/^tr-backup[01]$/.test(el.id)){
     const i=+el.id.at(-1);
     if(!options(s,['SH','FH'][i]).some(p=>p.id===el.value))return true;
     const backup=state(s).backup??=[];
     backup[i]=el.value;save();
   }else return false;
   render();
   $('#'+el.id)?.focus({preventScroll:true});
   return true;
 }
 return {label,view,action,change,schedule,session,side,minutes,match,bonus,pairs,practise,opposition,rehearse};
})();
