/* La relève appartient à la carrière du manager. Les promotions conservent
   uniquement des identifiants et un dernier bilan après le départ des joueurs. */
const Releve=(()=>{
 'use strict';
 const stamp=w=>w.year*52+w.week-1;
 const people=w=>new Map(w.academy.map(p=>[p.id,p]));
 const current=(w,id)=>w.players[id]||w.academy.find(p=>p.id===id);
 const nation=w=>Sim.team(w).national;
 const lessons={
   pass:'Passe après contact',tackle:'Plaquage aux jambes',ruck:'Grattage au sol',
   jump:'Timing en touche',kick:'Coup de pied sous pression',scrum:'Entrée en mêlée'
 };
 const pitches={
   kick:['SH','FH','FB'],ruck:['HK','LK','BR'],jump:['LK','HK','BR'],scrum:['PR','HK','LK']
 };
 const compatible=(p,skill)=>!pitches[skill]||Positions.all(p).some(pos=>pitches[skill].includes(pos));
 const veteran=p=>p.age>=33||p.age+1===p.retire;
 const paired=(w,r)=>r.duo&&[w.players[r.duo.mentor],current(w,r.duo.student)];
 const trainees=w=>w.academy.filter(p=>!p.legacySkill);
 const teachers=w=>Sim.squad(w).filter(p=>veteran(p)&&!p.taught).sort((a,b)=>(a.retire-a.age)-(b.retire-b.age)||b.rating-a.rating);
 const validSkills=(mentor,student)=>Object.keys(lessons).filter(k=>compatible(mentor,k)&&compatible(student,k)&&Sport.skills(mentor)[k]>Sport.skills(student)[k]&&Sport.skills(student)[k]<98);
 function add(w,r,p,year){
   if(r.alumni[p.id])return;
   r.alumni[p.id]={name:p.name,year,school:w.id,level:p.initial??p.rating};
 }
 function state(w){
   if(!w.releve){
     const r=w.releve={alumni:{},duo:null};
     for(const p of w.academy)add(w,r,p,Math.min(w.year,2026+Math.floor(((p.entered||1)-1)/52)));
     // Seuls les anciens professionnels dont l'école est connue sont récupérables.
     for(const p of Sim.all(w))if(p.school===w.id)add(w,r,p,p.generated||w.year);
   }
   const r=w.releve;
   for(const p of w.academy)add(w,r,p,w.year);
   if(r.duo){
     const [a,b]=paired(w,r);
     if(!a||!b||a.club!==w.id||(!w.academy.includes(b)&&b.club!==w.id)){
       r.duo=null;
       Sim.notify(w,'Formation','Transmission interrompue','Le duo n’est plus réuni au club. Vous pouvez choisir un nouveau binôme.','academy');
     }
   }
   return r;
 }
 function leave(w){
   if(nation(w))return;
   const r=state(w);
   r.duo=null;
   delete r.world;
 }
 function register(w,p){
   const r=state(w);
   add(w,r,p,w.year);
 }
 function remember(w,r){
   const academy=people(w);
   for(const [id,bio] of Object.entries(r.alumni)){
     const p=academy.get(id)||w.players[id];
     if(!p)continue;
     bio.games=p.career;bio.last=p.rating;
     if(p.club&&bio.club!==p.club){
       bio.club=p.club;
       const trail=bio.trail??=[];
       if(trail.at(-1)!==p.club)trail.push(p.club);
     }
   }
   const next=Sim.next(w);
   if(!next||next.week!==w.week+1)return;
   const opponent=next.home===w.id?next.away:next.home;
   const former=Object.entries(r.alumni).filter(([id])=>w.players[id]?.club===opponent);
   if(!former.length)return;
   const [id,bio]=former.sort(([a],[b])=>w.players[b].rating-w.players[a].rating)[0];
   if(bio.reunion===w.year)return;
   bio.reunion=w.year;
   Sim.notify(w,'Formation','Retrouvailles avec '+bio.name,'Formé à '+w.teams[bio.school].short+' dans la promotion '+bio.year+', '+bio.name+' évolue maintenant à '+w.teams[opponent].short+'. Retrouvez son parcours et ses anciens coéquipiers dans les promotions du centre.','academy');
 }
 function pair(w,mentor,student,skill){
   const r=state(w);
   if(r.duo||r.completed===w.year||nation(w))return 'Une seule transmission par saison.';
   const a=teachers(w).find(p=>p.id===mentor),b=trainees(w).find(p=>p.id===student);
   if(!a||!b||!validSkills(a,b).includes(skill))return 'Ce duo ne peut pas travailler ce geste.';
   r.duo={mentor,student,skill,sessions:0,trials:[]};
   return '';
 }
 function trial(w,b,pos,level){
   const r=state(w),d=r.duo;
   if(!d||d.student!==b.id||d.sessions<4||d.trials.at(-1)?.week===stamp(w))return false;
   if(pitches[d.skill]&&!pitches[d.skill].includes(pos))return false;
   const a=w.players[d.mentor];
   d.trials.push({level,week:stamp(w)});
   if(d.trials.length===2){
     b.legacySkill={skill:d.skill,mentor:a.name,year:w.year};
     a.taught=b.id;
     Sport.year(w,b);
     r.completed=w.year;r.duo=null;r.last={name:b.name,...b.legacySkill};
     Sim.notify(w,'Formation',b.name+' a repris le geste de '+a.name,lessons[d.skill]+' · Deux mises en pratique en match. '+Sport.labels[d.skill]+' +2, dans la limite de 99. Retrouvez le geste sur sa fiche.',w.academy.includes(b)?'academy':'squad');
   }
   return true;
 }
 function week(w){
   const r=state(w);
   remember(w,r);
   championship(w);
   const d=r.duo;
   if(!d)return;
   const [a,b]=paired(w,r);
   if(d.sessions<4){
     if(!Development.pause(a)&&!Development.pause(b)&&++d.sessions===4){
       Sim.notify(w,'Formation',b.name+' est prêt à passer au terrain',lessons[d.skill]+' · Faites-le jouer deux fois à un poste adapté, en Espoirs ou au moins 20 minutes chez les pros.','espoirs');
     }
     return;
   }
   if(!w.players[b.id]||!w.last||!Sim.fixtures(w).some(f=>f.week===w.week&&f.score))return;
   const side=[w.last.home,w.last.away].find(t=>t.id===w.id);
   const played=side?.lineup.find(p=>p.id===b.id);
   if(played?.minutes>=20)trial(w,b,b.pos,'Pros');
 }
 // Tournoi à deux poules, demi-finales croisées et finale. Tirage indépendant
 // du calendrier pro pour que la simple consultation ne consomme aucun tirage.
 const opening=44;
 const seeds={FRA:87,NZL:86,ENG:85,RSA:84,ARG:80,GEO:73,FJI:74,JPN:70};
 const phases=['Poules · J1','Poules · J2','Poules · J3','Demi-finales','Finale'];
 function world(w){
   const r=state(w);
   if(r.world?.year!==w.year){
     const countries=Object.keys(seeds);
     const draw={rng:(w.year*13573)>>>0};
     const pools=[[],[]];
     for(let i=0;i<8;i+=2){
       const left=Sim.int(draw,0,1);
       pools[left].push(countries[i]);pools[1-left].push(countries[i+1]);
     }
     r.world={year:w.year,rng:draw.rng,pools,rounds:[],bookings:[],archive:[],last:r.world?.champion};
   }
   return r.world;
 }
 function ranking(t,pool){
   const rows=pool.map(id=>({id,pts:0,diff:0}));
   for(const round of t.rounds.slice(0,3))for(const g of round)for(const row of rows){
     if(![g.a,g.b].includes(row.id))continue;
     const diff=(g.x-g.y)*(g.a===row.id?1:-1);
     row.diff+=diff;
     row.pts+=diff>0?4:diff<0?0:2;
   }
   return rows.sort((a,b)=>b.pts-a.pts||b.diff-a.diff);
 }
 function tournament(w){
   const t=world(w);
   while(t.rounds.length<Math.min(5,w.week-opening+1)){
     const n=t.rounds.length;
     let matches;
     if(n<3){
       const rounds=[[[0,1],[2,3]],[[0,2],[3,1]],[[0,3],[1,2]]];
       matches=t.pools.flatMap(pool=>rounds[n].map(([a,b])=>[pool[a],pool[b]]));
     }else if(n===3){
       const [p,q]=t.pools.map(pool=>ranking(t,pool));
       matches=[[p[0].id,q[1].id],[q[0].id,p[1].id]];
     }else matches=[t.rounds[3].map(g=>g.winner)];
     t.rounds.push(matches.map(([a,b])=>{
       const score=gap=>{
         const tries=clamp(Math.round(Sim.int(t,0,6)+gap*.13),0,10);
         return tries*5+2*Sim.int(t,0,tries)+3*Sim.int(t,0,3);
       };
       let x=score(seeds[a]-seeds[b]),y=score(seeds[b]-seeds[a]);
       if(n>=3&&x===y){if(Sim.rand(t)<.5)x+=3;else y+=3}
       return {a,b,x,y,winner:x===y?null:x>y?a:b};
     }));
     if(n===4)t.champion=t.rounds[4][0].winner;
   }
   return t;
 }
 function dispatch(w,staff,nat){
   const error=Sim.scout(w,staff,{worldU20:true,nat});
   if(error)return error;
   Object.assign(w.jobs.at(-1),{youth:true,months:1,profile:'any',token:'u20-'+w.year+'-'+nat});
   return '';
 }
 function book(w,staff,nat){
   if(nation(w)||w.week>opening||!Object.hasOwn(seeds,nat)||!w.scouts.some(a=>a.id===staff))return 'Mission indisponible.';
   const t=world(w);
   if(t.bookings.some(b=>b.staff===staff||b.nat===nat)||w.jobs.some(j=>j.worldU20&&j.nat===nat))return 'Ce recruteur ou cette sélection fait déjà l’objet d’une mission.';
   if(w.week===opening)return dispatch(w,staff,nat);
   t.bookings.push({staff,nat});
   return '';
 }
 function championship(w){
   if(w.week===opening-5)Sim.notify(w,'Détection','Le Mondial U20 approche','Réservez une ou deux sélections dans Détection. Gardez vos recruteurs disponibles pour les trois semaines de poules, à partir de la semaine 44. Comptez 40 k€ par mission.','youth');
   if(w.week===opening-1){
     const t=world(w);
     for(const b of t.bookings){
       const error=dispatch(w,b.staff,b.nat);
       if(error)Sim.notify(w,'Détection','Relance U20 · '+COUNTRY[b.nat],error+' Il reste une semaine pour confier cette sélection à un recruteur libre.','youth');
     }
     t.bookings=[];
   }
   if(w.week>=opening&&w.week<=opening+4)tournament(w);
 }
 const highlights={PR:'mêlée gagnée sur introduction adverse',HK:'lancer précis au fond de la touche',LK:'ballon volé en touche',BR:'grattage dans ses 22 mètres',SH:'départ au ras du regroupement',FH:'renversement au pied',WG:'débordement sur l’aile',CE:'franchissement après une feinte de passe',FB:'relance sous une chandelle'};
 function report(w,j,a){
   const t=tournament(w);
   const n=a.quality>=4?3:2;
   const roles=Object.keys(POS);
   for(let i=0;i<n;i++){
     const pos=roles.splice(Sim.int(w,0,roles.length-1),1)[0];
     const p=Sim.junior(w,'',pos,j.nat,a.quality);
     p.age=Sim.int(w,17,19);
     const g=t.rounds[i].find(g=>[g.a,g.b].includes(j.nat));
     const rival=g.a===j.nat?g.b:g.a;
     const surprise=g.winner===j.nat&&seeds[rival]>seeds[j.nat];
     p.rating=p.initial=Math.min(73,p.rating+2+(surprise?2:0));
     p.pot=p.initialPot=Math.max(p.rating,p.pot);
     p.wage=Sim.pay(p);
     const action=Sim.int(w,6,79)+'ᵉ face à '+COUNTRY[rival]+' · '+highlights[pos]+(surprise?' lors d’une victoire surprise.':'.');
     const q={p,job:j.token,scout:a.name,quality:a.quality,precision:a.precision||0,samples:3,worldU20:true,action,observedAt:stamp(w),until:stamp(w)+16};
     w.prospects.push(q);t.archive.push({name:p.name,action,nat:j.nat});
   }
   w.ylog.unshift({when:stamp(w),scout:'U20 · '+a.name,n,seen:0,month:1,total:1});
   w.ylog.length=Math.min(24,w.ylog.length);
   Sim.notify(w,'Détection','Mondial U20 · '+COUNTRY[j.nat],a.name+' a retenu '+n+' jeunes après trois rencontres. Consultez leurs actions marquantes dans Détection. Observez-les ou invitez-les au centre sous seize semaines.','youth');
 }
 // Les journées dirigées partagent les mêmes adversaires, le classement,
 // la progression et les éliminations avec le calendrier Espoirs délégué.
 const weeks=[8,10,12,14,16,20,22,25,28,30,33,36,39,42,45,47];
 const tactics={power:'Avancer au près',wide:'Écarter le jeu',kick:'Occuper au pied'};
 const skills={power:['power','scrum','ruck'],wide:['pace','pass','vision'],kick:['kick','nerve','vision']};
 function upcoming(w){
   const y=w.youth,n=y.played.length;
   const due=weeks.find(week=>week>=w.week&&week>=(weeks[n]||53)&&week!==y.lastWeek);
   if(!due)return;
   let games=y.rounds[n];
   if(n===14)games=[[y.table[0].id,y.table[3].id],[y.table[1].id,y.table[2].id]];
   if(n===15)games=[y.played[14].map(g=>g.winner)];
   const pair=games?.find(g=>g.includes(w.id));
   if(!pair)return;
   return {date:due,round:n,opponent:pair.find(k=>k!==w.id),home:pair[0]===w.id,stage:n===15?'Finale':n===14?'Demi-finale':'Journée '+(n+1)};
 }
 const xv=KIT.slice(0,15);
 const available=w=>w.academy.filter(p=>!p.injury);
 function initial(w){
   return Positions.assign(available(w),xv,p=>p.rating).map(p=>p?.id||'');
 }
 const eligible=(p,pos)=>Positions.canPlay(p,pos)||(!['PR','HK'].includes(pos)&&Positions.targets(p).includes(pos));
 function prepare(w,ids,tactic){
   const info=upcoming(w),healthy=available(w);
   if(!info||!Array.isArray(ids)||ids.length!==15||!Object.hasOwn(tactics,tactic)||w.youth.pilot?.half)return 'Cette rencontre n’est pas disponible.';
   if(new Set(ids.filter(Boolean)).size!==ids.filter(Boolean).length)return 'Un joueur ne peut porter qu’un seul maillot.';
   for(const [i,id] of ids.entries())if(id&&!healthy.some(p=>p.id===id&&eligible(p,xv[i])))return 'Ce joueur est indisponible à ce poste.';
   w.youth.pilot={...info,ids:ids.slice(),tactic};
   return '';
 }
 function picked(w,plan){
   const list=available(w);
   return plan.ids.map((id,i)=>list.find(p=>p.id===id&&eligible(p,xv[i])));
 }
 function segment(w,plan,tactic){
   const lineup=picked(w,plan);
   const rival=w.teams[plan.opponent],strength=rival.power*.62+14;
   const aptitude=(p,i)=>{
     if(!p)return 56;
     const v=Sport.skills(p);
     const priority=tactic==='kick'?[8,9,14].includes(i):tactic==='power'?i<8:i>=8;
     const ability=skills[tactic].reduce((sum,k)=>sum+v[k],0)/3;
     return p.rating+(priority?.45*(ability-p.rating):0)-(Positions.canPlay(p,xv[i])?0:6);
   };
   const value=Array.from(lineup,aptitude).reduce((a,b)=>a+b,0)/15+w.director.quality*.6;
   const gap=value-strength+(plan.home?2:-2);
   const score=adv=>{
     const tries=clamp(Math.round(Sim.int(w,0,3)+adv*.055),0,6);
     return {tries,points:tries*5+Sim.int(w,0,tries)*2+Sim.int(w,0,2)*3};
   };
   return {us:score(gap),away:score(-gap),tactic};
 }
 function kickoff(w){
   const p=w.youth.pilot;
   if(!p||p.half||p.date!==w.week||p.round!==w.youth.played.length)return false;
   p.half=segment(w,p,p.tactic);
   return true;
 }
 function coached(w,tactic){
   const y=w.youth,p=y.pilot;
   if(!p||p.date!==w.week||p.round!==y.played.length)return;
   if(!p.half)kickoff(w);
   const second=segment(w,p,Object.hasOwn(tactics,tactic)?tactic:p.tactic);
   const tries=p.half.us.tries+second.us.tries;
   const scores=[p.half.us.points+second.us.points,p.half.away.points+second.away.points];
   if(p.round>=14&&scores[0]===scores[1])scores[Sim.int(w,0,1)]+=3;
   const lineup=picked(w,p),reviews=[];
   for(const [i,kid] of lineup.entries())if(kid){
     const v=Sport.skills(kid),trial=!Positions.canPlay(kid,xv[i]);
     const grade=clamp(Math.round((v.vision+v.nerve)/2)+Sim.int(w,-6,6)-(trial?6:0),10,99);
     const foot=clamp(v.kick+Sim.int(w,-5,5)-(trial?4:0),10,99);
     reviews.push({id:kid.id,name:kid.name,pos:xv[i],trial,grade,foot});
   }
   y.debrief={reviews,tactics:[p.tactic,second.tactic],scores:scores.slice(),half:[p.half.us.points,p.half.away.points],opponent:p.opponent,stage:p.stage};
   return {scores:p.home?scores:scores.reverse(),tries,lineup};
 }
 function experience(w,lineup,tries,pts){
   const kids=lineup.filter(Boolean);
   if(!kids.length)return;
   const d=w.releve?.duo;
   for(const [i,p] of lineup.entries())if(p){
     (p.espoir??={games:0,tries:0,points:0}).games++;
     if(p.rating<p.pot)p.growth+=.047;
     if(p.id===d?.student){
       const success=trial(w,p,lineup.length===15&&w.youth.pilot?xv[i]:p.pos,'Espoirs');
       if(success&&w.youth.pilot)w.youth.debrief.gesture=p.name+' · '+lessons[d.skill];
     }
   }
   for(let i=0;i<tries;i++){
     const p=Sim.pick(w,kids);
     p.espoir.tries++;p.espoir.points+=5;
   }
   const kicker=w.youth.pilot&&lineup[9]||kids.find(p=>Positions.canPlay(p,'FH'))||kids[0];
   kicker.espoir.points+=pts-tries*5;
 }
 function stop(w){
   if(!w.youth?.pilot||w.youth.pilot.date!==w.week||w.live||typeof go!=='function')return false;
   go('espoirs');save();toast('Vos Espoirs vous attendent. Dirigez la rencontre ou déléguez-la au staff.');
   return true;
 }
 function lesson(p){
   const gift=p.legacySkill;
   return gift?`<div class="block rv-lesson"><b>${esc(lessons[gift.skill])} · ${esc(Sport.labels[gift.skill])} +2</b><p>Geste transmis par ${esc(gift.mentor)} en ${season(gift.year)}. Gain déjà inclus dans les attributs, dans la limite de 99.</p></div>`:'';
 }
 function academy(){
   const r=state(s),d=r.duo;
   let coaching='';
   if(d){
     const [a,b]=paired(s,r),paused=Development.pause(a)||Development.pause(b);
     coaching=`<h2>${esc(a.name)} → ${esc(b.name)}</h2>
       <p>${lessons[d.skill]} · ${Sport.labels[d.skill]} +2 à la maîtrise.</p>
       <div class="rv-steps">${[0,1,2,3,4,5].map(i=>`<i class="${i<d.sessions+d.trials.length?'done':''}"></i>`).join('')}</div>
       <p>${d.sessions}/4 séances · ${d.trials.length}/2 matchs. ${d.sessions<4?paused?'Séances en pause · '+paused+'.':'Les deux joueurs doivent être aptes.':'Alignez le jeune en Espoirs ou au moins 20 minutes en pro.'} ${pitches[d.skill]?'Postes adaptés · '+pitches[d.skill].map(k=>POS[k]).join(', ')+'.':''}</p>
       <div class="row wrap">${s.academy.includes(b)?navBtn('espoirs','Préparer son match','shirt'):navBtn('lineup','Composer le XV','shirt')}${btn('rv-cancel-pair','Interrompre','','plain')}</div>`;
   }else if(r.completed===s.year){
     coaching=`<h2>${esc(r.last.name)} · geste acquis</h2><p>${lessons[r.last.skill]} · ${esc(r.last.mentor)} a transmis son savoir. Un nouveau duo sera disponible en juillet.</p>`;
   }else{
     coaching=`<h2>Le dernier geste du vétéran</h2><p>Un cadre de 33 ans ou plus peut transmettre un geste une seule fois dans sa carrière. Choisissez un espoir, puis faites-le jouer deux fois après quatre semaines de travail commun.</p>${teachers(s).length&&trainees(s).length?btn('rv-pair','Former un duo','users-round','primary'):'<small>Il faut un vétéran disponible et un jeune sans geste hérité.</small>'}`;
   }
   return `<div class="gridtwo"><section class="panel pad rv-card">${coaching}</section>
     <section class="panel pad rv-card rv-class"><h2>Les promotions du centre</h2>
     <p>${Object.keys(r.alumni).length} jeunes suivis depuis vos débuts. Retrouvez leur parcours, même après un départ, une promotion ou un changement de club.</p>
     <div class="row wrap">${btn('rv-class','Voir les promotions','history')}${navBtn('espoirs','Diriger les Espoirs','shirt')}</div></section></div>`;
 }
 function alumni(){
   const groups=new Map();
   for(const [id,bio] of Object.entries(state(s).alumni)){
     const key=bio.school+'-'+bio.year;
     if(!groups.has(key))groups.set(key,{...bio,entries:[]});
     const p=current(s,id),where=!p?'Retraité':s.academy.includes(p)?'Centre':club(p.club)?.short||'Libre';
     const level=p?.rating||bio.last||bio.level;
     const trail=(bio.trail||[]).map(k=>club(k)?.short).filter(Boolean).join(' → ');
     groups.get(key).entries.push(`<tr><td>${p?btn('player',esc(p.name),'','plain',id):esc(bio.name)}</td><td>${esc(where)}${trail?`<small>${esc(trail)}</small>`:''}</td><td>${bio.level} → ${level}</td><td>${p?.career??bio.games??0}</td></tr>`);
   }
   openModal('Les promotions du centre',[...groups.values()].sort((a,b)=>b.year-a.year).map((g,i)=>`<details class="block" ${i===0?'open':''}><summary>${season(g.year)} · ${esc(club(g.school)?.short)} · ${g.entries.length} joueurs</summary><div class="scroll"><table><tr><th>Joueur</th><th>Parcours</th><th>Niveau</th><th>Matchs pro</th></tr>${g.entries.join('')}</table></div></details>`).join('')||empty('Aucun jeune suivi.'),true);
 }
 function pairDialog(){
   const mentors=teachers(s),students=trainees(s);
   const byName=players=>Object.fromEntries(players.map(p=>[p.id,p.name+' · '+POS[p.pos]+(p.age+1===p.retire?' · retraite en juin':'')]));
   openModal('Le dernier geste du vétéran',`<div class="stack">${field('Vétéran',sel('rvMentor',byName(mentors)))}${field('Espoir',sel('rvStudent',byName(students)))}<div id="rvSkills"></div></div>
     <p>Après quatre séances et deux mises en pratique en match, l’espoir gagne deux points sur l’attribut choisi, dans la limite de 99. Une transmission réussie par saison. Le joueur peut la terminer après sa promotion.</p>
     <div class="modalfoot">${btn('rv-mentor','Commencer','check','primary')}</div>`);
   function update(){
     const a=player($('#rvMentor').value),b=player($('#rvStudent').value);
     const list=validSkills(a,b);
     $('#rvSkills').innerHTML=list.length?field('Geste · niveau du jeune → objectif',sel('rvSkill',Object.fromEntries(list.map(k=>[k,lessons[k]+' · '+Sport.skills(b)[k]+' → '+(Sport.skills(b)[k]+2)])))):'<p>Ce duo n’a pas de geste compatible. Essayez un autre binôme.</p>';
     $('[data-act="rv-mentor"]').disabled=!list.length;
   }
   $('#rvMentor').onchange=$('#rvStudent').onchange=update;update();
 }
 function u20(){
   const t=world(s),occupied=new Set([...t.bookings,...s.jobs.filter(j=>j.worldU20)].map(b=>b.nat));
   const candidates=Object.fromEntries(Object.keys(seeds).filter(k=>!occupied.has(k)).map(k=>[k,COUNTRY[k]]));
   const assignments=s.scouts.map(a=>{
     const booking=t.bookings.find(b=>b.staff===a.id),job=s.jobs.find(j=>j.staff===a.id);
     return `<div class="rv-assignment">
       <strong>${esc(a.name)} · ${stars(a.quality)}</strong>
       ${booking?`<div class="row wrap between">${tag(COUNTRY[booking.nat]+' · réservé','mint')}${btn('rv-unbook','Annuler','x','plain',a.id)}</div>`:
         job?.worldU20?`<p>${COUNTRY[job.nat]} · retour dans ${job.remaining} sem.</p>`:
         job&&s.week===opening?'<p>Déjà en mission.</p>':
         `<div class="row wrap">${sel('rvCountry'+a.id,candidates,Object.keys(candidates)[0],'Sélection suivie par '+a.name)}${btn('rv-book',s.week===opening?'Envoyer':'Réserver','flag','',a.id)}</div>`}
       ${booking&&job?' <small>Vérifiez que sa mission actuelle sera terminée à temps.</small>':''}
       </div>`;
   });
   const results=t.rounds.map((games,i)=>`<div class="block"><b>${phases[i]}</b>${games.map(g=>`<div class="row between rv-result"><span>${COUNTRY[g.a]}</span><b>${g.x} – ${g.y}</b><span>${COUNTRY[g.b]}</span></div>`).join('')}</div>`).reverse().join('');
   return `<section class="panel pad rv-card rv-world"><div class="row between wrap"><h2>Mondial U20 · ${s.year+1}</h2>${t.champion?tag('Champion · '+COUNTRY[t.champion],'gold'):tag(when(opening)+' – '+when(opening+4),'mint')}</div>
     ${s.week<=opening?`<p>Suivez jusqu’à deux pays. Chaque recruteur devra être libre au début du tournoi pour trois semaines et coûtera 40 k€ au départ. Après les poules, choisissez qui inviter au centre.</p><div class="gridtwo">${assignments.join('')}</div>`:''}
     <details><summary>Poules et résultats${t.archive.length?' · '+t.archive.length+' jeunes repérés':''}</summary>
       <div class="gridtwo">${t.pools.map((pool,i)=>`<div class="block"><b>Poule ${i?'B':'A'}</b>${ranking(t,pool).map(r=>`<div class="row between"><span>${COUNTRY[r.id]}</span><small>${r.pts} pts · ${signed(r.diff)}</small></div>`).join('')}</div>`).join('')}</div>
       ${results}${t.archive.length?`<div class="block"><b>Actions repérées</b>${t.archive.map(g=>`<p>${esc(g.name)} · ${COUNTRY[g.nat]}<br>${esc(g.action)}</p>`).join('')}</div>`:''}
       ${t.last?`<small>Tenant du titre · ${COUNTRY[t.last]}</small>`:''}
     </details></section>`;
 }
 function lineup(){
   const y=s.youth,p=y.pilot;
   const info=upcoming(s),ids=p?.ids||initial(s);
   if(!info||p?.half)return;
   const players=available(s);
   const fields=xv.map((pos,i)=>{
     const choices=players.filter(p=>eligible(p,pos)).map(p=>[p.id,p.name+' · '+p.rating+(Positions.canPlay(p,pos)?'':' · essai')]);
     return field((i+1)+' · '+POS[pos],sel('rvSlot'+i,{'':'Renfort local · 56',...Object.fromEntries(choices)},ids[i]));
   });
   openModal('Diriger les Espoirs · '+info.stage,`<div id="rvSquad"><p>${esc(club(info.opponent).name)} · ${when(info.date,'date')}. Choisir un jeune déjà aligné libère son ancien maillot. « Essai » désigne un poste voisin, avec un malus de six points pour ce match.</p>
     ${field('Plan de jeu',sel('rvPlan',tactics,p?.tactic||'power'))}
     <div class="rv-xv">${fields.join('')}</div>
     <div class="modalfoot row wrap">${btn('rv-plan','Prendre la main','check','primary')}</div></div>`,true);
   $('#rvSquad').onchange=e=>{
     if(!e.target.id.startsWith('rvSlot')||!e.target.value)return;
     for(const el of document.querySelectorAll('#rvSquad .rv-xv select')){
       if(el!==e.target&&el.value===e.target.value)el.value='';
     }
   };
 }
 function dashboard(){
   const y=s.youth,info=upcoming(s),p=y.pilot,d=y.debrief;
   const notes=d?`<section class="panel pad rv-card">
     <div class="row between wrap"><h2>${d.stage} · ${esc(club(d.opponent).short)}</h2>${tag(d.scores.join(' – '),'mint')}</div>
     <p>Mi-temps · ${d.half.join(' – ')}. ${tactics[d.tactics[0]]} puis ${tactics[d.tactics[1]].toLowerCase()}. ${esc(d.gesture||'')}</p>
     ${d.reviews.length?`<details open><summary>Observations du staff · notes sur 99</summary>
     <div class="scroll"><table><tr><th>Joueur</th><th>Poste</th><th>Jeu au pied</th><th>Décisions</th></tr>
     ${d.reviews.map(r=>`<tr><td>${esc(r.name)}</td><td>${POS[r.pos]} ${r.trial?tag('Essai'):''}</td><td>${r.foot}</td><td>${r.grade}</td></tr>`).join('')}</table></div></details>`:'<small>Seuls les renforts locaux ont joué.</small>'}
   </section>`:'';
   if(!info)return notes;
   const today=info.date===s.week;
   const error=p&&picked(s,p).some((kid,i)=>!kid&&p.ids[i]);
   return `<section class="panel pad rv-card">
     <div class="row between wrap"><h2>${esc(club(info.opponent).short)} · ${info.home?'à domicile':'à l’extérieur'}</h2>${tag(info.stage+' · '+when(info.date),'mint')}</div>
     ${p?.half?`<div class="rv-break"><b>Mi-temps · ${esc(team().short)} ${p.half.us.points} – ${p.half.away.points} ${esc(club(info.opponent).short)}</b>
       <p>Premier plan · ${tactics[p.tactic]}. Changez de stratégie ou gardez le même plan pour la deuxième période.</p>
       <div class="row wrap">${sel('rvSecond',tactics,p.tactic,'Deuxième période')}${btn('rv-final','Jouer la deuxième période','play','primary')}</div></div>`:
       `<p>${p?'Votre plan · '+tactics[p.tactic]+' · '+picked(s,p).filter(Boolean).length+' joueurs du centre.':'Sélectionnez le XV dès maintenant et ajustez votre stratégie à la mi-temps.'} « Continuer » s’arrête le jour du match si vous en prenez la direction. La simulation rapide applique votre plan aux deux périodes.</p>
        ${error?'<p class="negative">Un joueur n’est plus disponible. Un renfort local occupera sa place.</p>':''}
        <div class="row wrap">${today&&p?btn('rv-start','Coup d’envoi','play','primary'):''}${btn('rv-coach',p?'Modifier le XV':'Diriger cette rencontre','shirt',p?'':'primary')}${p?btn('rv-auto','Déléguer','','plain'):''}</div>`}
     </section>${notes}`;
 }
 function action(act,id){
   if(!act.startsWith('rv-'))return false;
   if(nat())return true;
   switch(act){
     case 'rv-book':operation(book(s,id,$('#rvCountry'+id).value),s.week===opening?'Recruteur en route.':'Mission U20 réservée.');break;
     case 'rv-unbook':world(s).bookings=world(s).bookings.filter(b=>b.staff!==id);finish('Réservation retirée.');break;
     case 'rv-pair':pairDialog();break;
     case 'rv-mentor':operation(pair(s,$('#rvMentor').value,$('#rvStudent').value,$('#rvSkill')?.value),'Le duo commence son travail.');break;
     case 'rv-cancel-pair':confirmBox('Interrompre la transmission ?', '<p>Les séances et les mises en pratique de ce duo seront perdues.</p>','rv-abort','','Interrompre');break;
     case 'rv-abort':state(s).duo=null;finish('Transmission interrompue.');break;
     case 'rv-class':alumni();break;
     case 'rv-coach':lineup();break;
     case 'rv-plan':operation(prepare(s,xv.map((_,i)=>$('#rvSlot'+i).value),$('#rvPlan').value),'XV des Espoirs enregistré.');break;
     case 'rv-auto':if(!s.youth.pilot?.half)delete s.youth.pilot;finish('Rencontre déléguée à votre responsable.');break;
     case 'rv-start':if(kickoff(s))finish('Mi-temps · ajustez votre plan.');break;
     case 'rv-final':if(s.youth.pilot?.half&&Youth.round(s,$('#rvSecond').value))finish('Match terminé. Le rapport du staff est disponible.');break;
   }
   return true;
 }
 return {state,leave,register,week,report,world,book,pair,trial,prepare,initial,upcoming,coached,kickoff,weeks,experience,stop,academy,u20,dashboard,action,lesson};
})();
