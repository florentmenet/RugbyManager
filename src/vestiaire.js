/* Six rubriques, sans état de carrière supplémentaire. Les tuiles lisent le monde courant. */
const Vestiaire=(()=>{
 const tiny=(v,css='')=>`<small class="${css}">${v}</small>`;
function shirt(t=team()){
 const k='vm-shirt';
 const safe=(v,def)=>/^#[0-9a-f]{6}$/i.test(v)?v:def;
 const c=safe(t.color,'#dd0f26'),dark=safe(t.second,'#151419'),trim='#fceae3';
 const light=Number.parseInt(dark.slice(1,3),16)*.3+Number.parseInt(dark.slice(3,5),16)*.6+Number.parseInt(dark.slice(5,7),16)*.1>160;
 const path='M83 11 L110 3 Q150 18 190 3 L217 11 275 42 300 119 243 145 228 115 229 283 Q151 299 71 283 L72 115 57 145 0 119 25 42Z';
 return `<svg class="kit kit-h" viewBox="-4 -10 308 318" aria-hidden="true">
 <defs>
 <clipPath id="${k}clip"><path d="${path}"/></clipPath>
 <linearGradient id="${k}shine" x1="0" x2="95%" y1="0" y2="35%"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".23" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-opacity=".5"/></linearGradient>
 <linearGradient id="${k}shadow" x2="95%" y2="10%"><stop stop-opacity=".68"/><stop offset=".42" stop-opacity=".18"/><stop offset="1" stop-opacity="0"/></linearGradient>
 <linearGradient id="${k}light" x2="60%" y2="92%"><stop stop-color="white" stop-opacity=".32"/><stop offset=".2" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-opacity=".06"/><stop offset=".95" stop-opacity=".3"/></linearGradient>
 <pattern id="${k}grid" width="2.8" height="3" patternUnits="userSpaceOnUse"><circle cx=".6" cy=".6" r=".47" opacity=".38"/><path d="M1 2h.75" stroke="#fff" stroke-opacity=".14" stroke-width=".5"/></pattern>
 </defs>
 <g clip-path="url(#${k}clip)">
 <rect width="300" height="302" fill="${c}"/>
 <path fill="${dark}" d="M0 0H107L96 23Q68 57 66 137L0 148ZM300 0H193L204 23Q232 57 234 137L300 148Z"/>
 <path fill="none" stroke="${c}" stroke-width="5" d="M-2 108L64 134 M302 108L236 134"/>
 <path fill="none" stroke="${trim}" stroke-width="1.5" opacity=".6" d="M90 10Q58 63 65 113M210 10Q242 63 235 113"/>
 <g fill="${dark}"><path d="M56 113L151 141 246 113V168L151 194 56 168Z"/><path d="M56 174L151 200 245 174V178L151 204 56 178Z"/></g>
 <path d="M69 68Q78 115 117 151Q85 132 85 107L92 269L63 290Z" fill="url(#${k}shadow)"/>
 <path d="M233 50Q226 110 196 130Q223 122 222 94L201 233L228 288Z" fill="#06020b" opacity=".23"/>
 <path fill="url(#${k}shadow)" d="M66 158Q103 218 198 220Q107 225 66 158M65 220Q90 253 205 256Q103 276 65 220M202 5L260 36L274 86Z"/>
 <path fill="#fff" opacity=".13" d="M66 198Q106 251 210 235Q113 267 66 198M81 22L37 60 17 102Z"/>
 <path d="M99 2Q150 20 201 2Q198 37 150 55Q101 37 99 2Z" fill="${dark}"/>
 <path d="M110 8Q150 27 190 8Q177 35 150 42Q123 35 110 8Z" fill="#17121b"/>
 <path d="M108 0Q118 37 150 46Q182 37 192 0" stroke="${c}" fill="none" stroke-width="3"/>
 <path d="M91 80h23l-5 5H86zM93 87h14l-5 4H89z" fill="white"/>
 <g transform="translate(176 61)">${badge(t,42)}</g>
 <g text-anchor="middle" fill="${light?'#18112c':'#fff'}" font-family="Barlow" font-size="21" font-weight="700" letter-spacing="2"><text x="150" y="164">${esc((t.short.length>9?t.abbr:t.short).toUpperCase())}</text></g>
 <rect width="300" height="300" fill="url(#${k}grid)"/><rect width="300" height="300" fill="url(#${k}shine)"/><rect width="300" height="300" fill="url(#${k}light)"/>
 </g></svg>`;
}
function chart(points=[3,6,6,8,7,9,10],width=115,height=40){
 const scale=Math.max(...points)-Math.min(...points)||1;
 const line=points.map((v,i)=>[3+i*(width-6)/(points.length-1),height-5-(v-Math.min(...points))*(height-11)/scale].join(',')).join(' ');
 return `<svg aria-hidden="true" class="spark" viewBox="0 0 ${width} ${height}" style="width:${width}px"><polygon points="3,${height} ${line} ${width-3},${height}" opacity=".085" fill="currentColor"/><polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${width-3}" cy="${line.split(',').pop()}" r="2.8" fill="currentColor"/></svg>`
}
const mark=`<svg viewBox="0 0 48 42" width="39" height="37" fill="none" aria-hidden="true"><path d="M8 11H28L20 16H5L8 11ZM5 19H17L13 24H2ZM2 27H11L9 32H0Z" fill="var(--brand)"/><g transform="rotate(-36 28 21)"><ellipse cx="28" cy="21" rx="20" ry="12.3" fill="currentColor"/><path d="M13 21H43 M23 17V25M28 17V25M33 17V25" stroke="var(--dark)" stroke-width="2.1"/><path d="M17 11Q10 21 17 31M39 11Q46 21 39 31" stroke="var(--brand)" stroke-width="3"/></g></svg>`;
function miniPitch(){
 const points=[[150,27,1],[210,27,2],[270,27,3],[179,55,4],[241,55,5],[122,83,6],[210,83,8],[298,83,7],[181,113,9],[239,113,10],[66,143,11],[156,143,12],[264,143,13],[354,143,14],[210,173,15]];
 return `<svg class="mini-field" aria-hidden="true" viewBox="0 0 420 203">
 <defs>
 <linearGradient id="turf" x2="0" y2="100%"><stop stop-color="#20877b"/><stop offset="1" stop-color="#124846"/></linearGradient>
 <clipPath id="pitch"><path d="M66 9H354L409 193H11Z"/></clipPath>
 </defs>
 <path d="M66 9H354L409 193H11Z" fill="url(#turf)" stroke="#aeffeb" stroke-width="1.5" stroke-opacity=".62"/>
 <g clip-path="url(#pitch)">
 <path d="M0 24H420M0 64H420M0 104H420M0 144H420M0 184H420" stroke="#dcfff2" opacity=".056" stroke-width="20"/>
 <path d="M0 48H420M0 100H420M0 153H420" stroke="#d3fff2" opacity=".46"/>
 <path d="M0 81H420M0 119H420M84 9L35 194M336 9L385 194" fill="none" stroke="#bcfdf1" opacity=".4" stroke-dasharray="6 6"/>
 </g>
 ${points.map(([x,y,n])=>`<g transform="translate(${x} ${y})"><ellipse cy="9" rx="14" ry="7" fill="#041627" opacity=".56"/><circle r="12" stroke="${n===9?'#ffcd67':'#ffb3bb'}" stroke-width="1.5" fill="${/^#[0-9a-f]{6}$/i.test(team().color)&&team().color.toLowerCase()!=='#ffffff'?team().color:'#e52b43'}"/><text y="4.3" font-family="Inter" font-size="12" font-weight="800" text-anchor="middle" fill="#fff">${n}</text></g>`).join('')}</svg>`;
}
function medical(){
 const available=Sim.squad(s).filter(p=>!p.injury).length;
 return `<div class="medical"><svg aria-hidden="true" viewBox="0 0 340 145"><g fill="none" stroke="#95ffe9"><circle cx="170" cy="72" r="67" opacity=".23"/><circle cx="170" cy="72" r="57" opacity=".45" stroke-width="4" stroke-dasharray="1 6"/><path stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M0 75H35L44 65 54 95 75 29 86 83 92 75H108M232 75H250L259 58 269 95 282 47 292 79 299 75H340"/></g></svg><strong>${available}</strong>${tiny(available>1?'disponibles':'disponible')}</div>`
}
const radial=(n,text)=>`<div class="spy"><div></div><b>${n}</b>${tiny(text)}</div>`;
const featureArt=(t,d='')=>`<div class="artnumber">${t}${tiny(d)}</div>`;
 const hubs=['home','equipe','recrutement','competitions','club','plus'];
 const labels={
   home:'Accueil',equipe:'Équipe',recrutement:'Recrutement',competitions:'Compétitions',club:'Club',plus:'Plus',
   inbox:'Messages',squad:'Effectif',lineup:'Composition',infirmerie:'Infirmerie',tactics:'Entraînement',individual:'Plans individuels',strategie:'Tactiques',staff:'Staff',vestiaire:'Vestiaire',
   market:'Transferts',effectif:'Plan d’effectif',reports:'Supervision',deals:'Offres',youth:'Détection',academy:'Centre de formation',espoirs:'Espoirs',
   calendar:'Calendrier',table:'Classement',resultats:'Résultats',cups:'Coupes et tournées',statistiques:'Statistiques',history:'Palmarès',
   board:'Direction',finance:'Finances',infrastructures:'Infrastructures',objectifs:'Objectifs',museum:'Musée',
   journal:'Actualités',career:'Ma carrière',archives:'Archives',commandes:'Commandes',settings:'Sauvegardes',new:'Nouvelle carrière'
 };
 const children=[
   ['inbox'],['squad','lineup','infirmerie','tactics','individual','strategie','staff','vestiaire'],
   ['market','effectif','reports','deals','youth','academy','espoirs'],
   ['calendar','table','resultats','cups','statistiques','history'],
   ['board','finance','infrastructures','objectifs','museum'],
   ['journal','career','archives','commandes']
 ];
 const area=pg=>Math.max(0,hubs.indexOf(pg),children.findIndex(list=>list.includes(pg)));
 const title=pg=>pg==='market'&&nat()?'Sélection':pg==='club'&&nat()?'Fédération':labels[pg]||'Carrière';
 const attr=id=>['settings','new','agenda','continue','search','menu'].includes(id)?`data-act="${id}"`:`data-act="go" data-page="${id}"`;
 const action=(id,body,cls='',label='')=>`<button type="button" class="${cls}" ${attr(id)} ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${body}</button>`;
 const status=(count,single,many)=>count+' '+(count>1?many:single);
 const opponent=(f)=>club(f.home===s.id?f.away:f.home);
 const arrow=()=>icon('arrow-up-right',21);
 const crest=()=>`<div class="crest-stage">${badge(team(),146)}</div>`;
 const sky='<span class="sky"></span>';
 const outfit=()=>`<div class="tshirt">${shirt()}</div>`;
 const giant=k=>`<div class="giant">${icon(k,102)}</div>`;
 const face=(f,z=84)=>`<div class="face">${[f.home,f.away].map(id=>`<div>${badge(club(id),z)}<strong>${esc(club(id).short)}</strong></div>`).join('<div class="vm-vs">VS</div>')}</div>`;
 const card=(id,k,caption,art,style,main=false)=>action(id,`<div class="topname">${icon(k,19)}${title(id)}</div><div class="art">${art}</div><div class="hub-caption"><b>${caption}</b>${arrow()}</div>`,'big-tile panel hubitem '+style+(main?' feature':''),title(id));
 const trio=(...items)=>`<div class="tiles destinations">${items.join('')}</div>`;
 const smallCards=items=>`<div class="quickgrid n${items.length}">${items.map(([id,k,desc,tint])=>action(id,`<div class="miniicon">${icon(k,26)}</div>${arrow()}<span><b>${title(id)}</b>${tiny(desc)}</span>`,'panel quick '+tint,title(id))).join('')}</div>`;
 const matchTitle=(f)=>comp(f).replace(' · J',' · Journée ');
 function home(){
   const list=Agenda.decisions(s),games=Sim.fixtures(s),next=games.filter(f=>!f.score),f=next[0],last=games.filter(f=>f.score).at(-1);
   const item=(id,k,heading,caption,art,css)=>action(id,`<div class="eyebrow">${icon(k,18)}${heading}</div>${art}<div class="hub-caption"><b>${caption}</b>${arrow()}</div>`,'panel big-tile '+css);
   const done=s.week>52;
   const headline=done?'Fin de saison':s.coach.fired?'Poste à trouver':f?matchTitle(f):'Calendrier';
   const match=f?face(f)+tiny(esc(f.venue||club(f.home).stadium)+' &nbsp; · &nbsp; '+when(f.week)):crest()+tiny(done?'Bilan disponible':'Aucun match programmé');
   const central=item('continue','calendar-days',headline,s.duo?'Valider mon tour':s.coach.fired?'Voir les offres':done?'Saison suivante':f&&f.week===s.week?'Jouer le match':'Continuer',sky+match,'focal');
   const reports=Object.keys(s.reports).filter(id=>s.players[id]).length;
   const right=nat()?item('market','users','Sélection','Gérer la liste',radial(s.callups.length,s.callups.length>1?'Convoqués':'Convoqué'),'radar'):
    s.prospects.length?item('youth','scan-search','Détection','Lire les rapports',radial(s.prospects.length,s.prospects.length>1?'Profils à étudier':'Profil à étudier'),'radar'):
    list.length?item('agenda','calendar-clock','Échéances','Voir les décisions',radial(list.length,list.length>1?'Dossiers en cours':'Dossier en cours'),'radar'):
    reports?item('reports','eye','Supervision','Lire les rapports',radial(reports,reports>1?'Joueurs observés':'Joueur observé'),'radar'):
    item('staff','scan-search','Recrutement','Gérer les missions',radial(s.jobs.length,s.jobs.length>1?'Missions en cours':'Mission en cours'),'radar');
   const tiles=`<div class="tiles">${item('lineup','shirt','Mon équipe','Gérer la composition',outfit(),'outfit')}${central}${right}</div>`;
   const row=(id,label,value)=>action(id,`<span>${label}</span>${value}`,'season-line');
   const section=(head,id,link,rows)=>`<section class="panel"><div class="vm-head"><h2>${head}</h2>${action(id,link+icon('chevron-right',14),'textbtn')}</div>${rows}</section>`;
   const r=rank(),b=Calendar.table(Sim.league(s))[r-1],faith=nat()?null:Relations.board(s).faith;
   const state=section('Ma saison',nat()?'career':'board',nat()?'Parcours':'Direction',
     row('table',LEAGUES[team().league],`<b>${place(r)} · ${b?.pts||0} pts</b>`)+
     row('career','Objectif','<b>Top '+s.coach.target+'</b>')+
     row('finance',nat()?'Budget':'Mercato','<b>'+cash(nat()?s.budget:Pricing.room(s))+'</b>')+
     (nat()?row('squad','Disponibles','<b>'+Sim.squad(s).filter(p=>!p.injury).length+' joueurs</b>'):row('board','Confiance',bar(faith)+'<b>'+faith+' %</b>')));
   const month=section('Feuille de route','agenda',Agenda.date(s.week,s.year).toLocaleDateString('fr-FR',{month:'long'}),next.slice(0,3).map(f=>`<button class="vm-game" data-act="game" data-id="${f.week}"><span>${when(f.week)}</span>${badge(opponent(f),31)}<span class="stretch"><b>${esc(opponent(f).short)}</b>${tiny(comp(f))}</span>${tag(s.id===f.home?'DOM':'EXT')}${icon('chevron-right',16)}</button>`).join('')||empty('Aucun match à venir.'));
   const mails=s.news.slice().sort((a,b)=>Number(a.read)-Number(b.read));
   const tasks=section(countMail()||list.length?'À traiter':'Messages récents','inbox','Messages',
     (list.length?`<button data-act="agenda" class="vm-game">${icon('calendar-clock',20)}<span class="stretch"><b>${esc(list[0].title)}</b>${tiny(status(list.length,'décision en attente','décisions en attente'))}</span>${icon('chevron-right',16)}</button>`:'')+
     mails.slice(0,list.length?2:3).map(m=>mailRow(m,true)).join(''));
   return tiles+`<div class="priorities">${tasks}${month}${state}</div>${last?`<button class="vm-last" data-act="game" data-id="${last.week}">${icon('history',16)}Dernier match &nbsp; ${esc(club(last.home).short)} <b>${last.score.join(' – ')}</b> ${esc(club(last.away).short)} ${icon('chevron-right',16)}</button>`:''}`;
 }
 function equipe(){
   const list=Sim.squad(s),injuries=list.filter(p=>p.injury).length;
   return trio(
     card('squad','users',list.length+' joueurs',outfit(),'outfit'),
     card('lineup','shirt','XV de départ · Banc · '+status(Math.max(0,list.length-s.line.length),'réserviste','réservistes'),miniPitch(),'formation',true),
     card('infirmerie','heart-pulse',injuries?status(injuries,'blessé','blessés'):'Aucun blessé',medical(),'med')
   )+smallCards([['tactics','dumbbell',Training.label(s),'golden'],['individual','target',status(list.filter(p=>Development.active(p)).length,'profil actif','profils actifs'),'lilac'],['strategie','clipboard-pen',PLANS[s.tactic],'aqua'],['staff','contact-round','Encadrement sportif','blue'],['vestiaire','messages-square','Capitaine et cadres','pink']]);
 }
 function recrutement(){
   const ids=Sim.league(s).teams.filter(k=>k!==s.id).slice(0,3);
   const art=sky+'<div class="marketart">'+ids.map((k,i)=>badge(club(k),i===1?110:78)).join('')+'</div>';
   const bids=s.deals.filter(d=>Agenda.actionable(s,d));
   const reports=Object.keys(s.reports).filter(id=>s.players[id]).length;
   return trio(
     card('reports','eye',status(s.watch.length,'favori','favoris'),radial(reports,reports>1?'Rapports':'Rapport'),'radar'),
     card('market','arrow-left-right',nat()?'Choisir les internationaux':'Explorer le marché',art,'stadiumtile',true),
     nat()?card('squad','users','Liste des convoqués',featureArt(s.callups.length+' / 36'),'money'):
     card('deals','hand-coins',bids.length?'Offres en cours':'Suivre les négociations',featureArt(bids.length,bids.length?'Dossiers ouverts':'Aucune offre'),'money')
   )+smallCards(nat()?[['staff','user-search','Missions des recruteurs','aqua'],['infirmerie','heart-pulse','Condition physique','pink']]:
    [['effectif','clipboard-list',EffectifUI.caption(),'blue'],['youth','user-search',status(s.prospects.length,'profil à étudier','profils à étudier'),'aqua'],['academy','graduation-cap',s.academy.length+' / '+Finance.academyLimit(s)+' places','pink'],['espoirs','medal',s.youth?.played?.length+' journées disputées','golden']]);
 }
 function competitions(){
   const games=Sim.fixtures(s),unplayed=games.filter(f=>!f.score),last=games.filter(f=>f.score).at(-1);
   const table=Calendar.table(Sim.league(s)),place=table.findIndex(t=>t.id===s.id);
   const podium=table.slice(0,3);
   if(place>2)podium[2]=table[place];
   const upcoming=unplayed.slice(0,3).map(f=>`<div><span>${when(f.week)}</span>${badge(opponent(f),27)}<b>${esc(opponent(f).short)}</b>${tiny(f.home===s.id?'DOM':'EXT')}</div>`).join('');
   const podiumRows=podium.map(t=>`<div><span>${table.indexOf(t)+1}</span>${badge(club(t.id),31)}<b>${esc(club(t.id).short)}</b><strong>${t.pts} pts</strong></div>`).join('');
   const score=last?`<div class="scorepair">${badge(club(last.home),62)}<strong>${last.score.join(' – ')}</strong>${badge(club(last.away),62)}</div>`:giant('history');
   return trio(
     card('calendar','calendar-days','Saison '+season(),upcoming?`<div class="topthree upcoming">${upcoming}</div>`:giant('calendar-days'),'dates'),
     card('table','chart-column-increasing',LEAGUES[team().league],`<div class="topthree">${podiumRows}</div>`,'podium',true),
     card('resultats','list','Derniers résultats',score,'victory')
   )+smallCards([['cups','trophy',nat()?'Tournois internationaux':'Compétitions internationales','golden'],['statistiques','activity',status(table[place]?.tries||0,'essai inscrit','essais inscrits'),'aqua'],['history','medal','Titres de la saison','pink']]);
 }
 function clubHub(){
   const faith=nat()?null:Relations.board(s).faith;
   const flow=[s.budget];
   for(const op of s.ledger.slice(0,12))flow.push(flow.at(-1)-op.amount);
   const art=featureArt(cash(s.budget))+(flow.length>1?chart(flow.reverse(),420,66):'');
   return trio(
     nat()?card('career','user-round','Mon parcours',crest(),'outfit'):card('board','briefcase-business','Confiance de la direction',`<div class="gauge" style="--faith:${faith}%">${faith} %</div>`,'med'),
     card('finance','wallet','Trésorerie',art,'money',true),
     nat()?card('staff','contact-round','Encadrement sportif',giant('users'),'stadiumtile'):card('infrastructures','building-2',esc(team().stadium),sky+crest(),'stadiumtile')
   )+smallCards([['objectifs','target','Top '+s.coach.target+' visé','golden'],['museum','landmark','Records du club','pink']]);
 }
 function plusHub(){
   const next=Sim.next(s);
   return trio(
     card('journal','book-open','Gazette de l’ovalie',sky+(next?face(next,60):crest()),'stadiumtile headline'),
     card('career','user-round',esc(s.manager)+' · '+(nat()?'Sélectionneur':'Entraîneur'),crest(),'outfit',true),
     card('archives','history','Saisons précédentes',giant('history'),'dates')
   )+smallCards([['new','circle-plus','Choisir ou créer un club','golden'],['settings','save','Enregistrer ou importer','pink'],['commandes','gamepad-2','Clavier et tactile','blue']]);
 }
 function medicalPage(){
   const list=Sim.squad(s).filter(p=>!p.injury).sort((a,b)=>a.fitness-b.fitness).slice(0,8);
   return `<div class="stack">${MatchPlan.medical()}<section class="panel">${headline('Condition physique',more('tactics','Entraînement'))}${list.map(p=>`<button class="row scorer border" data-act="player" data-id="${p.id}"><span class="stretch">${esc(p.name)}${tiny(POS[p.pos])}</span><b>${p.fitness} %</b></button>`).join('')}</section></div>`;
 }
 function dressingRoom(){
   const players=Sim.squad(s).sort((a,b)=>Number(b.worry||false)-Number(a.worry||false)||(a.morale??70)-(b.morale??70));
   return `<div class="stack">${Relations.brief()}<section class="panel">${headline('Vie du groupe',more('lineup','Composition'))}
     ${players.map(p=>`<div class="row wrap ph border"><button class="stretch" data-act="player" data-id="${p.id}"><b>${esc(p.name)}</b>${tiny([POS[p.pos],p.id===s.captain?'Capitaine':'',p.id===s.kicker?'Buteur':''].filter(Boolean).join(' · '))}</button>
       ${nat()?tag(p.fitness+' %'):tag('Moral '+(p.morale??70),p.worry?'pink':'')+Relations.button(p)}</div>`).join('')}</section></div>`;
 }
 function stats(){
   const results=Sim.fixtures(s).filter(f=>f.score);
   const total=(field,ours)=>results.reduce((a,f)=>a+(f[field]?.[Number((f.home===s.id)!==ours)]||0),0);
   return `<div class="stack"><section class="panel pad"><h2>Bilan · toutes compétitions</h2><div class="cells">${cell('Matchs',results.length)}${cell('Essais',total('tries',true))}${cell('Points marqués',total('score',true))}${cell('Points encaissés',total('score',false))}</div></section>
   ${bestScorers(Sim.league(s))}<section class="panel">${headline('Mon effectif',more('squad'))}${playerRows(Sim.squad(s).sort((a,b)=>b.season.points-a.season.points),'squad',false)}</section></div>`;
 }
 function results(){
   const recent=Sim.fixtures(s).filter(f=>f.score).reverse();
   return `<section class="panel">${headline(season(),more('calendar','Calendrier'))}${recent.map(gameRow).join('')||empty('Les bilans apparaîtront après le premier match.')}</section>`;
 }
 function archives(){
   return `<div class="stack"><section class="panel">${headline('Parcours par saison',more('history','Palmarès'))}${s.history.map(h=>`<details class="ph border"><summary>${season(h.year)} · ${esc(club(h.id)?.short)} · ${place(h.rank)} en ${LEAGUES[h.league]}</summary><p>${h.w} victoires · ${h.d} nuls · ${h.l} défaites<br>${h.pts} points · ${esc(h.scorer||'Aucun réalisateur')}</p>${divisions(h.access||[])}</details>`).join('')||empty('Votre première saison est en cours.')}</section>${results()}</div>`;
 }
 function controls(){
   return `<section class="panel">${headline('Raccourcis clavier')}
     ${[['← →','Changer de rubrique'],['1 à 6','Accéder directement à une rubrique'],['↑ ↓','Sélectionner une tuile'],['Entrée','Ouvrir la sélection'],['Échap','Revenir aux tuiles'],['/','Rechercher un joueur']].map(([key,text])=>`<div class="row ph border"><kbd>${key}</kbd>${text}</div>`).join('')}
     <p class="padtext">Sur téléphone, balayez les tuiles vers la gauche ou la droite pour changer de rubrique.</p></section>`;
 }
 function mast(){
   const top=hubs.map(id=>`<button type="button" class="vm-tab" data-act="go" data-page="${id}" ${id===hubs[area(page)]?'aria-current="page"':''}>${title(id)}</button>`).join('');
   const mailBadge=countMail()?`<sup>${countMail()}</sup>`:'';
   return `<div class="vm-mast">${action('home',mark+'<span>RUGBY <b>MANAGER</b></span>','vm-logo','Accueil')}
    <nav class="vm-areas" aria-label="Rubriques">${top}</nav>
    <div class="vm-right">${action('search',icon('search',18),'vm-ico vm-search','Rechercher un joueur')}${action('inbox',icon('mail',20)+mailBadge,'vm-ico vm-mail','Messages')}
     ${action('settings',icon('save',18),'vm-ico','Sauvegardes')}
     <div class="actions row"><button data-act="continue">${s.duo?'Mon tour':s.week===53?'Intersaison':'Continuer'} ${icon('chevrons-right',18)}</button><button data-act="menu" aria-label="Options de simulation" aria-expanded="${menu}">${icon('chevron-down',16)}</button>
     ${menu?`<div class="dropdown panel">${s.duo&&s.week!==53?btn('week','Valider une semaine','play'):s.week===53?btn('season','Saison suivante','arrow-right'):btn('week','Simuler une semaine','play')+btn('month','Simuler quatre semaines','fast-forward')+btn('end','Simuler la fin de saison','skip-forward')}</div>`:''}</div>
    </div></div>`;
 }
 function introduction(){
   const main=page==='home',heading=main?esc(team().name):title(page);
   const subtitle=main?esc(s.manager)+' &nbsp; · &nbsp; Saison '+season():esc(team().name)+' &nbsp; · &nbsp; '+season();
   return `<div class="vm-intro">${badge(team(),54)}<div><h1>${heading}</h1>${tiny(subtitle)}</div>${main?form(s.id):''}${action('agenda',icon('calendar-days',17)+(s.week===53?'Fin de saison':when(s.week,'date')),'vm-date','Feuille de route')}</div>`;
 }
 const portals={home,equipe,recrutement,competitions,club:clubHub,plus:plusHub};
 const extra={infirmerie:medicalPage,vestiaire:dressingRoom,statistiques:stats,resultats:results,archives,commandes:controls,
  strategie:()=>Lineup.tactics(),infrastructures:()=>Finance.view(true),objectifs:()=>nat()?Desk.career():Relations.view()};
 function shell(views){
   const hub=hubs[area(page)],main=Object.hasOwn(portals,page);
   const view=main?portals[page]:Object.hasOwn(extra,page)?extra[page]:Object.hasOwn(views,page)?views[page]:home;
   const name=title(page),back=action(hub,icon('arrow-left',17)+title(hub),'vm-back','Retour · '+title(hub));
   const link=page==='squad'&&!nat()?navBtn('effectif','Plan d’effectif','clipboard-list'):page==='lineup'?more('tactics','Entraînement'):page==='tactics'?more('individual','Plans individuels'):page==='individual'?more('tactics','Entraînement'):'';
   const head=main?introduction():`<div class="vm-heading">${back}<h1>${name}</h1>${link}</div>`;
   document.title=name+' · Rugby Manager 3.3';
   return `<div class="vm">${mast()}<main class="vm-stage">${head}${Desk.dual()}<div class="${main?'portal':'vm-detail'}">${view()}</div></main>
     <footer class="vm-footer"><div><kbd>←</kbd><kbd>→</kbd> Rubriques <i></i> <kbd>↑</kbd><kbd>↓</kbd> Sélection <i></i> <kbd>↵</kbd> Ouvrir ${main?'':'<i></i><kbd>Échap</kbd> Retour'}</div>
     ${action('commandes',icon('circle-help',17)+'Commandes','vm-help')}</footer></div>`;
 }
 function navigate(by){go(hubs[(area(page)+by+hubs.length)%hubs.length])}
 function key(e){
   if(busy||s.live||s.duo?.curtain||s.duo?.reveal||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
   if(e.key==='Escape'){
     if($('#overlay').firstChild){closeModal();return}
     if(menu){menu=false;render();return}
     if(page!=='home')go(hubs.includes(page)?'home':hubs[area(page)]);
     return;
   }
   if($('#overlay').firstChild||e.target.closest('input,textarea,select,summary,[contenteditable]'))return;
   if(e.key==='/'){e.preventDefault();searchModal();return}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigate(e.key==='ArrowLeft'?-1:1);return}
   if(/^[1-6]$/.test(e.key)){go(hubs[Number(e.key)-1]);return}
   if(!hubs.includes(page))return;
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     const list=[...document.querySelectorAll('.portal button')],i=list.indexOf(document.activeElement);
     const next=e.key==='ArrowDown'?i+1:(i<0?list.length:i)-1;
     e.preventDefault();list[(next+list.length)%list.length]?.focus();return;
   }
   if(e.key==='Enter'&&!e.target.closest('button,a')){
     e.preventDefault();($('.portal .feature')||$('.portal .focal'))?.click();
   }
 }
 let start;
 document.addEventListener('touchstart',e=>{
   start=e.target.closest('.vm .portal')&&e.touches.length===1?e.touches[0]:null;
 },{passive:true});
 document.addEventListener('touchend',e=>{
   if(!start||s.live||busy||$('#overlay').firstChild)return;
   const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;
   if(Math.abs(x)>75&&Math.abs(x)>2*Math.abs(y))navigate(x>0?-1:1);
   start=null;
 },{passive:true});
 return {title,render:shell,key,mark,shirt};
})();
