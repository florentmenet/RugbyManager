/* Deux bureaux, une seule simulation. On permute uniquement les données
   personnelles, jamais les joueurs professionnels ni le calendrier. */
const Duo=(()=>{
 'use strict';
 const personal='id manager line captain kicker budget cap training intensity tactic callups scouts staffPool jobs reports ledger last academy director news watch history facility coach deals finance youth ylog prospects releve reportRate staffMemo rotations careerRecords'.split(' ');
 const managed=(s,id)=>id===s.id||id===s.duo?.other.id;
 function swap(s){
   const b=s.duo.other;
   for(const k of personal)[s[k],b[k]]=[b[k],s[k]];
 }
 function second(s,fn){
   if(!s.duo)return;
   swap(s);
   try{return fn(s)}finally{swap(s)}
 }
 function each(s,fn){
   fn(s);
   second(s,fn);
 }
 function validate(s){
   if(!s.duo)return;
   const other=s.duo.other;
   if(!other||s.alt||s.id===other.id||!s.teams[other.id]||[s,other].some(w=>s.teams[w.id].national||
     w.line?.length!==23||w.line.some(k=>s.players[k]?.club!==w.id)||!w.coach||!Array.isArray(w.news)||!Array.isArray(w.academy)))throw Error('Duo invalide');
   if(s.duo.locked&&s.duo.locked!==other.id)throw Error('Tour invalide');
 }
 function enable(s,id,manager){
   if(!s.teams[id]||s.teams[id].national||Sim.team(s).national||s.id===id||s.duo||s.alt||s.live||s.week!==1)return false;
   s.dismiss=false;
   const t=s.teams[id];
   s.duo={other:{id,manager,line:[],callups:[],history:[],tactic:'balanced',intensity:'normal',training:'balanced',
     academy:[],jobs:[],news:[],watch:[],reports:{},staffPool:[],ledger:[],last:null,cap:0,
     budget:Math.round((1000+(t.power-65)*190)/50)*50}};
   second(s,()=>{
     s.director=Sim.staff(s,'director',3);
     s.scouts=[Sim.staff(s,'scout',3),Sim.staff(s,'scout',2)];
     s.staffPool=Sim.vacancies(s);
     Sim.plan(s,true);Sim.makeAcademy(s);Office.init(s);
     Sim.notify(s,'Direction','Bienvenue, '+s.manager,'Vous dirigez '+t.name+'. Préparez votre équipe avant de passer la main.','lineup');
     Briefing.week(s,true);
   });
   return true;
 }
 // Les semaines de repos peuvent être groupées. Chaque rencontre reste
 // précédée par un tour où les deux managers ont la main sur leur feuille.
 function horizon(s){
   if(s.week===53)return 54;
   const weeks=[s.id,s.duo.other.id].map(id=>Sim.fixtures(s,id).find(f=>!f.score)?.week??53);
   return Math.min(53,s.week+4,Math.max(s.week+1,Math.min(...weeks)));
 }
 function duel(s){
   const f=Sim.next(s);
   return f&&f.week===s.week&&[f.home,f.away].includes(s.duo.other.id)?f:null;
 }
 function lock(s,until=horizon(s)){
   const d=s.duo;
   if(!d||d.curtain||d.reveal||s.live)return false;
   if(!d.locked){
     d.until=Math.min(horizon(s),Math.max(s.week+1,until));d.locked=s.id;
     swap(s);d.curtain=true;
     return true;
   }
   if(d.locked!==d.other.id)return false;
   d.until=Math.min(horizon(s),d.until,Math.max(s.week+1,until));
   delete d.locked;
   if(duel(s)){
     d.reveal=true;
     return true;
   }
   return simulate(s);
 }
 function simulate(s){
   const d=s.duo;
   if(!d||d.locked||d.curtain||!d.until)return false;
   delete d.reveal;
   if(s.week===53){
     if(!Sim.newSeason(s))return false;
   }else{
     while(s.week<d.until){
       if(!Sim.tick(s))return false;
       if([s.id,d.other.id].some(id=>Sim.fixtures(s,id).some(f=>!f.score&&f.week===s.week)))break;
     }
   }
   delete d.until;
   // Le dernier à valider commence le tour suivant. L'ordre des offres alterne.
   d.curtain=true;
   return true;
 }
 function settings(){
   const list=DATA.clubs.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr'));
   return `<details class="block duo-config"><summary>Jouer à deux sur cet ordinateur</summary>
     <label class="row"><input class="renew" type="checkbox" id="duo-enable">Activer le jeu à deux clubs</label>
     <div class="gridtwo">${field('Second manager','<input id="duo-name" maxlength="28" value="Camille Dubois">')}
     ${field('Son club',sel('duo-club',Object.fromEntries(list.map(t=>[t.id,t.name+' · '+LEAGUES[t.league]])),'union-bordeaux-begles'))}</div>
     <p>Choisissez ensuite un autre club pour le premier manager. Vous gardez vos deux clubs au fil des saisons. Les matchs sont simulés avec vos consignes. Licenciement et sélection sont désactivés dans ce mode.</p></details>`;
 }
 function options(t){
   if(!$('#duo-enable').checked)return null;
   const id=$('#duo-club').value;
   if(t.national||t.id===id)return false;
   return {id,manager:$('#duo-name').value.trim().replace(/[<>"\u0000]/g,'')||'Camille Dubois'};
 }
 function bar(){
   if(!s.duo)return '';
   const d=s.duo;
   return `<section class="panel row between wrap duo-bar"><div class="row">${icon('gamepad-2',21)}<div><b>Tour de ${esc(s.manager)} · ${esc(team().short)}</b><small>${esc(d.other.manager)} · ${esc(club(d.other.id).short)} · ${d.locked?'choix verrouillés':'joue ensuite'}</small></div></div>
     ${btn('continue',d.locked?'Valider mon tour':'Passer la main','lock','primary')}</section>`;
 }
 function screen(){
   const d=s.duo;
   if(d.curtain)return `<div class="vm duo-wall"><section class="panel pad">
     ${badge(team(),94)}<small>${season()} · ${when(s.week,'date')}</small><h1>À ${esc(s.manager)} de jouer</h1>
     <p>${esc(team().name)} · ${d.locked?'Le premier manager a verrouillé ses décisions.':'Nouveau tour. Consultez vos résultats et préparez la suite.'}</p>
     ${btn('duo-enter','Ouvrir mon bureau','arrow-right','primary')}</section></div>`;
   const show=w=>`<section class="panel pad"><div class="row">${badge(club(w.id),46)}<div><h2>${esc(club(w.id).short)}</h2><small>${esc(w.manager)} · ${PLANS[w.tactic]} · ${INTENSITY[w.intensity]}</small></div></div>
      ${w.line.slice(0,15).map((id,i)=>`<div class="row border ph">${tag(i+1)}<b class="stretch">${esc(player(id).name)} ${w.captain===id?'©':''}</b>${rating(player(id).rating)}</div>`).join('')}</section>`;
   return `<div class="vm"><main class="vm-stage"><div class="row wrap between"><h1>Les deux XV sont verrouillés</h1>${btn('duo-sim','Simuler le duel','play','primary')}</div><div class="gridtwo block">${show(s)}${show(d.other)}</div></main></div>`;
 }
 function confirm(until){
   const d=s.duo,end=s.week===53,current=Sim.next(s)?.week===s.week;
   const limit=Math.min(until||54,d.until||54,horizon(s));
   const range=end?'Passage à la saison suivante':current?'Match contre '+esc(vs(Sim.next(s)).name):'Calendrier commun jusqu’au '+when(limit,'date');
   const extra=end?'<p>Fins de contrat sans prolongation · '+esc(Sim.recap(s).expired.join(', ')||'Aucune')+'</p>'+btn('expiry','Gérer les contrats','clipboard-pen'):current?'<p>Plan de jeu · '+PLANS[s.tactic]+' · '+INTENSITY[s.intensity]+'. '+esc(Finance.check(s))+'</p>'+navBtn('lineup','Vérifier les 23','shirt'):'';
   confirmBox('Verrouiller mon tour',`<h2>${range}</h2><p>${d.locked?'Les deux clubs avanceront ensemble.':'Passez ensuite l’ordinateur à '+esc(d.other.manager)+'.'} ${duel(s)?'Les deux compositions seront révélées ensemble.':'Les rencontres sont simulées avec les consignes enregistrées.'}</p>${extra}${Agenda.warning(Agenda.expiring(s,limit))}`,'duo-lock',limit,d.locked?'Valider':'Passer la main');
 }
 function action(act,d){
   if(!act.startsWith('duo-'))return false;
   if(!s.duo)return true;
   if(act==='duo-enter')s.duo.curtain=false;
   if(act==='duo-lock'&&!lock(s,+d.id))return toast('Tour non validé. Vérifiez le calendrier.');
   if(act==='duo-sim'&&s.duo.reveal&&!simulate(s))return toast('Simulation interrompue.');
   pending=null;save();go('home');return true;
 }
 return {enable,each,second,managed,validate,lock,simulate,horizon,settings,options,action,bar,screen,confirm};
})();
