/* Mémoire du club, rivalités nées sur le terrain et passage du brassard. */
const Heritage=(()=>{
 'use strict';
 const key=(a,b)=>[a,b].sort().join('/');
 const record=(s,a,b)=>s.duels?.[key(a,b)];
 const active=(s,f)=>(record(s,f.home,f.away)?.heat||0)>=6;
 const quotes={calm:'« Notre réponse sera sur le terrain. »',bold:'« Cette fois, la victoire est pour nous. »'};
 const nextHome=s=>Sim.fixtures(s).filter(f=>!f.score&&!f.neutral&&f.home===s.id&&f.stage==='Saison régulière').at(-1);
 const due=s=>Sim.squad(s).filter(p=>p.age+1>=p.retire&&!p.injury);
 function add(s,a,b,n,line){
   if(!a||!b||a===b||s.teams[a]?.national||s.teams[b]?.national)return;
   const d=(s.duels??={})[key(a,b)]??={a,b,heat:0,log:[]};
   const old=d.heat;
   d.heat=clamp(old+n,0,10);
   d.log.unshift({year:s.year,line});d.log.length=Math.min(6,d.log.length);
   if(old<6&&d.heat>=6)Office.news(s,'Rivalité',s.teams[a].short+' et '+s.teams[b].short+' ont des comptes à régler',line);
 }
 function transfer(s,p,from,to){
   if(!from||!to||![from,to].some(id=>Duo.managed(s,id)))return;
   const tense=p.worry||p.exit||p.rating>=s.teams[from].power-1;
   add(s,from,to,tense?3:1,p.name+' quitte '+s.teams[from].short+' pour '+s.teams[to].short+'.');
 }
 function week(s){
   if(Sim.team(s).national||s.week>52)return;
   const f=Sim.next(s);
   if(!f||f.week>s.week+2)return;
   const enemy=f.home===s.id?f.away:f.home;
   if(active(s,f)&&!(f.warned||[]).includes(s.id)){
     (f.warned??=[]).push(s.id);
     Sim.notify(s,'Vestiaire','Retrouvailles · '+s.teams[enemy].short,record(s,s.id,enemy).log[0].line+' Le vestiaire attend votre prise de parole avant ce match.','lineup');
   }
   if(f===nextHome(s)&&!f.farewellNotice&&due(s).length){
     f.farewellNotice=true;
     Sim.notify(s,'Carrière','Un dernier tour d’honneur','Dernière réception de la phase régulière. Préparez le passage du brassard pour '+due(s)[0].name+' depuis la composition.','lineup');
   }
 }
 function choose(s,id,mode){
   const f=nextHome(s),p=due(s).find(p=>p.id===id);
   if(!f||f!==Sim.next(s)||!p||s.live||!['start','pass','finish'].includes(mode))return 'Hommage indisponible.';
   const bench=mode==='finish',line=s.line.slice(),index=line.indexOf(id);
   const usable=(slot,sub)=>slot>=0&&(slot>=15)===sub;
   const pos=Sport.slots(s);
   const available=line.map((k,i)=>i).filter(i=>usable(i,bench)&&Positions.canPlay(p,pos[i]));
   const target=usable(index,bench)?index:available[0];
   if(target==null)return 'Aucune place compatible. Adaptez votre banc ou votre composition.';
   if(index>=0)line[index]=line[target];
   line[target]=id;
   const partner=line.find((k,i)=>usable(i,!bench)&&(bench?Positions.canPlay(p,pos[i]):Positions.canPlay(s.players[k],pos[target])));
   if(mode!=='start'&&!partner)return 'Ajoutez un remplaçant compatible avec ce poste.';
   const successor=line.slice(0,15).filter(k=>k!==id).sort((a,b)=>Sport.skills(s.players[b]).leadership-Sport.skills(s.players[a]).leadership)[0];
   s.line=line;Sim.plan(s);
   if(!bench)s.captain=id;
   f.farewell={id,mode,partner,successor};
   return '';
 }
 function prepare(s,f,m){
   const h=f.farewell;
   if(h){
     const t=m.home,i=t.lineup.findIndex(a=>a.id===h.id),j=t.lineup.findIndex(a=>a.id===h.partner);
     if(i>=0&&(h.mode==='finish'?i>=15:i<15)){
       t.sendoff={...h};
       if(h.mode!=='finish')t.openingCaptain=t.captain=h.id;
       if(h.mode!=='start'&&j>=0&&(j<15)!==(i<15)){
         const out=i<15?h.id:h.partner,sub=i<15?h.partner:h.id;
         const changes=(t.strategy.changes||[]).filter(r=>r.out!==out&&r.sub!==sub);
         t.strategy.changes=[{minute:60,condition:'clock',out,sub,farewell:true},...changes];
       }
     }
   }
   if(!active(s,f))return;
   for(const [side,t] of [m.home,m.away].entries()){
     const quote=f.quotes?.[t.id];
     if(!Object.hasOwn(quotes,quote))continue;
     const bold=quote==='bold';
     for(const a of t.lineup){
       const nerve=a.skills.nerve;
       a.skills={...a.skills,nerve:clamp(nerve+(bold?(nerve>=75?2:-2):1),10,99)};
     }
     m.events.push({minute:0,side,type:'speech',points:0,score:[0,0],text:t.name+' · '+quotes[quote]});
   }
 }
 function captain(m){
   const t=m.home,h=t.sendoff;
   if(!h||h.done||h.mode==='start')return;
   const bench=t.lineup.find(a=>a.id===h.id);
   if(h.mode==='pass'?!bench?.out:!bench?.cameOn)return;
   const next=t.lineup.slice(0,15).find(a=>a.id===(h.mode==='finish'?h.id:h.successor)&&!a.red&&!a.yellowUntil);
   if(!next)return;
   h.done=true;h.recipient=next.name;
   t.captain=next.id;
   m.events.push({minute:m.minute,side:0,type:'farewell',text:'Le stade se lève. '+next.name+' reçoit le brassard.',points:0,score:m.score.slice(),playerId:next.id});
 }
 function result(s,f,m){
   if(s.teams[f.home].national)return;
   const gap=Math.abs(f.score[0]-f.score[1]),knockout=f.ko||f.tree||f.access||(!f.cup&&f.stage!=='Saison régulière');
   const reunion=s.teams[f.home].short+' '+f.score.join(' – ')+' '+s.teams[f.away].short+' · '+f.stage;
   const promises=Object.entries(f.quotes||{}).filter(([,v])=>v==='bold').map(([id])=>s.teams[id].short+' avait promis la victoire.');
   const tension=knockout?3:gap<=3?2:gap<=7?1:-1;
   add(s,f.home,f.away,tension+Number(promises.length>0),[reunion,...promises].join(' '));
   const h=m.home.sendoff,a=h&&m.home.lineup.find(p=>p.id===h.id);
   if(!a?.minutes)return;
   const line=a.name+' · '+a.minutes+' minutes, '+a.points+' points. '+reunion+'. '+(h.done&&h.mode==='pass'?'Brassard transmis à '+h.recipient+'.':h.done?'Une dernière entrée comme capitaine.':h.mode==='finish'?'Une dernière entrée à domicile.':'Un dernier départ à domicile.');
   const b=Office.book(s,f.home);
   (b.farewells??=[]).unshift({year:s.year,line});
   Office.news(s,'Hommage',a.name+' salué par son public',line);
 }
 function brief(){
   const f=Sim.next(s);
   if(!f||nat())return '';
   const d=record(s,s.id,vs(f).id);
   let html='';
   if(active(s,f))html+=`<section class="panel pad"><small>Rivalité · ${d.heat}/10</small><h2>Retrouvailles avec ${esc(vs(f).short)}</h2><p>${esc(d.log[0].line)}</p><p>La prudence rassure le groupe. Une promesse de victoire galvanise les cadres mais peut crisper les moins sereins.</p><div class="row wrap">${Object.entries(quotes).map(([k,v])=>btn('hr-quote',v,'message-circle-more',f.quotes?.[s.id]===k?'primary':'',k)).join('')}</div></section>`;
   if(f===nextHome(s)&&due(s).length){
     const h=f.farewell;
     html+=`<section class="panel pad"><small>Dernière réception de la phase régulière</small><h2>Le passage du brassard</h2><p>Votre choix adapte la feuille et réserve le changement prévu à la 60ᵉ, sous réserve des cartons et blessures. En direct, confirmez le changement proposé.</p>
     <div class="gridtwo">${field('Futur retraité',sel('hr-player',Object.fromEntries(due(s).map(p=>[p.id,p.name+' · '+POS[p.pos]])),h?.id))}
     ${field('Hommage',sel('hr-mode',{pass:'Capitaine puis sortie à la 60ᵉ',start:'Titulaire et capitaine',finish:'Entrée et brassard à la 60ᵉ'},h?.mode))}</div>
     <div class="row wrap block">${btn('hr-confirm','Préparer l’hommage','medal','primary')}${h?btn('hr-cancel','Annuler l’hommage','x'):''}</div></section>`;
   }
   return html;
 }
 function museum(){
   const b=Office.book(s,s.id);
   const opponents=Object.values(s.duels||{}).filter(d=>[d.a,d.b].includes(s.id)&&d.heat>=3).sort((a,b)=>b.heat-a.heat);
   if(!b.farewells?.length&&!opponents.length)return '';
   return `<section class="panel">${headline('Mémoire du club','','flame')}
     ${(b.farewells||[]).map(r=>`<p class="ph border">${season(r.year)} · ${esc(r.line)}</p>`).join('')}
     ${opponents.map(d=>`<details class="ph border"><summary>${esc(club(s.id===d.a?d.b:d.a).short)} · ${d.heat>=6?'Rivalité':'Tension'} ${d.heat}/10</summary>${d.log.map(r=>`<p>${season(r.year)} · ${esc(r.line)}</p>`).join('')}</details>`).join('')}</section>`;
 }
 function action(act,d){
   if(!act.startsWith('hr-'))return false;
   const f=Sim.next(s);
   if(act==='hr-confirm')operation(choose(s,$('#hr-player').value,$('#hr-mode').value),'Hommage préparé.');
   if(act==='hr-cancel'){delete f.farewell;finish('Hommage retiré. La composition reste modifiable.')}
   if(act==='hr-quote'&&active(s,f)&&Object.hasOwn(quotes,d.id)){(f.quotes??={})[s.id]=d.id;finish('Déclaration enregistrée.')}
   return true;
 }
 return {week,active,choose,prepare,captain,result,transfer,brief,museum,action};
})();
