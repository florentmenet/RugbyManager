const Desk=(()=>{
 const text=(id,ph,max=32)=>`<input id="${id}" placeholder="${ph}" maxlength="${max}">`;
 const clean=(id)=>$(id).value.replace(/[<>"\u0000]/g,'').trim();
 function custom(){
   return `<details class="block createbox"><summary>Créer mon club à la place d’une équipe</summary>
   <p>Saisissez les informations du nouveau club puis choisissez le club à remplacer dans la liste ci-dessous. Vous reprenez son effectif, ses droits sportifs et son calendrier.</p>
   <div class="gridtwo">${field('Nom du club',text('customName','Ex. Rugby Club du Lac'))}${field('Ville',text('customCity','Annecy',18))}${field('Stade',text('customGround','Stade des Alpes'))}${field('Écusson · initiales',text('customTag','RCL',4))}${field('Couleur principale','<input type="color" id="customColor" value="#1565cb">')}${field('Couleur secondaire','<input type="color" id="customSecond" value="#ffcf44">')}${field('Motif de l’écusson',sel('customCrest',{'0c2':'Couronne','4m3':'Montagnes','6e4':'Aigle','5z0':'Éclair','2s5':'Voilier','1t1':'Forteresse','7l3':'Trident','3d2':'Diamants'},'0c2'))}${field('Budget initial en k€',moneyInput('customBudget',1800,100))}<div class="row" id="preview"></div></div></details>`;
 }
 function customTeam(){
   const name=clean('#customName'),short=clean('#customCity')||name.slice(0,16),abbr=clean('#customTag').toUpperCase().replace(/[^A-Z0-9]/g,'')||initials(name)||'RC';
   return {name,short,abbr,crest:$('#customCrest').value,color:$('#customColor').value,second:$('#customSecond').value,stadium:clean('#customGround')||'Stade de '+short,custom:true};
 }
 function options(t){
   return {manager:clean('#manager')||'Alex Martin',strict:$('#strict').checked,dismiss:$('#dismiss').checked,age:clamp(+$('#managerAge').value,18,85),nat:$('#managerNat').value,custom:!t.national&&clean('#customName')?customTeam():null,budget:clamp(Math.round(+$('#customBudget').value),100,25000)};
 }
 function start(v){
   const game=Sim.create(v.id,v.manager,Date.now()>>>0);
   if(v.custom){
     Object.assign(Sim.team(game),v.custom);game.budget=v.budget;
     game.news.find(m=>m.section==='Direction').text='Bienvenue à '+v.custom.name+'. Vous reprenez les joueurs et les engagements sportifs du club remplacé.';
   }
   game.strict=v.strict;game.dismiss=v.dismiss;game.coach.age=v.age;game.coach.nat=v.nat;
   if(game.strict&&!Sim.team(game).national){delete game.finance;Finance.init(game)}
   if(v.partner)Duo.enable(game,v.partner.id,v.partner.manager);
   return game;
 }
 function dual(){
   if(s.duo)return Duo.bar();
   if(!s.alt)return '';
   const f=Sim.next(s),other=Sim.fixtures(s,s.alt.id).find(x=>!x.score);
   return `<div class="row wrap between panel pad roleswitch"><div><b>Double mandat · ${esc(team().short)}</b><small>${other?esc(club(s.alt.id).short)+' · '+when(other.week)+' · '+esc(other.stage):'Autre calendrier terminé'}${other&&f?.week===other.week?' · L’adjoint gère la rencontre de l’équipe inactive.':''}</small></div>${btn('office-swap','Passer à '+esc(club(s.alt.id).short),'arrow-left-right','primary')}</div>`;
 }
 function career(){
   const c=s.coach,t=club(Office.host(s)),l=Sim.league(s,t.league);
   return `<div class="stack"><section class="panel pad"><div class="row identity">${badge(t,57)}<div><h2>${esc(s.manager)} · ${c.age} ans</h2><p>${COUNTRY[c.nat]} · ${esc(t.name)} · Réputation du club ${stars(Math.round(Business.rep(t)))}</p></div></div>
    <div class="cells">${cell('Votre réputation',c.rep.toFixed(1)+' / 5')}${cell('Matchs',c.games)}${cell('Victoires',Math.round(100*c.wins/Math.max(1,c.games))+' %')}${cell('Titres',c.titles.length)}</div>
    <p>${c.fired?'Contrat rompu. Acceptez une offre avant de reprendre la saison.':'Objectif · top '+c.target+' sur '+l.teams.length+' en '+LEAGUES[l.id]+'. Licenciement '+(s.dismiss?'activé':'désactivé')+'.'}</p>
    ${bar(20*c.rep)}<p>${s.duo?'En carrière à deux, chaque manager conserve son club toute la partie.':'Les propositions dépendent du bilan après au moins cinq rencontres de championnat. En club, atteignez l’objectif ou gagnez au moins 55 % des matchs pour attirer une sélection.'}</p>
    ${s.alt?btn('office-leave','Quitter la sélection','x'):''}</section>
    <section class="panel">${headline('Offres de poste',tag(c.offers.length+' en attente'))}
    ${c.offers.map(o=>`<div class="ph border"><div class="row">${badge(club(o.id),43)}<div><b>${esc(club(o.id).name)}</b><small>${club(o.id).national?'Sélection · cumul possible':'Club · changement immédiat'} · ${cash(o.budget)} · Top ${o.target}</small></div></div>
    <div class="row wrap block">${btn('office-ask','Accepter','check','primary',o.id)}${o.negotiated||club(o.id).national?'':btn('office-negotiate','Demander +15 %','hand-coins','',o.id)}${btn('office-decline','Refuser','x','plain',o.id)}</div></div>`).join('')||empty('Aucune proposition pour le moment.')}</section>
    <div class="gridtwo"><section class="panel">${headline('Parcours')}${c.jobs.map(q=>`<div class="row ph border">${badge(club(q.id),27)} ${q.year} · ${esc(club(q.id).name)}</div>`).join('')}</section>
    <section class="panel">${headline('Trophées')}${c.titles.map(q=>`<div class="row ph border">${badge(club(q.id),27)} ${season(q.year)} · ${esc(q.name)}</div>`).join('')||empty('Premier titre à conquérir.')}</section></div></div>`;
 }
 function journal(){
   return `<div class="stack"><section class="presshero panel pad"><span class="kicker">Gazette de l’ovalie · ${when(s.week,'date')}</span><h2>${esc(s.press[0]?.title||'La saison est lancée')}</h2><p>${esc(s.press[0]?.text||'Transferts, derbys et résultats du monde entier.')}</p></section>
   <div class="gridtwo">${s.press.slice(1).map(r=>`<section class="panel pad"><div class="row between">${tag(esc(r.type))}<small>${when(r.week,'date',r.year)}</small></div><h2 class="block">${esc(r.title)}</h2><p>${esc(r.text)}</p></section>`).join('')}</div></div>`;
 }
 function museum(){
   const b=Office.book(s,s.id),list=Object.values(b.records);
   const record=(k,title)=>`<section class="panel">${headline(title)}${list.slice().sort((a,b)=>b[k]-a[k]).slice(0,5).map(r=>`<div class="row between border ph"><b>${esc(r[0])}</b>${tag(r[k],'mint')}</div>`).join('')}</section>`;
   const xv=arr=>arr.map((n,i)=>`<div class="row border ph">${tag(i+1)} ${esc(n)}</div>`).join('');
   return `<div class="stack"><section class="panel pad"><div class="row">${badge(team(),50)}<h2>${esc(team().name)} · ${b.titles.length} trophée(s)</h2></div>
    <p>Plus grande victoire · ${esc(b.win?.label||'—')}<br>Plus grande défaite · ${esc(b.loss?.label||'—')}<br>Transfert record · ${esc(b.transfer||'—')}</p><p>Formés au club et internationaux · ${esc(b.graduates.join(', ')||'—')}</p>
    <p>Maillots d’honneur · ${esc(b.honors.join(' · ')||'—')}</p>${b.legends.length?`<div class="row wrap">${sel('honor',Object.fromEntries(b.legends.map((n,i)=>[i,n])),0)}${btn('office-honor','Honorer une légende','medal')}</div>`:''}</section>
    ${Heritage.museum()}<div class="gridtwo">${record(1,'Apparitions')+record(2,'Essais')+record(3,'Points')}<section class="panel">${headline('Titres')}${b.titles.map(q=>`<div class="ph border">${season(q.year)} · ${esc(q.name)}</div>`).join('')}</section></div>
    <section class="panel">${headline('Distinctions mondiales et XV types')}${s.awards.map(a=>`<details class="border pad"><summary>${season(a.year)} · ${esc(a.best)}</summary><p>Meilleur espoir · ${esc(a.youth)}</p><details><summary>XV mondial</summary>${xv(a.xv)}</details>${Object.entries(a.leagues).map(([id,k])=>`<details class="block"><summary>${LEAGUES[id]} · ${esc(k.best)}</summary><p>Meilleur réalisateur · ${esc(k.points)}<br>Meilleur marqueur · ${esc(k.tries)}<br>Entraîneur · ${esc(k.coach)}</p>${xv(k.xv)}</details>`).join('')}</details>`).join('')||empty('Les récompenses seront attribuées à l’intersaison.')}</section></div>`;
 }
 function veterans(){
   if(nat()||!s.alumni.length)return '';
   return `<section class="panel">${headline('Joueurs reconvertis')}<p class="padtext">Un ancien peut rejoindre le recrutement ou prendre la direction du centre.</p>${s.alumni.map(a=>`<div class="row wrap between ph border"><b>${esc(a.name)} · ${stars(a.quality)}</b><div class="row wrap">${btn('office-scout','Recruteur','','',a.id)}${btn('office-director','Formation','','',a.id)}</div></div>`).join('')}</section>`;
 }
 function action(act,id){
   if(act.startsWith('yu-')){
     const q=s.prospects.find(x=>x.p.id===id);
     if(act==='yu-wait'){q.keep=!q.keep;finish(q.keep?'Observation renforcée.':'Suivi standard rétabli.')}
     else operation(Youth.accept(s,id,act==='yu-sign'),act==='yu-sign'?'Le joueur rejoint le centre.':'Piste abandonnée.');
     return true;
   }
   if(!act.startsWith('office-'))return false;
   const c=s.coach,o=c.offers.find(x=>x.id===id);
   switch(act){
     case 'office-swap':Office.swap(s);save();go('home');break;
     case 'office-leave':confirmBox('Quitter la sélection','Votre contrat de club sera conservé.','office-quit');break;
     case 'office-quit':if(nat())Office.swap(s);s.alt=null;save();go('career');break;
     case 'office-ask':confirmBox('Signer à '+club(id).short,club(id).national?'Vous conservez votre club. Tout mandat national précédent prend fin.':'Vous quittez votre club immédiatement. Votre ancienne académie sera libérée.', 'office-take',id,'Signer');break;
     case 'office-take':Office.take(s,id);save();go('home');break;
     case 'office-negotiate':if(!o.negotiated&&Sim.rand(s)<.75){o.negotiated=true;o.budget=Math.round(o.budget*1.15);finish('Budget revu à la hausse.');break}
       c.offers=c.offers.filter(x=>x!==o);finish('Le club a retiré son offre.');break;
     case 'office-decline':c.offers=c.offers.filter(x=>x!==o);finish();break;
     case 'office-honor':{const b=Office.book(s,s.id),n=b.legends[+$('#honor').value];if(!b.honors.includes(n))b.honors.push(n);finish();break}
     case 'office-director':case 'office-scout':{
       const a=s.alumni.find(v=>v.id===id);
       s.staffPool=s.staffPool.filter(q=>q.id!==id);
       s.staffPool.push({...a,role:act==='office-scout'?'scout':'director',cost:a.quality**2*16});
       handle('hireask',{id});break;
     }
   }
   return true;
 }
 return {custom,options,customTeam,start,dual,career,journal,museum,veterans,action};
})();
