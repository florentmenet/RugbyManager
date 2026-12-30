/* Coaching attaché à la rencontre, avec les identifiants des joueurs.
   Les changements sont proposés en direct et effectués par l'adjoint en simulation. */
const MatchPlan=(()=>{
 const conditions={clock:'À la minute prévue',tired:'Ou énergie à 65 %',scrum:'Ou deux mêlées perdues',behind:'Ou menés de 8 points après la pause',ahead:'Ou 10 points d’avance après la pause'};
 const limits={20:'20 min',30:'30 min',40:'40 min',50:'50 min',60:'60 min',70:'70 min',80:'80 min'};
 const ready=p=>p&&!p.red&&!p.yellowUntil&&!p.out;
 const target=(s,id=s.id)=>Sim.fixtures(s,id).find(f=>!f.score);
 const key=(s,f)=>f?[s.year,f.week,f.home,f.away].join('/'):'';
 const disciplines={safe:'Limiter les fautes',balanced:'Équilibre',hunt:'Gratter plus'};
 const discipline=strategy=>Object.hasOwn(disciplines,strategy?.discipline)?strategy.discipline:'balanced';
 function setDiscipline(s,value){
   if(!Object.hasOwn(disciplines,value))return false;
   (s.strategy??={})[s.id]={...Sport.strategy(s,s.id),discipline:value};
   return true;
 }
 function disciplineTip(strategy,intensity){
   const mode=discipline(strategy);
   const tip=mode==='safe'?'Laissez les rucks disputés. Vous risquez moins de pénalités, mais vous récupérez moins de ballons et l’adversaire joue plus vite.':
     mode==='hunt'?'Contestez davantage les rucks pour ralentir les sorties et récupérer des ballons. Le risque de pénalité augmente.':
     'Contestez les rucks quand le soutien adverse tarde à arriver. Limitez les fautes pour protéger une avance ou grattez plus pour reprendre le ballon.';
   if(intensity==='high'&&strategy?.defense==='blitz')return tip+' L’intensité élevée et la montée agressive augmentent le risque de faute.';
   if(intensity==='high')return tip+' L’intensité élevée augmente le risque de faute.';
   if(strategy?.defense==='blitz')return tip+' La montée agressive augmente le risque de faute.';
   return tip;
 }
 function disciplineRecord(s){
   const recent=Sim.fixtures(s).filter(f=>f.details?.stats?.penalties&&f.details.stats.turnovers).slice(-3);
   const total=key=>recent.reduce((n,f)=>n+f.details.stats[key][Number(f.away===s.id)],0);
   return {games:recent.length,penalties:total('penalties'),turnovers:total('turnovers')};
 }
 function plans(s,id=s.id){
   const fixture=key(s,target(s,id)),saved=s.gameplans?.[id];
   return saved?.fixture===fixture?saved.rules:[];
 }
 function store(s,rules){
   (s.gameplans??={})[s.id]={fixture:key(s,target(s)),rules};
 }
 function program(s,out,sub,minute,condition){
   if(!target(s)||!Object.hasOwn(conditions,condition)||!Number.isInteger(minute)||minute%5||minute<5||minute>75)return 'Vérifiez la rencontre et le moment du changement.';
   if(!s.line.slice(0,15).includes(out)||!s.line.slice(15).includes(sub))return 'Sélectionnez un titulaire et un remplaçant.';
   const rules=plans(s);
   if(rules.some(r=>r.out===out||r.sub===sub))return 'Un de ces joueurs a déjà un changement prévu.';
   store(s,[...rules,{out,sub,minute,condition}].sort((a,b)=>a.minute-b.minute));return '';
 }
 function recovered(s,p){
   p.returnPlan={start:Business.day(s)+1,limit:30};
   Sim.notify(s,'Infirmerie',p.name+' reprend avec le groupe','Le staff propose 30 minutes pour son premier match. Ajustez la limite dans l’infirmerie.','infirmerie');
 }
 function rehab(s,p){
   const r=p.returnPlan;
   p.fitness=Math.min(100,p.fitness+4);
   if(Business.day(s)-r.start>=2)delete p.returnPlan;
 }
 function attach(s,t){
   const list=t.lineup;
   const rules=plans(s,t.id).filter(r=>list.slice(0,15).some(p=>p.id===r.out)&&list.slice(15).some(p=>p.id===r.sub)).map(r=>({...r}));
   for(const a of list){
     const p=s.players[a.id],r=p?.returnPlan;
     if(r&&Object.hasOwn(limits,r.limit))a.limit=r.limit;
   }
   if(rules.length)t.strategy={...t.strategy,changes:rules};
 }
 const indices=(t,off,on)=>[t.lineup.findIndex(p=>p.id===off),t.lineup.findIndex(p=>p.id===on)];
 function trigger(m,t,side,r,p){
   if(m.minute>=r.minute)return true;
   if(r.condition==='tired')return p.energy<=65;
   if(r.condition==='scrum')return (m.incidents?.scrums||[]).filter(e=>e.side===side).length>=2;
   const lead=m.score[side]-m.score[1-side];
   return m.minute>=40&&(r.condition==='behind'&&lead<=-8||r.condition==='ahead'&&lead>=10);
 }
 function propose(m,t,side,off,on,medical,interactive){
   if(interactive&&t.manual){
     m.suggestion={side,out:off.id,sub:on?.id||'',medical};
     return true;
   }
   if(on)Match.sub(m,side,...indices(t,off.id,on.id));
   return false;
 }
 function check(m,interactive){
   if(m.done||m.decision)return;
   if(m.suggestion){
     if(interactive)return;
     respond(m,true);
   }
   for(const [side,t] of [m.home,m.away].entries()){
     if(!t.strategy?.changes&&!t.lineup.some(p=>p?.limit))continue;
     const rules=t.strategy?.changes||[];
     for(const [slot,off] of t.lineup.slice(0,15).entries()){
       if(!off?.limit||off.warned||!ready(off)||off.minutes<off.limit)continue;
       off.warned=true;
       const rule=rules.find(r=>!r.done&&r.out===off.id);
       if(rule)rule.done=true;
       // Le remplaçant doit couvrir le numéro occupé, même si le sortant
       // dépannait déjà à un autre poste que son poste principal.
       const reserved=p=>Number(rules.some(r=>!r.done&&r.sub===p.id));
       const bench=t.lineup.slice(15).filter(ready).sort((a,b)=>
         Match.positionCost(a,slot)-Match.positionCost(b,slot)||reserved(a)-reserved(b)||b.rating-a.rating);
       const on=bench.find(p=>p.id===rule?.sub)||bench[0];
       if(propose(m,t,side,off,on,true,interactive))return;
     }
     for(const r of rules){
       if(r.done)continue;
       const [a,b]=indices(t,r.out,r.sub);
       if(a<0||a>14||b<15||!ready(t.lineup[b])||t.lineup[a]?.red){r.done=true;continue}
       const off=t.lineup[a];
       if(!ready(off)||!trigger(m,t,side,r,off))continue;
       r.done=true;
       if(propose(m,t,side,off,t.lineup[b],false,interactive))return;
     }
   }
 }
 function respond(m,accept){
   const a=m.suggestion;
   if(!a)return false;
   m.suggestion=null;
   if(!accept||!a.sub)return true;
   return Match.sub(m,a.side,...indices(a.side===0?m.home:m.away,a.out,a.sub));
 }
 function prompt(m){
   const a=m.suggestion,t=a.side===0?m.home:m.away;
   const [i,j]=indices(t,a.out,a.sub),out=t.lineup[i],on=t.lineup[j];
   const cost=on&&Match.positionCost(on,i);
   const fit=!on?'':cost?' · Hors poste (−'+cost+')':on.pos!==KIT[i]?' · Poste secondaire maîtrisé':'';
   return `<section class="lv-decision panel"><h2>${m.minute}′ · ${a.medical?'Limite de reprise atteinte':'Changement proposé'}</h2>
    <p>${esc(out.name)} · ${out.minutes} min · Énergie ${Math.round(out.energy)} % ${on?' → '+esc(on.name)+fit:' · Aucun remplaçant disponible'}</p>
    <div class="row wrap">${on?btn('live-accept','Effectuer le changement','check','primary'):''}${btn('live-refuse',on?'Garder le joueur':'Continuer','play')}</div></section>`;
 }
 function medical(){
   const list=Sim.squad(s).filter(p=>p.returnPlan&&!p.injury);
   if(!list.length)return '';
   return `<section class="panel pad"><h2>Reprise progressive</h2><p>Trois semaines de charge réduite et de récupération renforcée. En direct, l’adjoint vous prévient lorsque le temps de jeu fixé est atteint. En simulation, il tente le remplacement.</p>
   ${list.map(p=>`<div class="row between wrap ph border"><b>${esc(p.name)}</b><span>${p.fitness} % · Semaine ${1+Business.day(s)-p.returnPlan.start}/3</span>
    ${field('Limite par match',sel('rp-'+p.id,limits,p.returnPlan.limit,'Durée pour '+p.name))}</div>`).join('')}</section>`;
 }
 function candidates(out){
   const pos=KIT[s.line.indexOf(out)],list=plans(s);
   const fit=p=>p.pos===pos?0:Positions.canPlay(p,pos)?1:2;
   const choices=s.line.slice(15).filter(id=>!list.some(r=>r.sub===id)).map(id=>s.players[id]);
   choices.sort((a,b)=>fit(a)-fit(b)||b.rating-a.rating);
   return Object.fromEntries(choices.map(p=>[p.id,(s.line.indexOf(p.id)+1)+' · '+p.name+' · '+
     (fit(p)===2?'Hors poste':fit(p)===1?'Poste secondaire':POS[pos])]));
 }
 function editor(){
   const f=target(s),list=plans(s);
   const starters=s.line.slice(0,15).filter(id=>!list.some(r=>r.out===id));
   const choices=Object.fromEntries(starters.map(id=>[id,(s.line.indexOf(id)+1)+' · '+s.players[id].name]));
   openModal('Coaching · Remplacements',!f?empty('Aucune rencontre prévue.') : `<div class="stack">
    <div><h2>${esc(vs(f).name)} · ${when(f.week)}</h2><p>En direct, vous validez chaque proposition. En simulation, l’adjoint applique les consignes. Un joueur absent des 23 sera ignoré.</p></div>
    ${list.map((r,i)=>`<div class="block row between wrap"><div><b>${r.minute}′ · ${esc(s.players[r.out]?.name)} → ${esc(s.players[r.sub]?.name)}</b><small>${esc(conditions[r.condition])}${!s.line.slice(0,15).includes(r.out)||!s.line.slice(15).includes(r.sub)?' · À revoir après modification du XV':''}</small></div>${btn('gp-remove','Retirer','x','',i)}</div>`).join('')}
    ${list.length<8?`<div class="gridtwo">${field('Sortie',sel('gp-out',choices,starters[0]))}${field('Entrée',sel('gp-on',candidates(starters[0])))}${field('Minute',sel('gp-minute',Object.fromEntries(Array.from({length:15},(_,i)=>[5*(i+1),5*(i+1)+' min'])),55))}${field('Déclenchement',sel('gp-when',conditions,'clock'))}</div>${btn('gp-add','Programmer','plus','primary')}`:''}
    ${medical()}${btn('close','Terminé','check')}</div>`,true);
 }
 function action(act,d){
   if(act==='gameplan'){editor();return true}
   if(act==='gp-remove'){store(s,plans(s).filter((_,i)=>i!==+d.id));save();editor();return true}
   if(act!=='gp-add')return false;
   const error=program(s,$('#gp-out').value,$('#gp-on').value,+$('#gp-minute').value,$('#gp-when').value);
   if(error)toast(error);else{save();editor()}
   return true;
 }
 function change(el){
   if(el.id==='gp-out'){$('#gp-on').innerHTML=opt(candidates(el.value));return true}
   if(!el.id.startsWith('rp-'))return false;
   const p=s.players[el.id.slice(3)];
   if(p?.returnPlan&&Object.hasOwn(limits,el.value)){p.returnPlan.limit=Number(el.value);save();toast('Temps de jeu mis à jour.')}
   return true;
 }
 return {disciplines,discipline,setDiscipline,disciplineTip,disciplineRecord,program,plans,attach,check,respond,prompt,recovered,rehab,medical,action,change};
})();
