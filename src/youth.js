/* Les jeunes observés vivent dans le dossier du recruteur, pas dans l'effectif. */
const Youth=(()=>{
 const profiles={any:'Tous les profils',pack:'Monstre physique',wing:'Ailier explosif',foot:'Buteur',ruck:'Gratteur',play:'Meneur de jeu',touch:'Spécialiste de la touche',prop:'Pilier dominant',multi:'Polyvalent'};
 const roles={pack:['PR','LK','BR'],wing:['WG','FB'],foot:['FH','FB'],ruck:['BR','HK'],play:['SH','FH'],touch:['LK','BR'],prop:['PR'],multi:['CE','FB','BR','FH']};
 const stamp=s=>s.year*52+s.week-1;
 function init(s){
   s.prospects??=[];s.ylog??=[];s.youth??=null;
   if(!s.youth)seasonStart(s,false);
 }
 function seasonStart(s,golden=true){
   const t=Sim.team(s);
   if(t.national)return;
   const teams=[s.id];
   const others=Object.values(s.teams).filter(c=>c.id!==s.id&&c.league===t.league);
   while(teams.length<8&&others.length)teams.push(others.splice(Sim.int(s,0,others.length-1),1)[0].id);
   if(teams.length<8)for(const v of DATA.clubs)if(!teams.includes(v.id)&&teams.length<8)teams.push(v.id);
   const rounds=[],ring=teams.slice();
   for(let i=0;i<7;i++){
     rounds.push(ring.slice(0,4).map((id,j)=>i%2?[ring[7-j],id]:[id,ring[7-j]]));
     ring.splice(1,0,ring.pop());
   }
   rounds.push(...rounds.map(r=>r.map(([a,b])=>[b,a])));
   const previous=s.youth?.champion;
   s.youth={teams,rounds,table:teams.map(id=>({id,pts:0,diff:0,w:0})),played:[],previous};
   for(const p of s.academy)p.espoir={games:0,tries:0,points:0};
   if(golden&&Sim.rand(s)<.081+Finance.effect(s,'academy')*.002){
     s.youth.golden=true;
     for(const {p} of s.prospects.filter(q=>q.job==='local-'+s.year).slice(-3)){p.pot=p.initialPot=Math.max(p.pot,Sim.int(s,89,97));p.golden=true}
     Sim.notify(s,'Formation','Une génération dorée','Trois candidats locaux se distinguent par leur potentiel. Consultez les dossiers avant la clôture.','youth');
   }
 }
 function month(s,j,a){
   j.months??=3;j.progress=(j.progress||0)+1;j.profile??='any';j.token??='r'+(++s.uid);
   const last=j.progress>=j.months;
   const candidates=s.prospects.filter(q=>q.job===j.token);
   for(const q of candidates){q.samples+=q.keep?2:1;q.precision=a.precision||0}
   const n=Sim.int(s,1,a.quality>=4?3:2);
   for(let i=0;i<n;i++){
     const profile=j.profile==='any'?Sim.pick(s,Object.keys(roles)):j.profile;
     const p=Sim.junior(s,'',Sim.pick(s,roles[profile]||KIT),j.nat||Sim.team(s).nat,a.quality);
     p.age=Sim.int(s,16,19);p.rating=Math.min(p.rating,59+2*(p.age-16)+a.quality);
     p.initial=p.rating;p.profil=profile;
     s.prospects.push({p,job:j.token,scout:a.name,quality:a.quality,precision:a.precision||0,samples:1,profile,until:stamp(s)+4*(j.months-j.progress)+8});
   }
   if(!last)j.remaining=4;
   s.ylog.unshift({when:stamp(s),scout:a.name,n,seen:candidates.length,month:j.progress,total:j.months});
   s.ylog.length=Math.min(24,s.ylog.length);
   Sim.notify(s,'Détection','Rapport '+j.progress+'/'+j.months+' · '+a.name,n+' nouveau(x) profil(s), '+candidates.length+' réévaluation(s). '+(last?'Mission terminée. Les dossiers restent ouverts huit semaines.':'Décidez qui inviter au centre ou poursuivez l’observation.'),'youth');
 }
 function limits(q,pot){
   const p=q.p,base=pot?p.pot:p.rating;
   const error=Math.max(1,(pot?15:11)-q.quality-(q.precision||0)/6-Math.floor((q.samples-1)*1.6));
   const shift=((+p.id.slice(1)*(pot?7:13))%11)/10;
   return [Math.max(35,base-Math.round(error*(.6+shift*.8))),Math.min(99,base+Math.round(error*(1.4-shift*.8)))];
 }
 function accept(s,id,take){
   const q=s.prospects.find(x=>x.p.id===id);
   if(!q)return 'Ce dossier est clos.';
   if(take){
     if(s.academy.length>=Finance.academyLimit(s))return 'Centre complet. Améliorez les infrastructures ou promouvez un jeune.';
     q.p.entered=stamp(s)-2026*52+1-4*(q.samples-1);
     q.p.espoir={games:0,tries:0,points:0};s.academy.push(q.p);
   }
   s.prospects=s.prospects.filter(x=>x!==q);
   return '';
 }
 function tick(s){
   if(Sim.team(s).national)return;
   if(s.week%4===0)for(const q of s.prospects){
     if(q.local||!s.jobs.some(j=>j.token===q.job)&&q.keep)q.samples+=q.keep?2:1;
   }
   const left=s.prospects.filter(q=>q.until<=stamp(s)||!q.local&&s.week%4===0&&q.samples>=3&&Sim.rand(s)<(q.keep?.008:.025));
   if(left.length){
     s.prospects=s.prospects.filter(q=>!left.includes(q));
     Sim.notify(s,'Détection','Dossiers clos',left.map(q=>q.p.name).join(', ')+' · Délai dépassé ou signature ailleurs.','youth');
   }
   const y=s.youth;if(!y)return;
   if(![8,10,12,14,16,20,22,25,28,30,33,36,39,42,45,47].includes(s.week))return;
   const n=y.played.length,order=()=>y.table.sort((a,b)=>b.pts-a.pts||b.diff-a.diff);
   if(n===14){const r=order();y.rounds.push([[r[0].id,r[3].id],[r[1].id,r[2].id]])}
   if(n===15)y.rounds.push([y.played[14].map(g=>g.winner)]);
   const kids=s.academy.filter(p=>!p.injury).sort((a,b)=>b.rating-a.rating).slice(0,15);
   const level=id=>id!==s.id?s.teams[id].power*.62+14:(kids.reduce((v,p)=>v+p.rating,0)+Math.max(0,15-kids.length)*56)/15+s.director.quality*.6;
   const played=(y.rounds[n]||[]).map(([a,b])=>{
     const gap=level(a)-level(b)+2;
     const scores=[1,-1].map(sign=>{
       const tries=clamp(Math.round(Sim.int(s,0,6)+sign*gap*.11),0,11);
       const pts=tries*5+Sim.int(s,0,tries)*2+Sim.int(s,0,3)*3;
       if((sign===1?a:b)===s.id&&kids.length){
         for(const p of kids){(p.espoir??={games:0,tries:0,points:0}).games++;if(p.rating<p.pot)p.growth+=.047}
         for(let i=0;i<tries;i++){const p=Sim.pick(s,kids);p.espoir.tries++;p.espoir.points+=5}
         (kids.find(p=>p.pos==='FH')||kids[0]).espoir.points+=pts-tries*5;
       }
       return pts;
     });
     if(n>=14&&scores[0]===scores[1])scores[Sim.int(s,0,1)]+=3;
     const diff=scores[0]-scores[1],winner=diff>0?a:diff<0?b:null;
     if(n<14)for(const row of y.table.filter(r=>r.id===a||r.id===b)){
       row.diff+=row.id===a?diff:-diff;row.pts+=winner===null?2:row.id===winner?4:0;
       if(row.id===winner)row.w++;
     }
     return {a,b,scores,winner};
   });
   y.played.push(played);order();
   if(n===15){
    y.champion=played[0].winner;
    Sim.notify(s,'Formation','Finale des Espoirs',s.teams[y.champion].short+' remporte le titre. Votre centre termine '+(y.table.findIndex(r=>r.id===s.id)+1)+'ᵉ de la saison régulière.','espoirs');
   }
 }
 function view(){
   const active=s.jobs.filter(j=>j.youth);
   return `<div class="stack"><section class="panel pad"><div class="row between wrap"><h2>Centre de détection</h2>${navBtn('staff','Envoyer un recruteur','user-search','primary')}</div>
   <p>Un rapport toutes les quatre semaines. Garder un dossier ouvert affine l’estimation jusqu’à la fin de la mission. « Observer » donne la priorité au dossier, double les observations et réduit le risque de signature ailleurs. Les candidatures locales de juillet restent disponibles seize semaines.</p>
   ${active.map(j=>`<div class="block"><div class="row between"><b>${esc(s.scouts.find(a=>a.id===j.staff)?.name)} · ${COUNTRY[j.nat]||COUNTRY[team().nat]}</b>${tag((j.progress||0)+' / '+j.months+' mois')}</div>${bar(100*(j.progress||0)/j.months)}<small>${profiles[j.profile]} · Prochain rapport dans ${j.remaining} sem.</small></div>`).join('')}</section>
   <div class="gridtwo">${s.prospects.slice().reverse().sort((a,b)=>Number(!!b.keep)-Number(!!a.keep)).map(q=>`<section class="panel pad"><div class="row between wrap"><h2>${esc(q.p.name)}</h2>${tag(q.local?'Candidature locale':profiles[q.profile])}</div><p>${COUNTRY[q.p.nat]} · ${q.p.age} ans · ${POS[q.p.pos]}</p><div class="cells duo">${cell('Niveau estimé',limits(q,false).join('–'))}${cell('Potentiel',limits(q,true).join('–'))}</div><p>${esc(q.scout)} · ${q.samples} observation(s) · ${Math.max(0,q.until-stamp(s))} sem. avant clôture</p><div class="row wrap">${btn('yu-sign','Inviter au centre','check','primary',q.p.id)}${btn('yu-wait',q.keep?'Sous surveillance':'Observer','eye',q.keep?'mint':'',q.p.id)}${btn('yu-drop','Refuser','x','plain',q.p.id)}</div></section>`).join('')}</div>
   ${!s.prospects.length?empty('Aucun dossier ouvert. Lancez une mission jeunesse dans Staff.') :''}
   <section class="panel">${headline('Archives des rapports',navBtn('academy','Mon centre'))}${s.ylog.map(r=>`<div class="ph border row between"><span>${when(r.when%52+1,'date',Math.floor(r.when/52))} · ${esc(r.scout)} · ${r.month}/${r.total}</span><b>${r.n} nouveaux · ${r.seen} suivis</b></div>`).join('')}</section></div>`;
 }
 function espoirs(){
   const y=s.youth;
   return `<div class="stack"><div class="panel pad"><h2>Espoirs · ${season()}</h2><p>${esc(s.director.name)} dirige l’équipe. Les quinze meilleurs espoirs disponibles jouent, avec des renforts locaux si nécessaire. Poule de huit clubs, quatre qualifiés pour les demi-finales.</p>${y.champion?tag('Champion · '+esc(club(y.champion).name),'mint'):tag(y.played.length+' / 16 journées')} ${y.golden?tag('Génération dorée','gold'):''}</div>
   <div class="gridtwo"><section class="panel">${headline('Classement')}<table><tr><th>Équipe</th><th>G</th><th>Diff.</th><th>Pts</th></tr>${y.table.map(r=>`<tr><td class="${r.id===s.id?'positive':''}">${esc(club(r.id).short)}</td><td>${r.w}</td><td>${r.diff}</td><td>${r.pts}</td></tr>`).join('')}</table></section>
   <section class="panel">${headline('Meilleurs espoirs',more('academy','Centre'))}<div class="scroll"><table><tr><th>Joueur</th><th>MJ</th><th>Essais</th><th>Pts</th></tr>${s.academy.slice().sort((a,b)=>(b.espoir?.points||0)-(a.espoir?.points||0)).map(p=>`<tr data-act="player" data-id="${p.id}"><td>${esc(p.name)}</td><td>${p.espoir?.games||0}</td><td>${p.espoir?.tries||0}</td><td>${p.espoir?.points||0}</td></tr>`).join('')}</table></div></section></div>
   <section class="panel">${headline('Rencontres')}${y.played.map((games,i)=>games.filter(g=>i>=14||[g.a,g.b].includes(s.id)).map(g=>`<div class="row between ph border"><small>${i===15?'Finale':i===14?'Demi-finale':'J'+(i+1)}</small><b>${esc(club(g.a).short)}　${g.scores.join(' – ')}　${esc(club(g.b).short)}</b></div>`).join('')).reverse().join('')}</section></div>`;
 }
 return {init,seasonStart,tick,month,accept,profiles,view,espoirs};
})();
