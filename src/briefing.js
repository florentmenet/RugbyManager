/* Courrier du staff. Les observations sont datées et ne consomment aucun tirage
   de simulation. Une note lue après la rencontre reste celle de l'époque. */
const Briefing=(()=>{
 'use strict';
 const rates={normal:'Deux matchs sur trois + affiches',light:'Un match sur trois + affiches',all:'Chaque match'};
 const fixtureKey=(s,f)=>f?[s.year,f.week,f.home,f.away].join('/'):'';
 const date=s=>s.year*52+s.week;
 const count=(n,label)=>n+' '+label+(n>1?'s':'');
 const opponent=(s,f)=>s.id===f.home?f.away:f.home;
 const advice={
   set:['power','Jouez au près pour obtenir des mêlées et mettre leur première ligne sous pression.'],
   air:['maul','Cherchez les pénaltouches. Votre alignement peut fournir de bons ballons au maul.'],
   pace:['wide','Écartez vite après deux temps de jeu pour lancer les ailiers.'],
   foot:['kick','Jouez dans leur dos et faites monter la ligne ensemble sur les dégagements.'],
   pack:['pick','Fixez leurs avants autour des rucks par des charges courtes.'],
   pass:['offload','Gardez un soutien dans chaque intervalle pour jouer après contact.']
 };
 function analyse(s,f){
   const game=Rival.study(s,f);
   if(!game)return;
   const {my,metrics,enemy,tactic,strategy,kicker}=game;
   const gaps=Object.keys(my).sort((a,b)=>(my[b]-metrics[b])-(my[a]-metrics[a]));
   const best=gaps[0],risk=gaps.at(-1),positive=my[best]-metrics[best]>=1;
   const compare=k=>Rival.names[k]+' · '+Math.round(my[k])+' contre '+Math.round(metrics[k]);
   const form=Sim.fixtures(s,enemy).filter(x=>x.score).slice(-5);
   const total=form.reduce((v,x)=>v+(x.tries?.[Number(x.away===enemy)]||0),0);
   const state=form.length?count(form.filter(x=>x.winner===enemy).length,'victoire')+' et '+count(total,'essai')+(form.length===1?' sur son premier match.':' sur les '+form.length+' derniers matchs.'):'Aucun match joué cette saison.';
   const results=form.map(x=>!x.winner?'N':x.winner===enemy?'V':'D');
   const predicted=s.duo?.other.id===enemy?'Estimation à partir du groupe disponible, sans accès aux consignes de l’autre manager.':'Plan probable · '+PLANS[tactic]+'. Défense · '+Sport.defense[strategy.defense]+'. Banc prévu · '+strategy.bench+' + '+(8-strategy.bench)+'.';
   const duel=k=>[Rival.names[k],Math.round(my[k]),Math.round(metrics[k])];
   const explanation=positive?advice[best][1]:'C’est votre secteur le plus proche du leur. Prenez les points faciles et limitez les relances depuis vos 22.';
   return {opponent:enemy,week:f.week,fixture:fixtureKey(s,f),kicker,results,duels:[duel(risk),duel(best)],
    tactic:positive?advice[best][0]:'balanced',
    summary:predicted+' '+(positive?compare(best)+'. '+explanation:Rival.response[tactic]),
    sections:[['Leur dynamique',state+' '+predicted],
     ['À surveiller',Rival.response[tactic]+' Buteur pressenti · '+s.players[kicker].name+'.'],
     [positive?'Votre avantage':'Le moindre risque',explanation]]};
 }
 function send(s,f,manual=false){
   const key=fixtureKey(s,f),existing=s.news.find(n=>n.report?.fixture===key&&n.owner===s.id);
   if(!f||f.score||existing||s.live)return existing;
   const report=analyse(s,f);
   if(!report)return;
   Sim.notify(s,'Analyse','Rapport adverse · '+s.teams[report.opponent].short,report.summary,'strategie');
   Object.assign(s.news[0],{owner:s.id,report,manual});
   return s.news[0];
 }
 function upcoming(s,first=false){
   const f=Sim.next(s);
   if(!f||s.live||(!first&&f.week>s.week+2))return;
   const list=Sim.fixtures(s),n=list.findIndex(x=>x===f);
   const important=(f.ko??f.stage!=='Saison régulière')||f.tree||f.access||Office.derby(s,f)||(!f.cup&&f.stage==='Saison régulière'&&!list.some(g=>!g.cup&&g.stage===f.stage&&g.week>f.week));
   const rate=s.reportRate||'normal';
   if(important||rate==='all'||(rate==='light'?n%3===0:n%3!==2))send(s,f);
 }
 function assistant(s){
   if(s.week>52||s.live)return;
   const history=(s.staffMemo??={})[s.id]??={};
   if(date(s)-(history.last||s.year*52)<3)return;
   const next=Sim.next(s),squad=Sim.squad(s),club=!Sim.team(s).national;
   const starters=s.line.slice(0,15).map(id=>s.players[id]).filter(Boolean);
   const fresh=pos=>squad.filter(q=>!q.injury&&!starters.includes(q)&&!q.returnPlan&&Positions.canPlay(q,pos)).sort((a,b)=>b.rating+b.fitness-a.rating-a.fitness)[0];
   function note(kind,title,text,link,p,delay=8){
     if(date(s)-(history[kind]||0)<delay)return false;
     Sim.notify(s,'Adjoint',title,text,link);
     Object.assign(s.news[0],{owner:s.id,advice:kind,focus:p?.id});
     history.last=history[kind]=date(s);
     return true;
   }
   if(next&&next.week<=s.week+1){
     const issue=Finance.check(s);
     if(issue&&note('jiff','Feuille à vérifier',issue,'lineup'))return;
     const tired=starters.filter(p=>p.fitness<81).sort((a,b)=>a.fitness-b.fitness)[0];
     if(tired){
       const sub=fresh(KIT[starters.indexOf(tired)]);
       const replacement=sub&&sub.fitness>=tired.fitness+6;
       const help=replacement?sub.name+' peut couvrir le poste à '+Math.round(sub.fitness)+' % de condition.':'Prévoyez une sortie à la pause et allégez la charge des titulaires.';
       if(note('rest','Ménager '+tired.name,tired.name+' est à '+Math.round(tired.fitness)+' % de condition. '+help,'lineup',tired,5)){
         if(replacement)s.news[0].alternative=sub.id;
         return;
       }
     }
     const recent=Sim.fixtures(s).filter(f=>f.details?.stats).slice(-3);
     const sum=k=>recent.reduce((a,f)=>a+(f.details.stats[k]?.[Number(f.away===s.id)]||0),0);
     if(recent.length>=2){
       for(const [key,name,hint] of [['lineouts','touches','Visez le premier bloc et répétez les annonces en séance de conquête.'],['scrums','mêlées','Travaillez la conquête et prévoyez du sang neuf en première ligne vers la 50ᵉ.']]){
         const total=sum(key),lost=total-sum(key+'Won');
         if(total>=5&&lost/total>=.25&&note(key,'Sécuriser nos '+name,'Sur nos '+recent.length+' dernières rencontres, nous avons perdu '+lost+' de nos '+total+' '+name+'. '+hint,'tactics'))return;
       }
       if(sum('penalties')>=recent.length*9){
         const strategy=Sport.strategy(s,s.id);
         const hint=MatchPlan.discipline(strategy)!=='safe'?'Dans Tactiques, choisissez « Limiter les fautes » pour disputer moins de rucks. Vous récupérerez aussi moins de ballons.':
           strategy.defense==='blitz'?'Vous contestez déjà peu de rucks. Dans les réglages de défense, remplacez la montée agressive par une défense glissée.':
           s.intensity!=='low'?'Vous contestez déjà peu de rucks. Passez à une intensité modérée pour réduire encore le risque de faute.':
           'Vos consignes sont déjà prudentes. Comparez la discipline des avants sur leurs fiches avant de composer le XV.';
         if(note('discipline','Réduire les fautes',sum('penalties')+' pénalités concédées en '+recent.length+' rencontres. '+hint,'strategie'))return;
       }
     }
   }
   if(club){
     const pending=s.prospects.filter(q=>q.until-Business.day(s)<=4&&q.until>=Business.day(s)).sort((a,b)=>a.until-b.until);
     if(pending.length&&note('youth','Dernier examen · '+pending[0].p.name,'Ce dossier de détection expire '+(pending[0].until<=Business.day(s)?'cette semaine':'dans '+count(pending[0].until-Business.day(s),'semaine'))+'. Comparez son profil avec vos jeunes du même poste avant de décider.','youth'))return;
     const expiry=squad.filter(p=>p.contract===1&&!p.joker&&!p.precontract&&p.retire>p.age+1).sort((a,b)=>b.rating-a.rating);
     if(s.week>=27&&expiry.length&&note('contracts','Préparer juillet · '+expiry[0].name,count(expiry.length,'contrat')+(expiry.length===1?' arrive':' arrivent')+' à échéance. '+expiry[0].name+' a la meilleure note du groupe concerné. Vérifiez la marge salariale avant de négocier.','squad',expiry[0],13))return;
     const sparse=Object.keys(POS).find(pos=>squad.filter(p=>!p.injury&&Positions.canPlay(p,pos)).length<=Sport.slots(s).filter(k=>k===pos).length);
     if(sparse){
       const depth=squad.filter(p=>!p.injury&&Positions.canPlay(p,sparse)).length;
       if(note('depth','Peu de solutions · '+POS[sparse],count(depth,'joueur')+' disponible'+(depth>1?'s':'')+' pour '+count(Sport.slots(s).filter(k=>k===sparse).length,'place')+' sur la feuille, polyvalents compris. Vérifiez le marché ou les espoirs avant la prochaine blessure.','market',null,12)){
         s.news[0].position=sparse;return;
       }
     }
   }
   if(next){
     const youth=squad.filter(p=>p.age<=23&&!p.injury&&p.season.minutes<120&&!starters.includes(p)&&p.fitness>=87).sort((a,b)=>b.rating-a.rating)[0];
     if(youth&&note('young','Donner sa chance à '+youth.name,POS[youth.pos]+' de '+youth.age+' ans, '+youth.name+' ne compte que '+youth.season.minutes+' minutes cette saison. Avec '+Math.round(youth.fitness)+' % de condition, une entrée à la 60ᵉ permettrait de le tester.','lineup',youth,10))return;
     const busy=Sim.fixtures(s).filter(f=>!f.score&&f.week<s.week+4);
     if(busy.length>=3&&note('run','Un mois chargé',busy.length+' matchs en quatre semaines. Préparez une rotation sur la deuxième rencontre contre '+s.teams[opponent(s,busy[1])].short+' pour ménager les titulaires.','lineup',null,10))return;
     const cover=starters.find(p=>!Positions.canPlay(p,KIT[starters.indexOf(p)]));
     if(cover&&note('cover','Poste inhabituel · '+cover.name,cover.name+' est aligné hors de ses postes maîtrisés. Vérifiez les réservistes ou préparez une reconversion si le besoin se prolonge.','lineup',cover))return;
   }
 }
 function week(s,first=false){
   if(s.live||s.week>52)return;
   if(!first)assistant(s);
   upcoming(s,first);
   if(s.alt){
     // Les courriers des deux mandats arrivent dans la même boîte.
     const secondary={...s,...s.alt,alt:s,news:s.news,mail:s.mail};
     upcoming(secondary,first);s.mail=secondary.mail;
   }
 }
 function current(s){
   const key=fixtureKey(s,Sim.next(s));
   return s.news.find(m=>m.owner===s.id&&m.report?.fixture===key);
 }
 function toolbar(){
   const f=Sim.next(s),m=current(s);
   return `<section class="panel pad bf-tools"><div class="row wrap between"><div><small>Prochain adversaire</small><h2>${f?esc(vs(f).name):'Calendrier terminé'}</h2></div>
    ${f?btn(m?'mail':'bf-request',m?'Lire le rapport':'Demander le rapport','clipboard-list','primary',m?.id||''):''}</div>
    <div class="row wrap between block">${field('Rapports automatiques',sel('reportRate',rates,s.reportRate||'normal'))}
    <div class="row wrap">${tabs({all:'Tous',reports:'Adversaires',advice:'Conseils',unread:'Non lus'},tab||'all')}</div></div></section>`;
 }
 function matches(m){
   return tab==='reports'?!!m.report:tab==='advice'?!!m.advice:tab==='unread'?!m.read:true;
 }
 function disciplineAdvice(m){
   return m.advice==='discipline'&&(m.owner===s.id||m.owner===s.alt?.id)&&m.year===s.year&&s.week-m.week<4;
 }
 function open(m){
   m.read=true;
   const r=m.report,owner=m.owner,other=owner!==s.id,desk=other&&s.alt?.id===owner?{...s,...s.alt}:s;
   const active=!!r&&desk.id===owner&&r.fixture===fixtureKey(s,Sim.next(desk));
   if(active){
     // Les blessures, les rotations et les autres résultats peuvent dater la prévision.
     const updated=analyse(desk,Sim.next(desk));
     if(updated){Object.assign(r,updated);m.text=r.summary}
   }
   save();render();
   const focus=r?.kicker||m.focus,p=s.players[focus];
   const notes=r?`<div class="row wrap bf-match">${badge(club(r.opponent),44)}<div><small>${esc(club(owner).short)} · ${when(r.week,'date',m.year)}</small><b>${esc(club(r.opponent).name)}</b></div>${r.results?.length?'<span class="form">'+r.results.map(v=>`<span class="f-${esc(v)}">${esc(v)}</span>`).join('')+'</span>':''}${tag(active?'À préparer':'Archive',active?'mint':'')}</div>`+
       (r.duels?`<div class="bf-comparison"><div class="row between rv-key"><b>Votre XV</b><small>Notes sur 99</small><b>${esc(club(r.opponent).short)}</b></div>${r.duels.map(([label,a,b])=>`<div class="rv-line"><i><em style="width:${clamp(a,0,100)}%"></em></i><strong>${esc(a)}</strong><span>${esc(label)}</span><strong>${esc(b)}</strong><i><em style="width:${clamp(b,0,100)}%"></em></i></div>`).join('')}</div>`:'')+
       r.sections.map(([title,body])=>`<div class="bf-line"><b>${esc(title)}</b><p>${esc(body)}</p></div>`).join(''):'<p>'+esc(m.text)+'</p>';
   const nav=r?'strategie':m.link;
   const suggested={run:'Planifier les rotations',contracts:'Voir les fins de contrat',depth:'Chercher à ce poste'};
   const discipline=disciplineAdvice(m)?(MatchPlan.discipline(Sport.strategy(s,owner))==='safe'?
     tag('Limiter les fautes · activé','mint'):btn('bf-discipline','Limiter les fautes','shield-check','',m.id)):'';
   const links=(!r||active)?btn('bf-route',suggested[m.advice]||(nav==='strategie'?'Ajuster les tactiques':inboxTitle(nav)),'arrow-right','primary',m.id):'';
   const duel=m.alternative&&s.players[m.alternative]&&p&&s.id===owner&&[m.alternative,p.id].every(k=>mine(s.players[k])&&!s.players[k].injury);
   openModal(m.section,`<small>${when(m.week,'full',m.year)}</small><h2>${esc(m.title)}</h2>${notes}
    <div class="row wrap block">${p?btn('player',esc(p.name),'user-round','',p.id):''}${discipline}${links}
    ${duel?btn('bf-duel','Comparer les deux joueurs','users-round','',m.id):''}${active?btn('bf-study','Comparer les XV','users','',m.id):''}${active&&desk.tactic!==r.tactic?btn('bf-use','Adopter · '+PLANS[r.tactic],'check','',m.id):''}
    ${active&&!other&&!s.duo&&s.week===r.week?btn('continue','Jouer','play'):''}</div>`);
 }
 function action(act,d){
   if(!act.startsWith('bf-'))return false;
   if(act==='bf-request'){
     const m=send(s,Sim.next(s),true);
     if(m)open(m);else toast('Le groupe adverse est encore incomplet. Réessayez la semaine du match.');
     return true;
   }
   const m=s.news.find(m=>m.id===+d.id);
   if(!m)return true;
   if(act==='bf-discipline'&&!disciplineAdvice(m))return true;
   if(m.owner!==s.id&&m.owner===s.alt?.id)Office.swap(s);
   if(act==='bf-discipline'){
     MatchPlan.setDiscipline(s,'safe');finish('Limiter les fautes · consigne enregistrée pour '+Sim.team(s).short+'.');return true;
   }
   if(act==='bf-duel'){
     go('lineup');Lineup.action('lu-duel',{id:m.focus,other:m.alternative});return true;
   }
   if(act==='bf-route'){
     if(m.advice==='depth'&&m.position&&!nat()){
       save();go('effectif',{'ef-pos':m.position});return true;
     }
     save();go(m.report?'strategie':m.link);
     if(m.advice==='run')Lineup.action('lu-planner',{});
     if(m.advice==='contracts'){tab='end';render()}
     if(m.advice==='depth'&&m.position){filter.pos=m.position;render()}
     return true;
   }
   if(current(s)!==m){toast('Ce rapport est archivé.');return true}
   if(act==='bf-study'){
     save();render();openModal('Comparaison des XV',Rival.view()+navBtn('lineup','Composition','shirt'),true);
   }else if(act==='bf-use'&&PLANS[m.report.tactic]){
     s.tactic=m.report.tactic;finish('Plan adopté · '+PLANS[s.tactic]+'.');
   }
   return true;
 }
 function change(el){
   if(el.id!=='reportRate'||!Object.hasOwn(rates,el.value))return false;
   s.reportRate=el.value;upcoming(s);save();render();return true;
 }
 return {week,send,current,upcoming,assistant,toolbar,matches,open,action,change};
})();
