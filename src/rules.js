/* Saisons nationales. Les rencontres croisées sont hors classement. */
const Rules=(()=>{
 const fed=DATA.federal||{},pools=['NAT2A','NAT2B','NAT2C','NAT2D'];
 const normalize=c=>({...c,league:c.league==='NAT2'?pools[c.pool-1]:c.league});
 if(fed.clubs?.length){
   DATA.clubs.push(...fed.clubs.map(normalize));DATA.players.push(...fed.players);
   Object.assign(LEAGUES,{NAT:'Nationale',NAT2A:'Nationale 2 · A',NAT2B:'Nationale 2 · B'});
 }
 NATIONAL.push(...Cups.nations);
 Object.assign(LEAGUES,Cups.labels);
 const matches=s=>[...s.cal.leagues,...s.cal.cups||[]].flatMap(l=>l.fixtures).concat(s.cal.cross||[]);
 const fixtures=(s,id=s.id)=>matches(s).filter(f=>f.home===id||f.away===id).sort((a,b)=>a.week-b.week);
 function create(s,previous=null,seed=s.rng){
   s.cal=Calendar.create(s.year,Object.values(s.teams),seed);
   s.cal.cross=[];Cups.season(s,previous);
 }
 function update(s){
   const cal=s.cal;
   const extra=cal.cross??=[];
   for(const [higher,lower,week] of [['TOP14','PROD2',51],['PROD2','NAT',48]]){
     const l=Sim.league(s,lower),top=Sim.league(s,higher);
     if(!l?.champion||extra.some(f=>f.access===higher))continue;
     const final=l.fixtures.find(f=>f.stage==='Finale');
     const home=final.home===l.champion?final.away:final.home,away=Calendar.table(top).at(-2).id;
     const stage='Access Match · '+LEAGUES[higher];
     extra.push({home,away,access:higher,week:Math.min(52,Math.max(week,s.week)),stage,ko:true,score:null,tries:null});
     Duo.each(s,()=>{
       if([home,away].includes(Office.host(s)))Sim.notify(s,'Compétition',stage,s.teams[home].name+' reçoit '+s.teams[away].name+'. Le vainqueur jouera en '+LEAGUES[higher]+'.','calendar');
     });
   }
   const groups=pools.map(k=>Sim.league(s,k)).filter(Boolean);
   if(!groups.length||groups[0].champion||!groups.every(g=>g.fixtures.every(f=>f.score)))return;
   const tree=extra.filter(f=>f.tree),round=tree.at(-1)?.tree||0;
   if(tree.some(f=>!f.score))return;
   const ids=groups.map(g=>Calendar.table(g).map(r=>r.id));
   const last=tree.filter(f=>f.tree===round),w=last.map(f=>f.winner);
   const add=(a,b,week,label,ko=true)=>extra.push({tree:round+1,home:a,away:b,week,stage:'N2 · '+label,score:null,tries:null,ko,neutral:label==='Finale',venue:label==='Finale'?'Terrain neutre':''});
   if(!round){
     for(let i=0;i<ids.length;i+=2){
       const [a,b]=ids.slice(i);
       for(const [x,y] of [[a[2],b[5]],[b[2],a[5]],[a[3],b[4]],[b[3],a[4]]])add(x,y,33,'Barrage');
     }
   }else if(round===1){
     for(let i=0;i<ids.length;i+=2){
       const [a,b]=ids.slice(i),k=i*2;
       for(const [x,y] of [[a[0],w[k+3]],[b[1],w[k]],[b[0],w[k+2]],[a[1],w[k+1]]])add(x,y,35,ids.length===2?'Quart de finale':'Huitième');
     }
   }else if(w.length===8){for(let i=0;i<4;i++)add(w[i],w[i+4],37,'Quart de finale')}
   else if(w.length===4){
     for(const i of [0,2])add(w[i+1],w[i],39,'Demi-finale aller',false);
   }else if(last[0].stage.endsWith('aller')){
     for(const f of last)add(f.away,f.home,41,'Demi-finale retour',false);
   }else if(w.length===2){
     const finalists=last.map(f=>{
       const a=tree.find(g=>g.home===f.away&&g.away===f.home);
       const scores=Calendar.table({id:'NAT2A',teams:[f.home,f.away],fixtures:[a,f].map(v=>({...v,stage:'Saison régulière'}))});
       f.qualified=scores[0].id;return f.qualified;
     });
     add(...finalists,43,'Finale');
   }else if(round&&w[0])for(const g of groups)g.champion=w[0];
 }
 function outcomes(s){
   const rows=[];
   for(const f of s.cal.cross||[])if(f.access){
     const top=Sim.league(s,f.access),low=Sim.league(s,s.teams[f.home].league);
     rows.push({upper:top.id,lower:low.id,up:low.champion,down:Calendar.table(top).at(-1).id,home:f.home,away:f.away,winner:f.winner,score:f.score,shootout:f.shootout,week:f.week});
   }
   const final=s.cal.cross?.find(f=>f.tree&&f.stage.endsWith('· Finale'));
   if(final){
     const nat=Sim.league(s,'NAT'),last=Calendar.table(nat);
     rows.push({upper:'NAT',lower:'NAT2',promoted:[final.home,final.away],relegated:last.length===14?[]:last.slice(-2).map(t=>t.id)});
   }
   return rows;
 }
 function move(s){
   const swapped=[];
   function swap(a,b){
     const x=s.teams[a],y=s.teams[b];
     [x.league,y.league]=[y.league,x.league];swapped.push([a,b]);
     Duo.each(s,()=>{
       if(a===s.id||b===s.id)Sim.notify(s,'Direction',a===s.id?'Montée !':'Relégation','Vous jouerez en '+LEAGUES[s.teams[s.id].league]+' la saison prochaine.','history');
     });
   }
   for(const f of s.cal.cross||[])if(f.access){
     const top=Sim.league(s,f.access),low=Sim.league(s,s.teams[f.home].league);
     swap(low.champion,Calendar.table(top).at(-1).id);
     if(f.winner===f.home)swap(f.home,f.away);
   }
   const final=s.cal.cross?.find(f=>f.tree&&f.stage.endsWith('· Finale'));
   if(final){
     const l=Sim.league(s,'NAT'),last=Calendar.table(l);
     if(l.teams.length===14){
       s.teams[final.home].league=s.teams[final.away].league='NAT';
       const reserve=fed.reserve||{};
       for(const c of reserve.clubs||[])s.teams[c.id]={...c,league:'NAT2A'};
       Sim.addPlayers(s,reserve.players||[]);
     }else{
       swap(final.winner,last.at(-1).id);
       swap(final.home===final.winner?final.away:final.home,last.at(-2).id);
     }
     const clubs=Object.values(s.teams).filter(t=>t.league.startsWith('NAT2'));
     if(clubs.length>24)Object.assign(LEAGUES,{NAT2C:'Nationale 2 · C',NAT2D:'Nationale 2 · D'});
     clubs.sort((a,b)=>a.id.localeCompare(b.id)).forEach((t,i)=>t.league=pools[i%Math.round(clubs.length/12)]);
   }
   return swapped;
 }
 function migrate(s){
   if(s.version===2){
    Pricing.migrate(s);Generations.annual(s);
    if(s.finance&&s.finance.caps?.year!==s.year)Finance.adjust(s,true);
    if(s.teams&&Object.values(s.teams).some(t=>t.league==='NAT2C'))Object.assign(LEAGUES,{NAT2C:'Nationale 2 · C',NAT2D:'Nationale 2 · D'});
    return s;
   }
   s.version=2;s.legacy=true;s.cal.cross=[];s.cal.cups=[];
   for(const p of [...Sim.all(s),...s.academy])Sport.init(s,p);
   s.news=s.news.filter(n=>n.section!=='Match');
   Office.init(s);update(s);Pricing.migrate(s);Generations.annual(s);
   if(s.week===53&&s.cal.cross.some(f=>!f.score))s.week=52;
   return s;
 }
 function expand(s){
   if(!s.legacy)return;
   for(const t of [...DATA.clubs,...NATIONAL])if(!s.teams[t.id])s.teams[t.id]={...t};
   s.teams['select-FJI'].league=s.teams['select-JPN'].league='OTHER';
   Sim.addPlayers(s,fed.players||[]);s.legacy=false;
 }
 return {matches,fixtures,create,update,outcomes,move,migrate,expand};
})();
