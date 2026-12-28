const Office=(()=>{
 const fields='id line captain kicker budget cap training intensity tactic callups scouts staffPool jobs reports ledger last'.split(' ');
 function swap(s){
   if(!s.alt)return;
   for(const k of fields)[s[k],s.alt[k]]=[s.alt[k],s[k]];
   Sim.ensure(s);
 }
 const host=s=>Sim.team(s).national&&s.alt?s.alt.id:s.id;
 const goal=(s,t)=>Math.min(Sim.league(s,t.league).teams.length-1,2+Sim.league(s,t.league).teams.filter(k=>s.teams[k].power>t.power).length);
 function init(s){
   const t=Sim.team(s);
   s.facility={academy:1,medical:1,training:1,network:1,recovery:1};
   s.coach??={rep:Math.max(1,Business.rep(t)-1),age:36,nat:t.nat,games:0,wins:0,titles:[],offers:[],jobs:[{id:s.id,year:s.year}]};
   s.coach.target=goal(s,t);s.press??=[];s.museum??={};s.awards??=[];s.alumni??=[];s.deals=[];s.strict??=false;
   s.budget=Math.max(500,s.budget);s.cap=Math.max(s.cap,Sim.wages(s)+250);
   if(!t.national)Finance.init(s);
   Economy.init(s);
   Youth.init(s);
 }
 function news(s,type,title,text){
   s.press.unshift({type,title,text,week:Math.min(52,s.week),year:s.year});s.press.length=Math.min(60,s.press.length);
 }
 const rival=['stade-toulousain union-bordeaux-begles','castres stade-toulousain','bayonne biarritz','racing-92 stade-francais','brive clermont','montpellier toulon','beziers narbonne','dax mont-de-marsan','select-ENG select-FRA','select-NZL select-RSA'];
 const derby=(s,f)=>rival.some(pair=>pair===f.home+' '+f.away||pair===f.away+' '+f.home);
 function book(s,id){return s.museum[id]??={records:{},titles:[],legends:[],honors:[],graduates:[]}}
 function transfer(s,p,from,to,amount){
   Economy.move(s,p,from,to,amount);Pricing.move(s,from,to,amount);
   s.moves.unshift({id:p.id,name:p.name,from,to,amount,year:s.year});
   for(const id of [from,to]){
     if(!id||amount<=0)continue;
     const b=book(s,id);
     if(amount<=(b.fee||0))continue;
     b.fee=amount;b.transfer=p.name+' · '+(id===from?'départ vers '+s.teams[to].short:'arrivée de '+(s.teams[from]?.short||'joueur libre'))+' · '+amount.toLocaleString('fr-FR')+' k€ · '+s.year;
   }
 }
 function stat(s,id,p,v){
   if(s.teams[id].national){
     p.caps=(p.caps||0)+1;
     if(p.school&&s.museum[p.school]&&!s.museum[p.school].graduates.includes(p.name))s.museum[p.school].graduates.push(p.name);
   }
   if(id!==s.id&&id!==s.alt?.id)return;
   const b=book(s,id),r=b.records[p.id]??=[p.name,0,0,0];
   r[1]++;r[2]+=v.tries;r[3]+=v.points;
 }
 function result(s,f,m){
   const names=f.score.join(' – '),home=s.teams[f.home],away=s.teams[f.away];
   if(m.derby||f.access||f.stage==='Finale'||f.tree&&f.stage.endsWith('Finale'))news(s,m.derby?'Derby':f.access?'Accession':'Finale',home.short+' '+names+' '+away.short,(f.cup?Cups.title(f.cup):f.stage)+' · '+(f.winner?s.teams[f.winner].name+' s’impose.':'Match nul.'));
   const id=[f.home,f.away].find(i=>i===s.id||i===s.alt?.id);
   if(!id)return;
   const t=s.teams[id],b=book(s,id),c=s.coach;
   c.games++;if(f.winner===id)c.wins++;
   const gap=(f.score[0]-f.score[1])*(id===f.home?1:-1),record={label:home.short+' '+names+' '+away.short,gap,year:s.year};
   if(gap>0&&gap>(b.win?.gap||0))b.win=record;
   if(gap<0&&gap<(b.loss?.gap||0))b.loss=record;
   if(!t.national){
     const switched=id!==s.id;if(switched)swap(s);
     Finance.result(s,f,m);
     if(m.derby)for(const p of Sim.squad(s))p.morale=clamp((p.morale??70)+Math.sign(gap)*9,0,100);
     if(switched)swap(s);
   }
 }
 function offer(s,t){
   if(!t||s.coach.offers.some(o=>o.id===t.id)||[s.id,s.alt?.id].includes(t.id))return;
   const budget=t.national?1300:Math.max(600,1500+(t.power-68)*220);
   s.coach.offers.push({id:t.id,budget,target:goal(s,t),year:s.year});
   Sim.notify(s,'Carrière',t.short+' vous contacte',t.national?'Proposition de double mandat. Vous gardez votre club.':'Consultez les objectifs et négociez votre budget.','career');
 }
 function week(s){
   const t=Sim.team(s),r=Sim.recap(s),c=s.coach;
   if([11,23,34,44].includes(s.week)){
     const list=Sim.squad(s),tired=list.filter(p=>s.line.includes(p.id)&&p.fitness<78).sort((a,b)=>a.fitness-b.fitness)[0];
     const talent=list.filter(p=>p.age<=23&&p.season.minutes<300&&!p.injury).sort((a,b)=>b.pot-a.pot)[0];
     const p=tired||talent;
     if(p)Sim.notify(s,'Adjoint',tired?'Une rotation à prévoir':'À essayer dans le XV',p.name+(tired?' est à '+p.fitness+' % de condition. Je recommande de le laisser souffler.':' a joué '+p.season.minutes+' minutes et possède un potentiel de '+p.pot+'. Profitons du prochain match pour le tester.'),'lineup');
     else Sim.notify(s,'Adjoint','Préparer la conquête','Votre groupe est disponible. Essayez un banc renforcé en avants face aux équipes qui privilégient les mauls.','lineup');
   }
   if(!t.national&&[24,38,51].includes(s.week)&&r.played>=5){
     const success=r.rank<=c.target||r.w/r.played>=.55;
     if(success&&!s.legacy){
       const pool=NATIONAL.filter(n=>n.power<=70+c.rep*5.8&&n.id!==s.alt?.id);
       offer(s,Sim.pick(s,pool.length?pool:NATIONAL.slice(-5)));
     }
     if(s.week===38||success)offer(s,Sim.pick(s,Object.values(s.teams).filter(q=>!q.national&&q.id!==s.id&&Business.rep(q)<=c.rep+(success?1.5:.25))));
     if(!success&&r.rank>=c.target+3)Sim.notify(s,'Direction','Point avec le président','Nous visons le top '+c.target+'. Les résultats doivent progresser avant juin.','career');
   }
   if(s.week%6===0){
     const l=Sim.pick(s,s.cal.leagues.filter(l=>!l.international)),leader=Calendar.table(l)[0];
     if(leader.played)news(s,LEAGUES[l.id],s.teams[leader.id].short+' mène la danse',leader.w+' victoires en '+leader.played+' journées et '+leader.tries+' essais marqués.');
   }
 }
 function close(s,h){
   const c=s.coach,team=Sim.team(s),all=Sim.all(s);
   for(const l of [...s.cal.leagues,...s.cal.cups||[]])if(l.champion&&s.teams[l.champion]){
     if(l.id.startsWith('NAT2')&&s.teams[l.champion].league!==l.id)continue;
     const title={year:s.year,name:l.name||LEAGUES[l.id]||l.id,id:l.champion};
     book(s,l.champion).titles.unshift(title);
     if([s.id,s.alt?.id].includes(l.champion))c.titles.unshift(title);
   }
   const won=h.champion===s.id,ok=h.rank<=c.target;
   c.rep=clamp(c.rep+(won?.85:ok?.36:-.18),1,5);
   c.fired=!!(s.dismiss&&!team.national&&!won&&h.rank>=Math.min(c.target+4,Sim.league(s).teams.length)&&h.w<h.played*.4);
   Relations.close(s,h);
   c.age++;
   if(s.alt){swap(s);s.history.unshift(Sim.recap(s));swap(s)}
   const ranked=all.filter(p=>p.season.games>=3).sort((a,b)=>score(b)-score(a));
   function score(p){return p.rating*.45+p.form*5+Math.min(p.season.games,25)*.35+p.season.tries*.45+p.season.points*.014}
   const fifteen=list=>{
     const remaining=list.slice();
     return KIT.slice(0,15).map(pos=>{
       const i=remaining.findIndex(p=>p.pos===pos);
       return i<0?'—':remaining.splice(i,1)[0].name;
     });
   };
   const awards={year:s.year,best:ranked[0]?.name,youth:ranked.find(p=>p.age<=21)?.name,xv:fifteen(ranked),leagues:{}};
   for(const l of s.cal.leagues.filter(l=>!l.international)){
     const list=ranked.filter(p=>l.teams.includes(p.club)),leader=Calendar.table(l)[0];
     const top=i=>s.players[Object.entries(l.scoring||{}).sort((a,b)=>b[1][i]-a[1][i])[0]?.[0]]?.name;
     awards.leagues[l.id]={best:list[0]?.name,tries:top(1),points:top(0),xv:fifteen(list),coach:leader.id===s.id?s.manager:s.teams[leader.id].boss||'Staff de '+s.teams[leader.id].short};
     for(const [i,row] of Calendar.table(l).entries()){
       const v=s.teams[row.id];v.rep=clamp(Business.rep(v)+(row.id===l.champion?.55:i<3?.2:i>=l.teams.length-2?-.25:0),1,5);
     }
   }
   s.awards.unshift(awards);s.awards.length=Math.min(s.awards.length,10);
   news(s,'Récompenses',awards.best+' élu joueur de l’année','Révélation de la saison · '+awards.youth);
   const retired=all.filter(p=>p.age+1>=p.retire).sort((a,b)=>b.career-a.career);
   s.alumni=retired.filter(p=>p.club===s.id||p.career>=5).sort((a,b)=>Number(b.club===s.id)-Number(a.club===s.id)).slice(0,16).map(p=>({id:p.id,name:p.name,nat:p.nat,pos:p.pos,quality:clamp(Math.round(p.career/75+p.rating/24-1),2,5)}));
   for(const p of retired)if(p.club&&s.museum[p.club]?.records[p.id])book(s,p.club).legends.unshift(p.name);
   if(retired.length)news(s,'Carrières',retired[0].name+' raccroche les crampons',retired[0].career+' rencontres depuis le début de la simulation.');
   const available=retired.filter(p=>!s.alumni.some(a=>a.id===p.id));
   for(const t of Object.values(s.teams).filter(q=>!q.national&&q.id!==s.id).slice(0,5))t.boss=available.shift()?.name||t.boss;
 }
 function open(s){
   const c=s.coach,t=Sim.team(s);
   c.target=goal(s,t);c.offers=c.offers.filter(o=>o.year===s.year-1);
   if(!t.national){
     Finance.year(s);Youth.seasonStart(s);
     for(const q of s.prospects)if(q.p.generated<s.year)q.p.age++;
   }
   if(s.alt){
     swap(s);s.callups=Sim.optimal(Sim.pool(s),36);Sim.plan(s,true);s.budget+=550;swap(s);
   }
   if(c.fired){
     c.offers=c.offers.filter(o=>!s.teams[o.id].national);
     for(const q of Object.values(s.teams).filter(v=>!v.national&&v.id!==s.id&&Business.rep(v)<c.rep+1).slice(0,4))offer(s,q);
     Sim.notify(s,'Direction','Fin de contrat','Le club met fin à votre mandat. Choisissez votre prochain poste.','career');
   }
 }
 function take(s,id){
   if(Sim.team(s).national&&s.alt)swap(s);
   const t=s.teams[id],o=s.coach.offers.find(x=>x.id===id);if(!t||!o)return;
   if(t.national){
     s.alt={id,line:[],callups:Sim.optimal(Sim.pool(s,t),36),tactic:'balanced',intensity:'normal',training:'balanced',budget:o.budget,cap:0,ledger:[],jobs:[],reports:{},staffPool:Sim.vacancies(s),scouts:[Sim.staff(s,'scout',3),Sim.staff(s,'scout',2)]};
     swap(s);Sim.plan(s,true);swap(s);
   }else{
     for(const p of Sim.squad(s)){delete p.discussion;delete p.promise;p.worry=p.exit=false}
     const b=Relations.board(s);delete b.active;
     for(const p of s.academy)s.players[p.id]=p;
     for(const p of Sim.squad(s))if(p.loan){p.club=p.loan.from;p.wage=p.loan.wage;delete p.loan}
     Object.assign(s,{id,budget:o.budget,ledger:[],cap:0,line:[],academy:[],youth:null,ylog:[],prospects:[],jobs:[],callups:[],reports:{},last:null,director:Sim.staff(s,'director',3),scouts:[Sim.staff(s,'scout',3),Sim.staff(s,'scout',2)],staffPool:Sim.vacancies(s)});
     Sim.protect(s);Sim.plan(s,true);Sim.makeAcademy(s);s.cap=Sim.wages(s)+Math.round(s.budget*.4);
     init(s);s.budget=o.budget;s.coach.fired=false;
   }
   s.coach.jobs.unshift({id,year:s.year});s.coach.offers=s.coach.offers.filter(k=>k.id!==id);
   Sim.notify(s,'Carrière','Contrat signé · '+t.name,t.national?'Basculez entre les deux bancs depuis le tableau de bord.':'Bienvenue dans votre nouveau club.','career');
 }
 return {init,open,close,news,week,transfer,stat,result,swap,host,take,book,derby};
})();
