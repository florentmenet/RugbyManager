'use strict';
const $=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const icon=(key,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICONS[key]||ICONS.info}</svg>`;
const num=n=>Math.round(n).toLocaleString('fr-FR');
const cash=n=>Math.abs(n)<1000?num(n)+' k€':(n/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' M€';
const signed=n=>n>0?'+'+n:n;
const initials=name=>name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
const norm=str=>String(str).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const tag=(str,cls='')=>`<span class="pill ${cls}">${str}</span>`;
const opt=(obj,k)=>Object.entries(obj).sort(([a],[b])=>Number(b==='')-Number(a==='')).map(([v,label])=>`<option value="${esc(v)}" ${v===String(k??'')?'selected':''}>${esc(label)}</option>`).join('');
const sel=(id,obj,k,label='')=>`<select id="${id}" aria-label="${esc(label||id)}">${opt(obj,k)}</select>`;
const field=(label,content)=>`<label class="field">${label}${content}</label>`;
const more=(page,label='Tout voir')=>`<button class="more" data-act="go" data-page="${page}">${label} ${icon('arrow-right',15)}</button>`;
const btn=(a,title,ico='',cls='',id='')=>`<button data-act="${a}" data-id="${id}" class="btn ${cls}">${ico?icon(ico,16):''}${title}</button>`;
const navBtn=(pg,title,ico='',cls='')=>`<button data-act="go" data-page="${pg}" class="btn ${cls}">${ico?icon(ico,16):''}${title}</button>`;
const empty=message=>`<p class="empty">${message}</p>`;
const headline=(title,extra='',ico='')=>`<div class="ph row between"><h2 class="row">${ico?icon(ico,18):''}${title}</h2>${extra}</div>`;
const season=(year=s.year)=>year+' / '+String(year+1).slice(-2);
const when=(week,kind='short',year=s.year)=>{
 const d=Agenda.date(week,year);
 const cfg={day:'numeric',month:kind==='full'?'long':'short'};
 if(kind==='full'||kind==='date')Object.assign(cfg,{year:'numeric',weekday:kind==='full'?'long':'short'});
 return d.toLocaleDateString('fr-FR',cfg);
};
const KEY='rm26-carriere-v2';
let s,page='home',modal='',current='',menu=false,leagueId='',tab='',offset=0,sortBy='rating',dir=-1,filter={},noticeTimer,busy=false;
const team=()=>Sim.team(s),nat=()=>!!team().national,club=id=>s.teams[id],player=id=>s.players[id]||s.academy.find(p=>p.id===id);
const mine=p=>p.club===s.id||s.callups.includes(p.id);
const pct=p=>Math.round(p);
const rank=(id=s.id)=>Calendar.table(Sim.league(s,club(id).league)).findIndex(t=>t.id===id)+1;
const place=r=>r===1?'1er':r+'e';
const vs=f=>club(f.home===s.id?f.away:f.home);
const comp=(f,id=s.id)=>f.cup?Cups.title(f.cup)+' · '+f.stage:f.stage==='Saison régulière'?LEAGUES[club(id).league]+' · J'+f.round:f.stage;
const countMail=()=>s.news.filter(m=>!m.read).length;
function toast(message){
 const box=$('#toast');box.textContent=message;box.classList.add('visible');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>box.classList.remove('visible'),3200);
}
// Seule la copie locale utilise un tableau de colonnes pour tenir dans le quota.
// Les exports et les cinq emplacements restent des fichiers JSON autonomes.
function compact(world){
 const {players,...rest}=world,rows=Object.values(players);
 const columns=[...new Set(rows.flatMap(p=>Object.keys(p)))];
 const values=rows.map(p=>{
   const row=columns.map(k=>p[k]);
   const i=columns.indexOf('season'),v=p.season;
   row[i]=[v.games,v.minutes,v.tries,v.points];
   while(row.length&&row.at(-1)===undefined)row.pop();
   return row;
 });
 return JSON.stringify({...rest,columns,values});
}
function unpack(v){
 if(!v||v.players||!Array.isArray(v.columns)||!Array.isArray(v.values))return;
 if(v.columns.some(k=>typeof k!=='string'||!/^\w+$/.test(k)||['__proto__','constructor','prototype'].includes(k)))throw Error();
 v.players={};
 for(const row of v.values){
   const p={};
   row.forEach((value,i)=>{if(value!=null)p[v.columns[i]]=value});
   if(!/^p\d+$/.test(p.id)||v.players[p.id])throw Error();
   const [games,minutes,tries,points]=p.season;
   p.season={games,minutes,tries,points};v.players[p.id]=p;
 }
 delete v.columns;delete v.values;
}
function save(){
 Vault.backup(s);
 try{localStorage.setItem(KEY,compact(s));return true}
 catch{toast('Sauvegarde locale indisponible. Exportez votre carrière en fichier.');return false}
}
function restore(raw){
 const v=JSON.parse(raw,(key,value)=>{
   if(['__proto__','constructor','prototype'].includes(key)||typeof value==='string'&&/[<>"\u0000]/.test(value))throw Error();
   return value;
 });
 unpack(v);
 if(![1,2].includes(v?.version)||!v.teams?.[v.id]||v.year<2026||!(v.week>=1&&v.week<=53)||!Array.isArray(v.line)||v.line.length!==23||v.line.some(id=>!v.players[id]))throw Error();
 for(const p of Sim.all(v).concat(v.academy))if(!/^p\d+$/.test(p.id)||!POS[p.pos]||typeof p.rating!=='number'||typeof p.name!=='string')throw Error();
 Sim.recap(v);Rules.migrate(Sim.rebuild(v));Economy.init(v);Duo.validate(v);Briefing.week(v);return v;
}
function loadGame(){
 try{const raw=localStorage.getItem(KEY)||localStorage.getItem('rm26-carriere-v1');if(raw)return restore(raw)}catch{toast('La sauvegarde enregistrée est illisible.')}
 const demo=Sim.create();
 Rules.create(demo,null,74467);
 while(demo.week<16)Sim.tick(demo);
 demo.news.forEach(m=>m.read=true);
 Sim.notify(demo,'Recrutement','Deux recruteurs disponibles','Lancez une mission ciblée ou partez à la recherche de jeunes talents.','staff');
 Sim.notify(demo,'Formation','Le point sur vos jeunes talents','Six espoirs sont en formation. Leurs potentiels se précisent de semaine en semaine.','academy');
 Sim.notify(demo,'Staff technique','Préparer le prochain match','Vous pouvez demander une analyse dans Messages et comparer les XV avant de composer votre équipe.','inbox');
 const note=Briefing.send(demo,Sim.next(demo));if(note)note.read=false;
 return demo;
}
function form(id,limit=5){
 const games=Sim.fixtures(s,id).filter(f=>f.score).slice(-limit);
 return `<span class="form">${games.map(f=>{let mark=!f.winner?'N':f.winner===id?'V':'D';return `<span class="f-${mark}" title="${club(f.home).short} ${f.score.join(' – ')} ${club(f.away).short}">${mark}</span>`}).join('')}</span>`;
}
function tableMarkup(l,brief=false){
 let list=Calendar.table(l);
 const rank=list.findIndex(v=>v.id===s.id);
 if(brief)list=rank<7?list.slice(0,7):[...list.slice(0,4),...list.slice(Math.min(rank-1,list.length-3),Math.min(rank-1,list.length-3)+3)];
 return `<div class="scroll"><table class="stand ${brief?'small':''}"><thead><tr><th>#</th><th>Équipe</th><th>J</th>${brief?'':'<th>G</th><th>N</th><th>P</th><th>BP</th><th>BC</th>'}<th>Diff.</th>${brief?'':'<th>Essais</th><th>Bonus</th><th>Forme</th>'}<th>Pts</th></tr></thead><tbody>
 ${list.map((r,i)=>`<tr class="${r.id===s.id?'chosen':''}" data-act="team" data-id="${r.id}"><td>${brief&&rank>=7&&i>=4?Calendar.table(l).findIndex(x=>x.id===r.id)+1:i+1}</td><td><div class="row">${badge(club(r.id),brief?23:28)}${esc(club(r.id).short)}</div></td><td>${r.played}</td>${brief?'':`<td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.pf}</td><td>${r.pa}</td>`}<td>${signed(r.diff)}</td>${brief?'':`<td>${r.tries}</td><td>${r.bonus}</td><td>${form(r.id)}</td>`}<td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table></div>`;
}
function metric(label,v,ico,pg,cls=''){
 return `<button class="metric" data-act="go" data-page="${pg}"><span class="metricicon ${cls}">${icon(ico,20)}</span><span><small>${label}</small><b>${v}</b></span></button>`;
}
function tabs(choices,active=tab){
 return `<div class="tabs">${Object.entries(choices).map(([key,title])=>`<button data-act="tab" class="${active===key?'on':''}" data-id="${key}">${title}</button>`).join('')}</div>`;
}
function gameRow(f){
 const other=vs(f),played=!!f.score,atHome=s.id===f.home;
 return `<button class="fixture" data-act="game" data-id="${f.week}"><span class="day">${when(f.week)}</span><span class="row opponent">${badge(other,30)}${esc(other.short)}</span><span class="fieldside" title="${atHome?'Domicile':'Extérieur'}">${atHome?'D':'E'}</span><span class="round">${comp(f)}</span><span class="result ${played?(!f.winner?'':f.winner===s.id?'positive':'negative'):''}">${played?f.score.join(' – '):f.week===s.week?'À jouer':'—'}</span>${icon('chevron-right',15)}</button>`;
}
function mailRow(m,compact=false){
 const ico={Analyse:'clipboard-list',Adjoint:'users-round',Formation:'graduation-cap',Match:'trophy',Infirmerie:'heart-pulse',Recrutement:'scan-search',Contrat:'clipboard-pen','Staff technique':'clipboard-list'}[m.section]||'mail';
 return `<button data-act="mail" data-id="${m.id}" class="mailitem row ${m.read?'':'unread'}"><span class="metricicon ${['Formation','Match'].includes(m.section)?'mint':m.section==='Infirmerie'?'pink':''}">${icon(ico,18)}</span><span class="stretch"><small>${esc(m.section)} <span>·</span> ${when(m.week,'short',m.year)}</small><b>${esc(m.title)}</b>${compact?'':`<span class="excerpt">${esc(m.text)}</span>`}</span>${m.read?icon('chevron-right',14):'<i></i>'}</button>`;
}
const rating=n=>`<span class="rating ${n===100?'high apex':n>84?'high':n<68?'low':''}">${n}</span>`;
const bar=(n,color='var(--mint)')=>`<div class="bar"><i style="width:${clamp(n,0,100)}%;background:${color}"></i></div>`;
const potText=p=>{if(p.rating===100)return 'Accompli';const [a,b]=Sim.range(s,p);return a===b?a:a+'–'+b};
const country=p=>(COUNTRY[p.nat]||p.nat)+(p.estimatedNat?' *':'');
const moneyInput=(key,v,min=0)=>`<input type="number" step="1" id="${key}" min="${min}" value="${v}">`;
const potential=p=>{const [a,b]=Sim.range(s,p);return (a+b)/2};
const years=p=>Object.fromEntries(Array.from({length:Math.min(5,p.retire-p.age)},(_,k)=>[k+1,(k+1)+' an'+(k?'s':'')]));
const known=p=>mine(p)||s.academy.includes(p);
const sortVal=(p,key)=>({pot:potential,price:Sim.cost,value:Sim.value,position:p=>KIT.indexOf(p.pos),games:p=>p.season.games,points:p=>p.season.points,tries:p=>p.season.tries,num:p=>s.line.indexOf(p.id)===-1?100:s.line.indexOf(p.id)+1}[key]||((a)=>a[key]))(p);
const track=p=>`<button class="icon ${s.watch.includes(p.id)?'favorite':''}" title="${s.watch.includes(p.id)?'Retirer des favoris':'Suivre ce joueur'}" data-act="watch" data-id="${p.id}">${icon('star',17)}</button>`;
function playerRows(list,kind='squad',sortable=true){
 if(!list.length)return empty('Aucun joueur ne correspond à ces critères.');
 const own=kind==='squad',academy=kind==='academy',market=!own&&!academy;
 const head=(key,title)=>`<th ${sortable&&key?`data-act="sort" data-id="${key}"`:''}>${title}${sortable&&sortBy===key?(dir>0?' ↑':' ↓'):''}</th>`;
 return `<div class="scroll"><table class="players${academy?' academy-list':''}"><thead><tr>${own?head('num','N°'):''}${head('name','Joueur')}${head('position','Poste')}${head('age','Âge')}${head('rating','Gén.')}${head('pot','Potentiel')}
 ${own?head('fitness','Physique')+head('form','Forme')+head('games','MJ')+head('tries','Essais')+head('points','Pts')+(nat()?'':head('contract','Contrat')):academy?head('growth','Progression')+head('','Charge individuelle')+head('','Décision'):head('club','Club')+(nat()?'':head('value','Valeur')+head('price','Indemnité'))+head('','Rapport')+head('','★')}</tr></thead><tbody>
 ${list.map(p=>{const pos=s.line.indexOf(p.id)+1,delta=p.rating-p.initial;return `<tr data-act="player" data-id="${p.id}">
 ${own?`<td>${pos||'–'}</td>`:''}<td><b>${esc(p.name)}</b>${p.id===s.captain?' <em>©</em>':''}${Generations.signal(s,p)?' <span class="staff-signal" title="Profil remarqué · Ouvrir la fiche pour lire l’avis du staff" aria-label="Profil remarqué">'+icon('eye',14)+'</span>':''}<small>${esc(country(p))}${s.strict&&!nat()?(Finance.jiff(p)?' · JIFF':' · non-JIFF'):''}${p.generated?' · Espoir '+p.generated:''}</small>${market?Mercato.interestNote(p):''}</td>
 <td>${PositionsPanel.row(p)}</td><td>${p.age}${p.estimatedAge?'*':''}</td><td>${rating(p.rating)}${delta?` <em>+${delta}</em>`:''}</td><td class="pot">${potText(p)}</td>
 ${own?`<td>${p.injury?tag(p.injury+' sem.','pink'):p.fitness+' %'+bar(p.fitness,p.fitness<75?'#ffb36b':'var(--mint)')}</td><td>${p.form.toFixed(1)}</td><td>${p.season.games}</td><td>${p.season.tries}</td><td>${p.season.points}</td>${nat()?'':`<td>${p.age+1===p.retire?tag('Retraite','pink'):p.contract+' an'+(p.contract>1?'s':'')}</td>`}`:
 academy?`<td>${delta?'+'+delta+' · ':''}${Math.floor(p.growth*100)} %${bar(p.growth*100)}</td><td>${Development.active(p)?.name||programs[p.training]}</td><td>${Youth.buttons(p)}</td>`:
 `<td>${esc(club(p.club)?.short||'Libre')}</td>${nat()?'':`<td>${cash(Sim.value(p))}</td><td>${p.club?cash(Sim.cost(p)):"Libre"}</td>`}<td>${mine(p)?'Effectif':(s.reports[p.id]||0)+' %'}</td><td>${track(p)}</td>`}
 </tr>`}).join('')}</tbody></table></div>`;
}
const programs={auto:'Standard',growth:'Progression intensive',recovery:'Récupération'};
function filtered(){
 const roster=page==='squad',academy=page==='academy',report=page==='reports';
 let list=roster?Sim.squad(s):academy?s.academy:nat()?Sim.pool(s):Sim.all(s);
 if(report)list=list.filter(p=>tab==='watch'?s.watch.includes(p.id):s.reports[p.id]);
 if(page==='market'&&nat()&&tab!=='group')list=list.filter(p=>!mine(p));
 if(page==='market'&&nat()&&tab==='group')list=list.filter(p=>mine(p));
 if(tab==='end')list=list.filter(p=>p.contract===1);
 if(tab==='line')list=list.filter(p=>s.line.includes(p.id));
 if(tab==='reserve')list=list.filter(p=>!s.line.includes(p.id));
 if(filter.generation)list=list.filter(p=>s.year-p.age===Number(filter.generation));
 if(filter.hint==='yes')list=list.filter(p=>Generations.signal(s,p));
 if(filter.flex)list=list.filter(p=>!!Positions.secondary(p).length===(filter.flex==='multi'));
 if(tab==='hurt')list=list.filter(p=>p.injury);
 const {q,pos,maxAge,minRating,division,born}=filter;
 list=list.filter(p=>(!q||norm(p.name+' '+Positions.label(p)+' '+(club(p.club)?.name||'')).includes(norm(q)))&&(!pos||Positions.canPlay(p,pos))&&(!maxAge||p.age<=+maxAge)&&(!minRating||p.rating>=+minRating)&&(!born||p.nat===born)&&(!division||(division==='free'?!p.club:division===club(p.club)?.league)));
 if(filter.interest&&(page==='market'||report)&&!nat()){
   list=list.filter(p=>Business.marketInterest(s,p)===filter.interest);
 }
 const vals=new Map(list.map(p=>[p,sortVal(p,sortBy)]));
 list.sort((a,b)=>{let x=vals.get(a),y=vals.get(b);return dir*(typeof x==='string'?x.localeCompare(y,'fr'):x-y)});
 if(offset>=list.length)offset=0;
 const step=40;
 const note=filter.hint==='yes'?'<p class="padtext">Les recruteurs suivent jusqu’à dix joueurs par génération. Ouvrez une fiche pour lire l’écho du staff. Leurs avis peuvent évoluer au fil des saisons.</p>':'';
 return note+playerRows(list.slice(offset,offset+step),roster?'squad':academy?'academy':'market')+`<div class="ph row between"><small>${num(list.length)} joueur${list.length>1?'s':''} · * Donnée estimée</small>${list.length>step?`<div class="row">${offset?btn('prev','Précédent','chevron-left'):''}${offset+1}–${Math.min(list.length,offset+step)}${offset+step<list.length?btn('next','Suivant','chevron-right'):''}</div>`:''}</div>`;
}
function listPage(){
 const roster=page==='squad',academy=page==='academy',report=page==='reports';
 const options=roster?{all:'Tous',line:'Feuille de match',reserve:'Réservistes',hurt:'Blessés',...nat()?{}:{end:'Fin de contrat'}}:report?{reports:'Rapports',watch:'Favoris'}:nat()?{available:'Disponibles',group:'Convoqués'}:null;
 const heading=academy?`<div><h2>Promotion ${s.year}</h2><p>${esc(s.director.name)} · ${stars(s.director.quality)}</p></div>`:options?tabs(options,tab||Object.keys(options)[0]):`<h2>Marché des joueurs</h2>`;
 const bulk=roster&&tab==='end'&&renewable().length?btn('bulkask','Prolongations groupées','clipboard-pen','primary'):'';
 const amax={'':'Tous les âges',20:'20 ans et moins',23:'23 ans et moins',25:'25 ans et moins',30:'30 ans et moins',35:'35 ans et moins'};
 const cList=Object.fromEntries(Object.entries(COUNTRY).sort((a,b)=>a[1].localeCompare(b[1],'fr')));
 return `<div class="stack">${academy?Releve.academy():''}${report?missionStatus():''}${!roster&&!academy&&!nat()?budgetInfo():''}${page==='market'&&!nat()?Renforts.banner():''}
 <section class="panel"><div class="ph row wrap between">${heading}${bulk||navBtn(roster?'lineup':'staff',roster?'Composition':academy?'Responsable de formation':'Recruteurs',roster?'shirt':'user-search')}</div>
 ${academy?`<div class="row wrap ph between"><span>${s.academy.length} / ${Finance.academyLimit(s)} places · ${s.prospects.length} dossiers en attente</span>${navBtn('youth','Examiner les candidatures','target','primary')}</div><p class="padtext">Envoyez un recruteur depuis Staff ou étudiez les candidatures locales dans Détection à partir de la deuxième saison. Promouvez vos espoirs avant leurs 22 ans.</p>`:''}
 ${nat()&&!roster&&!report?'<p class="padtext">Convoquez ou écartez un joueur depuis sa fiche. Groupe de 23 à 36 joueurs, renforts médicaux possibles.</p>':''}
 <div class="tools row wrap"><input id="q" placeholder="Nom ou club" aria-label="Nom ou club" value="${esc(filter.q||'')}">${sel('pos',{'':'Tous les postes',...POS},filter.pos,'Poste')}
 ${sel('maxAge',amax,filter.maxAge,'Âge maximum')}${!academy?sel('minRating',{'':'Niveau',70:'70 +',75:'75 +',80:'80 +',85:'85 +',90:'90 +'},filter.minRating,'Niveau minimum'):''}
 ${!roster&&!academy&&!nat()?sel('division',{'':'Compétition',free:'Joueurs libres',...Object.fromEntries(Object.entries(LEAGUES).filter(([id])=>s.cal.leagues.some(l=>l.id===id&&!club(l.teams[0]).national)))},filter.division,'Compétition')+sel('born',{'':'Pays',...cList},filter.born,'Pays'):''}
 ${!roster&&!academy&&!nat()?sel('interest',{'':'Intérêt sportif',open:'Intéressés par le club',unknown:'Intérêt à vérifier',closed:'Indisponibles'},filter.interest,'Intérêt pour un transfert définitif'):''}
 ${!roster&&!academy?`<select id="generation" aria-label="Année de naissance"><option value="">Toutes générations</option>${Object.keys(s.generations).reverse().map(k=>`<option value="${k}" ${k===filter.generation?'selected':''}>${k} · ${s.year-k} ans</option>`).join('')}</select>`:''}
 ${sel('flex',{'':'Polyvalence',multi:'Polyvalents',single:'Monopostes'},filter.flex,'Polyvalence')}
 ${sel('hint',{'':'Avis du staff',yes:'Profils remarqués'},filter.hint,'Avis du staff')}
 ${btn('reset','Effacer','x','plain')}</div><div id="rows">${filtered()}</div></section></div>`;
}
function identity(p){
 const cl=club(p.club);
 return `<div class="row identity">${cl?badge(cl,56):icon('user-round',40)}<div class="stretch"><h2>${esc(p.name)}</h2><p>${Positions.label(p)} · ${esc(country(p))} · ${p.age}${p.estimatedAge?'*':''} ans</p><p>${esc(cl?.name|| (s.academy.includes(p)?'Centre de formation':'Joueur libre'))}${p.generated?' · Généré en '+p.generated:''}</p></div>${s.academy.includes(p)?'':track(p)}</div>`;
}
function cell(label,v){return `<div class="cell"><small>${label}</small><strong>${v}</strong></div>`}
function progressLog(p){
 const log=(s.duo?s.careerRecords?.[p.id]:p.record)||[];
 if(!log.length)return '';
 return `<details class="block record"><summary>Suivi de carrière · ${log.length} saison${log.length>1?'s':''}</summary><div class="scroll"><table><thead><tr><th>Saison</th><th>Club</th><th>Gén.</th><th>Pot.</th><th>Min.</th><th>Essais</th><th>Pts</th></tr></thead><tbody>${log.map(([year,id,level,lo,hi,minutes,tries,pts])=>`<tr><td>${season(year)}</td><td>${club(id)?badge(club(id),22):'—'}</td><td>${rating(level)}</td><td class="pot">${level===100?'Accompli':lo===hi?lo:lo+'–'+hi}</td><td>${minutes}</td><td>${tries}</td><td>${pts}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function forecast(p){
 if(p.rating===100)return 'Sommet atteint.';
 if(Generations.signal(s,p)&&p.rating>=p.pot)return 'Les recruteurs restent partagés sur sa marge de progression. Suivez sa forme et ses minutes en match.';
 if(p.age+1===p.retire)return 'Dernière saison avant la retraite. Préparez la relève.';
 if(p.age>=31)return 'Le niveau peut décliner cet été. La récupération aide à tenir le rythme des rencontres.';
 if(p.age>=28)return 'Le staff prévoit une progression plus lente. Le temps de jeu et la qualité des séances restent importants.';
 if(p.pot===99)return 'Projection au sommet de l’échelle du staff.';
 if(p.season.minutes>=750&&p.form>=6.5)return 'Projection en hausse de 1 à 3 points si sa forme reste au moins à 6,5/10 jusqu’en juillet.';
 if(p.season.minutes>=750)return 'Temps de jeu suffisant. Une forme de 6,5/10 en juin débloquera une hausse du potentiel.';
 return (p.season.minutes<150?'Potentiel à risque. ':'')+'Encore '+(750-p.season.minutes)+' minutes et une forme de 6,5/10 en juin pour viser une hausse de 1 à 3 points.';
}
function profile(p){
 const a=s.academy.includes(p),us=mine(p),our=us||a,delta=p.pot-p.lastPot;
 const projection=potText(p);
 const helper=us?forecast(p):a?'L’estimation se précise chaque semaine. La qualité du responsable influe sur la progression.':'Une mission individuelle affine cette estimation. Couverture du rapport de '+(s.reports[p.id]||0)+' %.';
 const offer=nat()?Sim.eligible(p,team())?btn('call',us?'Écarter du groupe':'Convoquer','users','primary',p.id):tag('Non sélectionnable'):a?Youth.buttons(p):Mercato.dealButton(p);
 return `${identity(p)}
 <div class="cells">${cell('Général',rating(p.rating))}${cell('Potentiel',`<span class="pot">${projection}${p.rating!==100&&our&&delta?' ('+signed(delta)+')':''}</span>`)}${cell('Forme',p.form.toFixed(1)+'/10')}${cell('Physique',p.injury?'<span class="negative">'+p.injury+' sem.</span>':p.fitness+' %')}</div>
 <div class="block"><div class="row between"><b>Développement</b>${our?tag('+'+(p.rating-p.initial)+' cette saison','mint'):''}</div>
 <div class="potentialtrack" aria-label="Niveau et marge de progression"><i style="width:${Sim.range(s,p)[1]}%"></i><i style="width:${Sim.range(s,p)[0]}%"></i><i style="width:${p.rating}%"></i></div><p>${helper}</p>
 ${our?`<div class="row between wrap">${p.rating===100?'Sommet atteint':p.rating>=p.pot||p.age>=34?Generations.signal(s,p)?'Sous observation':'Niveau stabilisé':'Prochain point · '+Math.floor(100*p.growth)+' %'}${sel('individual',programs,p.training,'Charge individuelle')}</div>`:''}</div>
 ${our?PositionsPanel.shortcut(p):''}
 <div class="block"><b>Cette saison · toutes compétitions</b><div class="cells">${cell('Matchs',p.season.games)}${cell('Minutes',p.season.minutes)}${cell('Essais',p.season.tries)}${cell('Points',p.season.points)}</div></div>
 ${Generations.hint(s,p)?'<div class="block"><b>Écho du staff</b><p>'+Generations.hint(s,p)+'</p></div>':''}
 ${a?'':`<div class="block"><div class="row between"><b>${p.contract?'Contrat jusqu’en '+(s.year+p.contract):'Sans contrat'}</b><span>${p.contract?cash(p.wage)+'/an':'Libre'}</span></div><p>Valeur sportive · ${cash(Sim.value(p))} &nbsp; / &nbsp; Indemnité estimée · ${cash(Sim.cost(p))} · ${p.career} matchs depuis 2026${p.age+1===p.retire?' · Retraite en juin':''}${p.development?' · Contrat de développement. Un salaire professionnel sera demandé au renouvellement.':''}</p></div>`}
 ${Sport.profile(p)}${Releve.lesson(p)}${Mercato.profile(p)}${progressLog(p)}
 ${p.estimatedAge||p.estimatedNat?'<p>* Âge ou pays estimé à partir de l’effectif. Une nationalité supposée ne donne pas accès à la sélection.</p>':''}
 <div class="modalfoot row wrap">${us&&!p.injury?btn('lu-change','Changer de place','arrow-left-right','',p.id):''}${!our?btn('observe','Observer · 15 k€','eye','',p.id):us&&!nat()&&!p.loan&&!p.joker&&!p.precontract?Business.saleDelay(s,p)?tag('Cession dans '+Business.saleDelay(s,p)+' sem.'):btn('sellask','Céder','arrow-left-right','',p.id):''}${p.loan&&!nat()?'':offer}</div>`;
}
function budgetInfo(){
 const cashOnly=nat()||page==='staff';
 return `<div class="metrics panel">${metric(cashOnly?'Trésorerie':'Budget transferts',cash(cashOnly?s.budget:Pricing.room(s)),'wallet','finance','mint')}${nat()?metric('Convoqués',s.callups.length,'users','squad'):metric('Marge salariale',cash(s.cap-Sim.wages(s)),'hand-coins','finance')}${metric('Recruteurs libres',(2-s.jobs.length)+'/2','scan-search','staff','gold')}</div>`;
}
function stars(n){return `<span class="stars" aria-label="${n} étoiles sur 5">${'★'.repeat(n)}<span>${'★'.repeat(5-n)}</span></span>`}
function staffName(a){return `<div class="row"><span class="avatar">${esc(initials(a.name))}</span><div><b>${esc(a.name)}</b><small>${COUNTRY[a.nat]} · ${stars(a.quality)}</small></div></div>`}
function missionStatus(){
 return `<div class="gridtwo">${s.scouts.map(a=>{
 const job=s.jobs.find(j=>j.staff===a.id);
 return `<section class="panel pad"><div class="row between wrap">${staffName(a)}${job?tag(job.remaining+' sem.','mint'):btn('mission','Nouvelle mission','search','',a.id)}</div>
 ${job?`<p>${esc(player(job.player)?.name||((job.worldU20?'Mondial U20':job.youth?'Centre de formation':'Détection')+' · '+(COUNTRY[job.nat]||'Tous pays')+' · '+(POS[job.pos]||'Tous postes')))}</p>`:''}</section>`}).join('')}</div>`;
}
function staffPage(){
 return `<div class="stack">${budgetInfo()}${missionStatus()}${nat()?'':Coaching.view()}${Desk.veterans()}
 ${nat()?'':`<section class="panel pad"><div class="row between wrap">${staffName(s.director)}${navBtn('academy','Centre de formation','graduation-cap')}</div><p>Votre responsable de formation accélère le développement des jeunes et précise les estimations de potentiel.</p></section>`}
 <section class="panel">${headline('Candidats disponibles',tag('Saison '+season()))}<p class="padtext">Les meilleurs recruteurs identifient plus de joueurs et évaluent mieux leur potentiel. Le coût affiché est payé à l’embauche.</p>
 ${s.staffPool.filter(a=>!nat()||a.role!=='director').map(a=>`<div class="ph row between wrap border">${staffName(a)}<span class="muted">${a.role==='director'?'Responsable de formation':'Recruteur'}</span>${btn('hireask','Engager · '+cash(a.cost),'user-round-plus','',a.id)}</div>`).join('')}</section></div>`;
}
function mission(id){
 const a=s.scouts.find(a=>a.id===id);
 return `${staffName(a)}<div class="block stack">${field('Mission',sel('jobtype',{pro:'Détection · 3 semaines · 40 k€',...nat()?{}:{youth:'Jeunes · 3, 6 ou 9 mois'}},'pro'))}
 ${nat()?'':field('Pays',sel('region',{'':'Tous les pays',...Object.fromEntries(Object.entries(COUNTRY).filter(([k])=>NAME_BANK[k]))},''))}
 <div class="gridtwo" id="jobfilter">${field('Poste',sel('targetpos',{'':'Tous les postes',...POS},''))}${field('Âge maximum',moneyInput('limit',25,17))}</div>
 <div id="yufields" style="display:none"><div class="gridtwo">${field('Durée et coût total',sel('months',{3:'3 mois · 240 k€',6:'6 mois · 480 k€',9:'9 mois · 720 k€'},6))}${field('Profil recherché',sel('archetype',Youth.profiles,'any'))}</div><p>Un rapport toutes les quatre semaines dans Détection. Seuls les joueurs que vous acceptez rejoignent le centre. Sans pays précisé, le recruteur travaille dans le pays du club.</p></div></div><div class="modalfoot">${btn('dispatch','Envoyer en mission','search','primary',id)}</div>`;
}
function bestScorers(l){
 const list=Object.entries(l.scoring||{}).filter(([id])=>player(id));
 if(!list.length)return '';
 const leaders=(i,label)=>`<section class="panel">${headline(label,tag('Top 5'))}${list.slice().filter(([,v])=>v[i]).sort((a,b)=>b[1][i]-a[1][i]).slice(0,5).map(([id,v])=>`<button class="row scorer border" data-act="player" data-id="${id}">${badge(club(v[2]),26)}<span class="stretch">${esc(player(id).name)}</span><b>${v[i]} ${i?'essai'+(v[i]>1?'s':''):'pts'}</b></button>`).join('')||empty('Aucun essai.')}</section>`;
 return `<div class="gridtwo">${leaders(0,'Meilleurs réalisateurs')}${leaders(1,'Meilleurs marqueurs d’essais')}</div>`;
}
function tablePage(){
 const l=Sim.league(s,leagueId||team().league),finals=l.fixtures.filter(f=>f.stage!=='Saison régulière').concat((s.cal.cross||[]).filter(f=>f.access?(f.access===l.id||l.teams.includes(f.home)):l.id.startsWith('NAT2')));
 const rounds=[...new Set(l.fixtures.map(f=>f.round))],r=+tab||l.fixtures.find(f=>!f.score)?.round||rounds.at(-1);
 const results=matches=>matches.map(f=>`<div class="ph border row between wrap"><small>${when(f.week)} · ${f.stage}</small><div class="row"><span>${esc(club(f.home).short)}</span>${badge(club(f.home),25)}${tag(f.score?f.score.join(' – '):'VS')}${badge(club(f.away),25)}<span>${esc(club(f.away).short)}</span>${f.shootout?tag('T.a.b. '+f.shootout.join('–')):''}</div></div>`).join('');
 return `<div class="stack"><section class="panel">${headline(l.champion?'Champion · '+esc(club(l.champion).name):'Saison régulière',sel('competition',Object.fromEntries(s.cal.leagues.map(q=>[q.id,LEAGUES[q.id]])),l.id,'Compétition'),'trophy')}
 ${tableMarkup(l)}<p class="padtext">4 pts par victoire, 2 pour un nul. Bonus offensif pour ${['TOP14','PROD2','SR','JPN','SOUTH'].includes(l.id)||l.id.startsWith('NAT')?'3 essais de plus que l’adversaire':'4 essais marqués'}. Bonus défensif en cas de défaite de ${['TOP14','PROD2'].includes(l.id)?5:7} points ou moins.</p></section>
 ${finals.length?`<section class="panel">${headline('Phases finales')}${results(finals)}</section>`:''}
 ${bestScorers(l)}
 <section class="panel">${headline('Rencontres',sel('round',Object.fromEntries(rounds.slice(0,l.rounds).map(x=>[x,'Journée '+x])),Math.min(r,l.rounds),'Journée'))}${results(l.fixtures.filter(f=>f.round===Math.min(r,l.rounds)))}</section></div>`;
}
function calendar(){
 let list=Sim.fixtures(s).filter(f=>tab==='past'?f.score:tab==='soon'?!f.score:true);
 return `<section class="panel">${headline(season(),tabs({all:'Saison',soon:'À venir',past:'Résultats'},tab||'all'))}${list.map(gameRow).join('')||empty('Aucun match sur cette période.')}</section>`;
}
function finance(){
 return `<div class="stack">${budgetInfo()}${nat()?'':Pricing.statement()}${nat()?'':`<section class="panel pad"><h2>Masse salariale</h2><p>${cash(Sim.wages(s))} utilisés sur ${cash(s.cap)} par an.</p>${bar(100*Sim.wages(s)/s.cap)}</section>`}
 ${nat()?'':Finance.overview()+Finance.view()}<section class="panel">${headline('Dernières opérations',tag('En euros'))}${s.ledger.map(v=>`<div class="ph border row between"><span class="muted">${when(v.week,'date',v.year)}</span><span class="stretch">${esc(v.label)}</span><b class="${v.amount<0?'negative':'positive'}">${v.amount>0?'+':''}${cash(v.amount)}</b></div>`).join('')||empty('Aucune opération.')}</section></div>`;
}
function divisions(rows,focus=false){
 const name=id=>esc(club(id)?.short);
 const names=ids=>ids.map(name).join(' et ');
 const list=rows.filter(q=>!focus||[q.up,q.down,q.home,q.away,...q.promoted||[],...q.relegated||[]].includes(s.id));
 if(!list.length)return '';
 return `<section class="panel">${headline('Montées et descentes','','arrow-left-right')}${list.map(q=>{
   const high=LEAGUES[q.upper],low=LEAGUES[q.lower]||'Nationale 2';
   if(q.promoted)return `<div class="ph border"><b>${names(q.promoted)} montent en Nationale.</b><p>${q.relegated.length?names(q.relegated)+' descendent en Nationale 2.':'La Nationale passe de 14 à 16 clubs.'}</p></div>`;
   const lower=q.winner===q.home?q.away:q.home;
   return `<div class="ph border"><b>${name(q.up)} monte en ${high} · ${name(q.down)} descend en ${low}</b>
    <p>Barrage · ${name(q.home)} ${q.score?q.score.join(' – '):' / '} ${name(q.away)} ${q.shootout?'(tirs au but '+q.shootout.join(' – ')+')':''}</p>
    ${q.winner?`<span class="positive">${name(q.winner)} jouera en ${high}.</span> ${name(lower)} jouera en ${low}.`:tag('À jouer le '+when(q.week))}</div>`;
 }).join('')}</section>`;
}
const winners=rows=>Object.entries(rows).filter(([k])=>!['NAT2B','NAT2C','NAT2D'].includes(k));
const divisionName=id=>id==='NAT2A'?'Nationale 2':LEAGUES[id];
function history(){
 const r=Sim.recap(s);
 return `<div class="stack"><section class="panel">${headline('Bilan '+season(),s.week===53?btn('season','Saison suivante','arrow-right','primary'):tag('En cours'),'medal')}
 <div class="pad"><div class="cells">${cell('Classement',place(r.rank))}${cell('Victoires',r.w)}${cell('Points',r.pts)}${cell('Essais',r.tries)}</div>
 <p>Meilleur marqueur du groupe · ${esc(r.scorer)}</p>${r.retirees.length?`<p>Retraites prévues en juin · ${esc(r.retirees.join(', '))}</p>`:''}
 ${!nat()&&r.expired.length?`<p>Contrats à renouveler avant juillet · ${esc(r.expired.join(', '))}</p>${navBtn('squad','Gérer les contrats','clipboard-pen')}`:''}</div></section>
 ${divisions(Rules.outcomes(s))}
 <section class="panel">${headline('Champions en '+(s.year+1))}${winners(r.winners).map(([k,id])=>`<div class="ph row between border"><span>${divisionName(k)}</span>${id?`<span class="row">${badge(club(id),26)}${esc(club(id).name)}</span>`:tag('En cours')}</div>`).join('')}</section>
 <section class="panel">${headline('Votre palmarès',tag(s.history.filter(x=>x.champion===s.id&&x.id===s.id).length+' titre(s)'))}${s.history.map(h=>`<details class="pad border"><summary>${season(h.year)} · ${esc(club(h.id)?.short)} · ${LEAGUES[h.league]} · ${place(h.rank)} · ${h.pts} pts ${h.champion===h.id?' · Champion':''}</summary><p>${h.w} victoires · ${h.d} nuls · ${h.l} défaites · ${esc(h.scorer)}</p><p>Retraites · ${esc(h.retirees.join(', ')||'Aucune')}</p>${divisions(h.access||[])}${winners(h.winners).map(([k,id])=>`<p>${divisionName(k)} · ${esc(club(id)?.name)}</p>`).join('')}</details>`).join('')||empty('Votre première saison est en cours.')}</section></div>`;
}
function inbox(){
 return `<div class="stack">${Briefing.toolbar()}<section class="panel">${headline(countMail()+(countMail()>1?' non lus':' non lu'),btn('readall','Tout marquer comme lu','check'))}${s.news.filter(Briefing.matches).map(m=>mailRow(m)).join('')||empty('Aucun message dans ce filtre.')}</section></div>`;
}
const inboxTitle=pg=>Vestiaire.title(pg);
function render(){
 if(s.duo?.curtain||s.duo?.reveal){$('#app').innerHTML=Duo.screen();return}
 if(s.live){$('#app').innerHTML=`<main class="matchmain">${Live.view(s.live)}</main>`;return}
 const views={board:Relations.view,cups:Cups.view,journal:Desk.journal,career:Desk.career,museum:Desk.museum,youth:Youth.view,espoirs:Youth.espoirs,deals:Mercato.view,inbox,squad:listPage,market:listPage,academy:listPage,staff:staffPage,reports:listPage,lineup:()=>Heritage.brief()+Lineup.view()+Relations.brief(),table:tablePage,calendar,history,tactics:Training.view,individual:PositionsPanel.view,finance};
 $('#app').innerHTML=Vestiaire.render(views);
}
function go(pg){
 if(nat()&&['academy','youth','espoirs','deals','board'].includes(pg)){
   if(s.alt){Office.swap(s);save()}else pg='home';
 }
 closeModal();menu=false;page=pg;tab='';filter={};offset=0;sortBy=pg==='squad'?'num':'rating';dir=pg==='squad'?1:-1;leagueId='';
 render();window.scrollTo(0,0);
}
function closeModal(){
 $('#overlay').innerHTML='';document.body.classList.remove('locked');modal='';current='';
}
function openModal(title,content,wide=false){
 $('#overlay').innerHTML=`<div class="modalbg"><div class="dialog panel ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="ph row between"><h2>${esc(title)}</h2><button class="icon" data-act="close" aria-label="Fermer">${icon('x',21)}</button></div><div class="modalbody">${content}</div></div></div>`;
 document.body.classList.add('locked');
}
function modalPlayer(id){
 const p=player(id);
 if(p){current=id;modal='player';openModal('Fiche joueur',profile(p))}
}
function newClubs(id){
 const list=DATA.clubs.concat(NATIONAL).filter(t=>t.league===id);
 return list.map(t=>`<button class="choice row" data-act="choose" data-id="${t.id}">${badge(t,39)}<span class="stretch"><b>${esc(t.name)}</b><small>${esc(t.stadium)}</small></span>${icon('chevron-right',17)}</button>`).join('');
}
function newGame(){
 openModal('Nouvelle carrière',`<div class="gridtwo">${field('Nom du manager',`<input id="manager" maxlength="28" value="${esc(s.manager)}">`)}${field('Championnat ou sélection',sel('pickleague',Object.fromEntries(Object.entries(LEAGUES).filter(([k])=>DATA.clubs.concat(NATIONAL).some(t=>t.league===k))),team().league))}</div>
 <p>${DATA.clubs.length} clubs et ${NATIONAL.length} sélections · Début en juillet 2026</p>
 <div class="gridtwo">${field('Âge',moneyInput('managerAge',36,18))}${field('Nationalité',sel('managerNat',COUNTRY,'FRA'))}<label class="row"><input type="checkbox" class="renew" id="strict">Règles JIFF et plafond renforcé</label><label class="row"><input type="checkbox" class="renew" id="dismiss">Licenciement possible</label></div>${Duo.settings()}${Desk.custom()}<p>Choisissez l’équipe à reprendre ou à remplacer</p>
 <div id="clubgrid" class="gridtwo">${newClubs(team().league)}</div>`,true);
 $('.createbox').hidden=!!NATIONAL.find(t=>t.league===$('#pickleague').value);
 $('#clubgrid').innerHTML=newClubs($('#pickleague').value);
}
function settings(){
 openModal('Ma carrière',`<div class="row">${badge(team(),49)}<div><h2>${esc(s.manager)}</h2><p>${esc(team().name)} · ${season()}</p></div></div><div class="block stack">
 ${btn('save','Sauvegarder dans ce navigateur','save','primary')}${btn('export','Exporter la carrière (.json)','download')}${btn('import','Importer une carrière','upload')}${btn('new','Nouvelle carrière','circle-plus')}</div>
 ${Vault.view()}<p>La sauvegarde automatique utilise ce navigateur. Exportez un fichier avant de changer d’appareil ou de commencer une nouvelle partie.</p>
 <details><summary>Règles et sources · Version 3.2</summary><p>La partie de découverte démarre à Toulouse après cinq journées simulées. « Nouvelle carrière » repart au premier samedi de juillet. Continuez jusqu’au prochain match, jouez-le en direct ou utilisez le menu de simulation. Une saison compte 52 semaines. Le champion de Pro D2 remplace le 14ᵉ du Top 14. Le finaliste battu reçoit le 13ᵉ en barrage. Le même principe relie Nationale et Pro D2.</p>
 <p>La projection du staff est réévaluée en juillet. Les profils remarqués partagent des indices, sans garantie de réussite. Minutes, âge et forme font varier la projection. Le staff réduit l’incertitude et accompagne les espoirs. Les retraites interviennent de 38 à 42 ans.</p><p>Effectifs 2026 et 2026–27 issus de It’s Rugby, Japan Rugby League One et Wikipédia. Les données signalées par * sont estimées. Les contrats, notes, budgets, calendriers, sélections et blessures sont simulés. Les joueurs générés sont signalés. Détails et crédits dans le dossier source.</p></details>`);Vault.opened();
}
function searchModal(){
 openModal('Recherche de joueurs',`<input type="search" class="full" id="searchall" placeholder="Nom, club ou pays" aria-label="Nom, club ou pays"><div id="hits"></div>`);
 $('#searchall').focus();hits('');
}
function hits(q){
 const value=norm(q);
 $('#hits').innerHTML=Sim.all(s).concat(s.academy).filter(p=>!value||norm(p.name+' '+Positions.label(p)+' '+(club(p.club)?.name||'')+' '+country(p)).includes(value)).sort((a,b)=>b.rating-a.rating).slice(0,30).map(p=>`<button data-act="player" data-id="${p.id}" class="hit row">${p.club?badge(club(p.club),29):icon('user-round',28)}<span class="stretch"><b>${esc(p.name)}</b><small>${Positions.label(p)} · ${esc(club(p.club)?.short||'Sans club')}</small></span>${rating(p.rating)}</button>`).join('')||empty('Aucun joueur trouvé.');
}
function confirmBox(title,body,act,id='',cta='Confirmer'){
 openModal(title,body+`<div class="modalfoot row wrap">${btn('close','Annuler')}${btn(act,cta,'check','primary',id)}</div>`);
}
function showGame(week){
 const f=Sim.fixtures(s).find(v=>v.week===+week);
 if(!f)return;
 if(f.score){
  if(!f.details?.events||!f.details?.stats)return openModal('Bilan · '+when(f.week,'date'),`<p>${comp(f)} · ${esc(f.venue||club(f.home).stadium)}</p><h2>${esc(club(f.home).short)} ${f.score.join(' – ')} ${esc(club(f.away).short)}</h2><p>Essais · ${f.tries.join(' – ')}. Le détail de cette rencontre antérieure à votre arrivée est indisponible.</p>`);
  openModal('Bilan · '+when(f.week,'date'),Live.view({...f.details,venue:f.venue,neutral:f.neutral,cup:f.cup,stage:f.stage,round:f.round,derby:Office.derby(s,f),score:f.score,tries:f.tries,home:club(f.home),away:club(f.away),done:true,minute:80,shootout:f.shootout},true),true);
 }else{
  openModal(when(f.week,'full'),`<div class="row identity">${badge(vs(f),56)}<div><h2>${esc(vs(f).name)}</h2><p>${comp(f)} · ${esc(f.venue||club(f.home).stadium)}</p>${form(vs(f).id)}</div></div><p>${club(vs(f).id).temporary?'Sélection en tournée':place(rank(vs(f).id))+' au classement'} · ${f.home===s.id?'Domicile':'Extérieur'}</p><div class="modalfoot row wrap">${btn('team','Voir le groupe','users','',vs(f).id)}${navBtn('lineup','Composition','shirt')}${f===Sim.next(s)?btn('continue','Aller au match','play','primary'):''}</div>`);
 }
}
function renewable(){
 return nat()?[]:Sim.squad(s).filter(p=>!p.loan&&!p.joker&&!p.precontract&&p.contract===1&&p.retire>p.age+1).map(p=>({p,w:Math.ceil(.95*Sim.pay(p)),years:Math.min(3,p.retire-p.age)})).sort((a,b)=>(a.w-a.p.wage)-(b.w-b.p.wage));
}
function bulkAsk(){
 const list=renewable();
 confirmBox('Prolongations groupées',`<p>Choisissez les joueurs à conserver. Chaque contrat couvre trois saisons au maximum, saison en cours comprise.</p>
 <div class="stack">${list.map(({p,w,years})=>`<label class="row"><input type="checkbox" class="renew" value="${p.id}" checked>${rating(p.rating)}<span class="stretch">${esc(p.name)}<small>${POS[p.pos]} · ${p.age} ans</small></span><b>${w} k€/an</b><span>${years} ans</span></label>`).join('')}</div>
 <div class="block" id="renewtotal"></div>`,'bulk','','Prolonger');
 checkPayroll();
}
function checkPayroll(){
 const ids=new Set([...document.querySelectorAll('.renew:checked')].map(e=>e.value));
 const list=renewable().filter(r=>ids.has(r.p.id));
 const room=s.cap-Sim.wages(s)-list.reduce((v,r)=>v+r.w-r.p.wage,0);
 $('#renewtotal').textContent=ids.size+' contrat(s) · Marge salariale après signature de '+num(room)+' k€';
 $('#renewtotal').classList.toggle('negative',room<0);
 document.querySelector('[data-act="bulk"]').disabled=room<0||!ids.size;
 return room>=0?list:[];
}
function nextSeason(){
 const h=Sim.recap(s);
 const closing=Agenda.decisions(s).filter(a=>a.type==='academy'||a.type==='negotiation');
 confirmBox('Passer en juillet '+(s.year+1),`<p>Votre saison se termine à la ${h.rank===1?'première':h.rank+'e'} place de la phase régulière. Champion · ${esc(club(h.champion)?.name)}.</p>
 ${Agenda.warning(closing)}
 ${divisions(Rules.outcomes(s),true)}${!nat()&&Finance.saved(s)?`<p>Versement prévu dans la réserve du club · ${cash(Finance.saved(s))}.</p>`:''}<p>Retraites · ${esc(h.retirees.join(', ')||'Aucune')}</p>${!nat()?`<p>Sans prolongation, ces joueurs quitteront le club. ${esc(h.expired.join(', ')||'Aucun joueur concerné.')}</p>${btn('expiry','Gérer les fins de contrat','clipboard-pen')}`:''}<p>Le potentiel de chaque joueur sera réévalué.</p>`,'newseason','','Saison suivante');
}
function finish(msg=''){
 closeModal();save();render();if(msg)toast(msg);
}
function operation(error,msg){
 if(error)return toast(error);
 finish(msg);
}
function stopAtBarrage(){
 const access=s.cal.cross.find(f=>f.access&&!f.score&&f.week===s.week&&[f.home,f.away].includes(Office.host(s)));
 if(!access)return false;
 if(nat()&&s.alt)Office.swap(s);
 save();go('home');toast('Barrage d’accession à jouer. Simulez une semaine pour le déléguer.');
 return true;
}
function advance(until=0,confirmed=false){
 if(s.duo)return Duo.confirm(until);
 if(s.coach.fired){go('career');return toast('Choisissez votre prochain poste.')}
 if(s.week===53){if(nat()&&s.alt){Office.swap(s);save();go('history')}return nextSeason();}
 const long=until>s.week+1;
 if(long&&stopAtBarrage())return;
 if(!confirmed&&Agenda.guard(until))return;
 if(!until&&Releve.stop(s))return;
 closeModal();menu=false;
 busy=true;$('#overlay').innerHTML=`<div class="modalbg simulation"><div class="panel pad row">${icon('calendar-clock',24)}Simulation en cours…</div></div>`;
 setTimeout(()=>{
  try{
   const report=s.ylog[0];
   const pendingOffers=new Set(s.deals);
   while(s.week<53&&(until?s.week<until:Sim.next(s)?.week!==s.week)){
    if(!until&&s.alt&&Sim.fixtures(s,s.alt.id).some(f=>!f.score&&f.week===s.week)){Office.swap(s);break}
    if(!Sim.tick(s))break;
    if(!until&&Releve.stop(s))return;
    if(long&&stopAtBarrage())return;
    const newOffers=until?[]:s.deals.filter(offer=>!pendingOffers.has(offer)&&Agenda.actionable(s,offer));
    if(newOffers.length){
     save();
     go('home');
     Agenda.monthly(newOffers,s.ylog[0]!==report);
     return;
    }
    if(!until&&s.ylog[0]!==report){
     go('youth');save();toast('Nouveau rapport de détection. Choisissez les jeunes à inviter.');return;
    }
   }
   if(!until&&s.week<=52){
    const note=Briefing.current(s);
    if(note&&!note.read){go('home');Briefing.open(note);return}
    const problem=Finance.check(s);if(problem){save();go('lineup');toast(problem);return}Sim.start(s)}
   save();go(s.week===53?'history':'home');
  }finally{
   busy=false;
   if($('#overlay .simulation'))closeModal();
  }
 },20);
}
let pending;
function handle(act,d){
 if((s.duo?.curtain||s.duo?.reveal)&&!act.startsWith('duo-'))return;
 const id=d.id,p=player(id);
 if(Direct.action(act,d)||Briefing.action(act,d)||Heritage.action(act,d)||Duo.action(act,d)||PositionsPanel.action(act,d)||MatchPlan.action(act,d)||Training.action(act,d)||Youth.action(act,d)||Relations.action(act,d)||Coaching.action(act,d)||Live.action(act,d)||Lineup.action(act,d)||Cups.action(act,d)||Finance.action(act,d)||Sport.action(act,d)||Mercato.action(act,d)||Vault.action(act,d)||Desk.action(act,id))return;
 switch(act){
 case 'go':return go(d.page);
 case 'close':return closeModal();
 case 'menu':menu=!menu;return render();
 case 'settings':return settings();
 case 'new':return newGame();
 case 'choose':{
   const manager=$('#manager').value.trim().replace(/[<>"\u0000]/g,'')||'Alex Martin';

   const t=DATA.clubs.concat(NATIONAL).find(t=>t.id===id);const partner=Duo.options(t);
   if(partner===false)return toast('Choisissez deux clubs différents pour jouer à deux.');
   pending={id,partner,...Desk.options(t)};
   return confirmBox('Démarrer une carrière',`<div class="row">${badge(pending.custom||t,50)}<div><h2>${pending.custom?esc(pending.custom.name)+' remplace ':''}${esc(t.name)}</h2><p>${esc(manager)} · ${t.national?'Sélectionneur':'Entraîneur'}</p></div></div>${partner?'<p>Second manager · '+esc(partner.manager)+' · '+esc(DATA.clubs.find(c=>c.id===partner.id).name)+'</p>':''}<p>Votre sauvegarde locale sera remplacée. Vous pouvez d’abord exporter la partie en cours.</p>${btn('export','Exporter la partie actuelle','download')}`,'startnew','','Commencer');
 }
 case 'startnew':Vault.reset();s=Desk.start(pending);pending=null;save();return go('home');
 case 'save':if(save()){closeModal();toast('Carrière sauvegardée.')}return;
 case 'export':{
   const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
   link.download='Rugby-Manager-'+s.id+'-'+s.year+'-S'+s.week+'.json';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;
 }
 case 'import':$('#import').click();return;
 case 'loadfile':Vault.reset();s=pending;pending=null;save();go('home');return toast('Sauvegarde importée.');
 case 'search':return searchModal();
 case 'tab':tab=id;offset=0;return render();
 case 'game':return showGame(id);
 case 'player':return modalPlayer(id);
 case 'team':{
    const list=(club(id).temporary?Sim.all(s).filter(q=>q.eligible&&['ENG','IRL','WAL','SCO'].includes(q.nat)):Sim.pool(s,club(id))).sort((a,b)=>b.rating-a.rating);
    return openModal(club(id).name,Economy.dossier(club(id),list)+playerRows(list,'market',false),true);
 }
 case 'agenda':return Agenda.monthly();
 case 'agenda-item':return Agenda.openItem(d);
 case 'agenda-proceed':return advance(Number(id),true);
 case 'continue':return advance();
 case 'week':return advance(s.week+1);
 case 'month':return advance(s.week+4);
 case 'end':return confirmBox('Simuler jusqu’en juin',`<p>Le staff jouera les matchs restants et s’arrêtera avant un éventuel barrage d’accession de votre club. Vous pourrez renouveler les contrats avant juillet. Les offres reçues pendant la simulation seront laissées sans réponse.</p>${Agenda.warning(Agenda.expiring(s,53))}${s.prospects.length||s.jobs.concat(s.alt?.jobs||[]).some(j=>j.youth)?'<p>La simulation longue laisse passer les rapports mensuels. Certains dossiers de jeunes pourront expirer. Utilisez « Continuer » pour examiner chaque rapport.</p>':''}`,'simend','','Simuler');
 case 'simend':return stopAtBarrage()||advance(53,true);
 case 'season':return advance();
 case 'newseason':Sim.newSeason(s);save();return go(s.coach.fired?'career':'home');
 case 'expiry':go('squad');tab='end';return render();
 case 'bulkask':return bulkAsk();
 case 'bulk':{
    const list=checkPayroll().sort((a,b)=>(a.w-a.p.wage)-(b.w-b.p.wage));
    const signed=list.filter(({p,w,years})=>!Sim.transfer(s,p,0,w,years));
    return finish(signed.length+' prolongation(s) signée(s).'+(signed.length<list.length?' Certains contrats restent à négocier.':''));
 }
 case 'readall':s.news.forEach(m=>m.read=true);return finish();
 case 'mail':{
    const m=s.news.find(m=>m.id===+id);if(!m)return;
    if(m.report||m.advice)return Briefing.open(m);
    m.read=true;save();render();
    return openModal(m.section,`<p>${when(m.week,'full',m.year)}</p><h2>${esc(m.title)}</h2><p>${esc(m.text)}</p><div class="modalfoot">${navBtn(m.link,inboxTitle(m.link),'arrow-right','primary')}</div>`);
 }
 case 'reset':filter={};offset=0;return render();
 case 'sort':dir=sortBy===id?-dir:['num','name','position','age'].includes(id)?1:-1;sortBy=id;offset=0;return render();
 case 'prev':case 'next':offset+=act==='prev'?-40:40;render();return window.scrollTo(0,0);
 case 'watch':{
   if(s.watch.includes(id))s.watch=s.watch.filter(x=>x!==id);else s.watch.push(id);
   save();render();if(modal==='player')modalPlayer(id);else document.querySelectorAll('.dialog [data-act="watch"]').forEach(b=>b.classList.toggle('favorite',s.watch.includes(b.dataset.id)));return;
 }
 case 'call':{
    if(!nat()||!Sim.eligible(p,team()))return;
    if(mine(p)){
      if(Sim.squad(s).filter(q=>!q.injury&&p!==q).length<23)return toast('Vous devez disposer de 23 joueurs en état de jouer.');
      s.callups=s.callups.filter(x=>x!==id);
    }else{
      if(s.callups.length>=36)return toast('Libérez d’abord une place dans les 36 convoqués.');
      s.callups.push(id);
    }
    Sim.plan(s);return finish('Groupe mis à jour.');
 }
 case 'deal':return openModal(mine(p)?'Prolongation' :'Offre de contrat',Mercato.deal(p));
 case 'sellask':return confirmBox('Céder le joueur',identity(p)+`<p>Une offre de ${cash(Math.round(Sim.cost(p)*.77))} est disponible. La transaction est immédiate.</p>`,'sell',id,'Accepter');
 case 'sell':return operation(Sim.sell(s,p),'Transfert conclu.');
 case 'observe':{
    if(s.jobs.some(job=>job.player===id))return toast('Observation déjà en cours.');
    const free=s.scouts.filter(a=>!s.jobs.some(j=>j.staff===a.id)).sort((a,b)=>b.quality-a.quality);
    if(!free.length)return toast('Les deux recruteurs sont déjà en mission.');
    return operation(Sim.scout(s,free[0].id,{player:id}),'Rapport attendu dans une semaine.');
 }
 case 'mission':return openModal('Mission de recrutement',mission(id));
 case 'dispatch':{
   const youth=$('#jobtype').value==='youth',region=$('#region')?.value||'';
   const job=youth?{youth,nat:region,months:+$('#months').value,profile:$('#archetype').value}:{nat:region,pos:$('#targetpos').value,max:clamp(+$('#limit').value,17,42)};
   return operation(Sim.scout(s,id,job),'Mission lancée.');
 }
 case 'hireask':{
   const v=s.staffPool.find(v=>v.id===id);
   return confirmBox('Embaucher pour '+cash(v.cost),staffName(v)+`<div class="block">${v.role==='scout'?field('Recruteur remplacé',sel('staffslot',Object.fromEntries(s.scouts.map((q,i)=>[i,q.name])),0)):'Remplace '+esc(s.director.name)+' à la tête du centre de formation.'}</div>`,'hire',id,'Engager');
 }
 case 'hire':{const err=Sim.hire(s,id,+($('#staffslot')?.value||0));if(!err)s.alumni=s.alumni.filter(a=>a.id!==id);return operation(err,'Staff mis à jour.')}
 }
}
document.addEventListener('click',e=>{
 if(busy)return;
 if(e.target.classList.contains('modalbg'))return closeModal();
 const target=e.target.closest('[data-act]');
 if(menu&&!e.target.closest('.actions')){menu=false;$('.dropdown')?.remove()}
 if(target)handle(target.dataset.act,target.dataset);
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id.startsWith('custom'))$('#preview').innerHTML=badge(Desk.customTeam(),65)+esc(Desk.customTeam().name);
 if(el.id==='dev-search')PositionsPanel.search(el.value);
 if(el.id==='searchall')hits(el.value);
 if(el.id==='q'){filter.q=el.value;offset=0;$('#rows').innerHTML=filtered()}
});
document.addEventListener('change',async e=>{
 const el=e.target,id=el.id,value=el.value;
 if(Briefing.change(el)||PositionsPanel.change(el)||MatchPlan.change(el)||Training.change(el)||Lineup.change(el)||Sport.change(el)||Finance.change(el)||Cups.change(el))return;
 if(el.classList.contains('renew')&&$('#renewtotal'))return checkPayroll();
 if(['pos','maxAge','minRating','division','born','interest','hint','generation','flex'].includes(id)){filter[id]=value;offset=0;$('#rows').innerHTML=filtered()}
 if(['training','tactic','intensity'].includes(id)){s[id]=value;save();render()}
 if(id==='individual'){player(current).training=value;save();render();modalPlayer(current);toast('Charge individuelle mise à jour.')}
 if(id==='pickleague'){$('#clubgrid').innerHTML=newClubs(value);$('.createbox').hidden=!!NATIONAL.find(t=>t.league===value)}
 if(id==='jobtype'){$('#jobfilter').style.display=value==='youth'?'none':'';$('#yufields').style.display=value==='youth'?'':'none'}
 if(id==='competition'){leagueId=value;tab='';render()}
 if(id==='round'){tab=value;render()}
 if(id==='import'&&el.files.length){
  try{
   const file=el.files[0];if(file.size>25000000)throw Error();
   pending=restore(await file.text());
   confirmBox('Charger cette sauvegarde',`<p>${esc(pending.manager)} · ${esc(Sim.team(pending).name)} · ${season(pending.year)}. La partie locale sera remplacée.</p>`,'loadfile','','Charger');
  }catch{toast('Sauvegarde incompatible ou incomplète.')}
  el.value='';
 }
});
document.addEventListener('keydown',Vestiaire.key);
s=loadGame();
render();
