/* Le monde est un objet sérialisable. Les quatre tirages (rencontres, calendrier,
   progression et recrutement) sont reproductibles depuis une sauvegarde. */
const POS={PR:'Pilier',HK:'Talonneur',LK:'Deuxième ligne',BR:'Troisième ligne',SH:'Demi de mêlée',FH:"Demi d’ouverture",CE:'Centre',WG:'Ailier',FB:'Arrière'};
const KIT='PR HK PR LK LK BR BR BR SH FH WG CE CE WG FB HK PR PR LK BR SH FH CE'.split(' ');
const COUNTRY={FRA:'France',ENG:'Angleterre',SCO:'Écosse',WAL:'Pays de Galles',IRL:'Irlande',ITA:'Italie',RSA:'Afrique du Sud',NZL:'Nouvelle-Zélande',AUS:'Australie',ARG:'Argentine',FJI:'Fidji',JPN:'Japon',SAM:'Samoa',TON:'Tonga',GEO:'Géorgie',ESP:'Espagne',POR:'Portugal',URU:'Uruguay',CHI:'Chili',CAN:'Canada',USA:'États-Unis',ROU:'Roumanie',NAM:'Namibie',ZIM:'Zimbabwe',GER:'Allemagne',BEL:'Belgique',HKG:'Hong Kong',KEN:'Kenya',NED:'Pays-Bas',BRA:'Brésil',PNG:'Papouasie-Nouvelle-Guinée',RUS:'Russie',KOR:'Corée du Sud',ALG:'Algérie',COD:'RD Congo',MAR:'Maroc',COK:'Îles Cook',SEN:'Sénégal',POL:'Pologne',MDA:'Moldavie',FIN:'Finlande',COL:'Colombie',SUI:'Suisse',CIV:'Côte d’Ivoire',SWE:'Suède',AUT:'Autriche',ASA:'Samoa américaines'};
const LEAGUES={TOP14:'Top 14',PROD2:'Pro D2',PREM:'Premiership',URC:'United Rugby Championship',SR:'Super Rugby Pacific',JPN:'Japan Rugby League One',SIX:'Tournoi européen',SOUTH:'Coupe intercontinentale'};
const PLANS={balanced:'Équilibré',power:'Jeu au près',wide:'Grand large',kick:'Occupation',offload:'Après contact'};
const TRAIN={balanced:'Polyvalence',physical:'Préparation physique',skills:'Technique',rest:'Récupération',youth:'Développement U23'};
const INTENSITY={low:'Modérée',normal:'Normale',high:'Élevée'};
const NATIONAL=[
 ['FRA','Stade de France','#2457cd','#f54456',91],['ENG','Twickenham','#ffffff','#ba1937',87],['IRL','Aviva Stadium','#128762','#ffffff',90],
 ['WAL','Principality Stadium','#c51c37','#ffffff',79],['SCO','Murrayfield','#202454','#ffffff',86],['ITA','Stadio Olimpico','#1483db','#ffffff',82],
 ['RSA','Ellis Park','#00614a','#ffa922',93],['NZL','Eden Park','#131821','#ffffff',92],['AUS','Stadium Australia','#ffbc28','#115447',85],
 ['ARG','Estadio Vélez Sarsfield','#89d4ff','#ffffff',87],['FJI','HFC Bank Stadium','#ffffff','#171e26',83],['JPN','Stade national de Tokyo','#cc2340','#ffffff',79]
].map(([nat,stadium,color,second,power],i)=>({id:'select-'+nat,nat,abbr:nat,stadium,color,second,power,name:COUNTRY[nat],short:COUNTRY[nat],league:i<6?'SIX':'SOUTH',national:true}));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const Sim=(()=>{
 const stars={
  'Antoine Dupont':97,'Thomas Ramos':92,'Romain Ntamack':89,'Louis Bielle-Biarrey':94,'Damian Penaud':91,'Matthieu Jalibert':92,'Maxime Lucu':87,'Peato Mauvaka':89,'Julien Marchand':90,'Cyril Baille':88,'François Cros':89,'Thibaud Flament':89,'Emmanuel Meafou':88,'Jack Willis':90,'Blair Kinghorn':89,'Ange Capuozzo':89,'Tommaso Menoncello':89,'Grégory Alldritt':89,'Eben Etzebeth':92,'Cheslin Kolbe':93,'Pieter-Steph du Toit':95,'Handré Pollard':88,'Ardie Savea':96,'Will Jordan':94,'Beauden Barrett':90,'Jordie Barrett':90,'Finn Russell':93,'Marcus Smith':88,'Maro Itoje':91,'Caelan Doris':93,'Tadhg Furlong':89,'Dan Sheehan':92,'Jamison Gibson-Park':90,'Sione Tuipulotu':89,'Jasper Wiese':89,'Maxime Lamothe':86,'Freddie Steward':85,'Manie Libbok':86,'Ellis Genge':88,'Jac Morgan':88,'Damian McKenzie':90,'Santiago Carreras':89,'Paul Boudehent':88,'Oscar Jegou':85,'Antoine Hastoy':83,'Jalibert Matthieu':92,'Damian de Allende':91,'Romain Buros':83,'Fin Smith':86,'Henry Pollock':85,'Nolann Le Garrec':86,'Paul Costes':83,'Hugo Keenan':90
 };
 const rand=s=>((s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0)/4294967296);
 const int=(s,lo,hi)=>lo+Math.floor(rand(s)*(hi-lo+1));
 const pick=(s,a)=>a[int(s,0,a.length-1)];
 const all=s=>Object.values(s.players);
 const team=s=>s.teams[s.id];
 const league=(s,id=team(s).league)=>s.cal.leagues.find(l=>l.id===id);
 const fixtures=s=>league(s).fixtures.filter(f=>f.home===s.id||f.away===s.id).sort((a,b)=>a.week-b.week);
 const next=s=>fixtures(s).find(f=>!f.score);
 const eligible=(p,t)=>t.national?p.nat===t.nat&&p.eligible:p.club===t.id;
 const pool=(s,t=team(s))=>all(s).filter(p=>eligible(p,t));
 const squad=s=>team(s).national?s.callups.map(id=>s.players[id]).filter(Boolean):pool(s);
 const active=p=>!p.injury;
 const value=p=>Math.max(20,Math.round((45+Math.pow(Math.max(0,p.rating-51),2)*.85)*(p.age<23?1.32:p.age>34?.43:p.age>30?.8:1)*(1+Math.min(15,p.pot-p.rating)*.033)/5)*5);
 const pay=p=>Math.max(20,Math.round((30+Math.pow(Math.max(0,p.rating-52),2)*.37)*(p.age<22?.74:1)/5)*5);
 const cost=p=>p.club?Math.round(value(p)*(1+Math.min(3,p.contract-1)*.07)):0;
 const wages=s=>squad(s).reduce((a,p)=>a+p.wage,0);
 const priority=p=>p.rating-(100-p.fitness)*.23+(p.form-6.5)*1.5;
 const front=['PR','HK','LK','BR'];
 function optimal(list,limit=23){
   const pool=list.filter(active).sort((a,b)=>priority(b)-priority(a)), slots=KIT.slice();
   const chosen=slots.map(pos=>{
    const i=pool.findIndex(p=>p.pos===pos);
    return i===-1?null:pool.splice(i,1)[0].id;
   });
   for(let j=0;j<chosen.length;j++) if(!chosen[j]){
    const i=pool.findIndex(p=>front.includes(p.pos)===front.includes(slots[j]));
    chosen[j]=pool.splice(Math.max(0,i),1)[0]?.id||null;
   }
   return chosen.concat(pool.slice(0,limit-23).map(p=>p.id)).filter(Boolean);
 }
 function plan(s,auto=false){
   const list=squad(s).filter(active), selected=new Set(list.map(p=>p.id));
   if(auto||s.line.length!==23)s.line=optimal(list);
   else {
    const ids=new Set(s.line);
    const rest=list.filter(p=>!ids.has(p.id)).sort((a,b)=>priority(b)-priority(a));
    s.line=s.line.map((id,i)=>{
      if(selected.has(id))return id;
      const best=rest.findIndex(p=>p.pos===KIT[i]);
      return rest.splice(Math.max(0,best),1)[0]?.id;
    }).filter(Boolean);
   }
   const xv=s.line.slice(0,15);
   if(!xv.includes(s.captain)||auto)s.captain=xv.slice().sort((a,b)=>s.players[b].rating-s.players[a].rating)[0];
   if(!xv.includes(s.kicker)||auto)s.kicker=xv.find(id=>s.players[id].pos==='FH')||xv[9];
 }
 function notify(s,section,title,text,link='inbox'){
  s.news.unshift({id:++s.mail,year:s.year,week:Math.min(52,s.week),section,title,text,link,read:false});
  s.news.length=Math.min(48,s.news.length);
 }
 const blank=()=>({games:0,minutes:0,tries:0,points:0});
 function player(s,name,club,pos,age,nat,rating,pot,opts={}){
   const id='p'+(++s.uid);
   const p={id,name,club,pos,age,nat,rating,pot,initial:rating,initialPot:pot,retire:Math.max(age+1,int(s,38,42)),fitness:int(s,91,100),
     growth:0,injury:0,form:6.5,contract:club?int(s,1,4):0,career:0,season:blank(),training:'auto',...opts};
   p.wage=pay(p);
   return p;
 }
 function unique(s,nat){
    let name;
    for(let i=0;i<100;i++){
     name=localName(nat,()=>rand(s));
     if(!s.names.has(name)){s.names.add(name);return name;}
    }
    name+=' '+localName(nat,()=>rand(s)).split(' ')[1];s.names.add(name);return name;
 }
 function junior(s,club,pos,nat,level=3,cover=false){
    const age=cover?int(s,18,22):int(s,17,20);
    const rating=int(s,49,60)+level+Math.max(0,age-18)*2;
    const pot=clamp(rating+int(s,7,21)+level+(rand(s)<.06?7:0),rating,97);
    return player(s,unique(s,nat),club,pos,age,nat,rating,pot,{generated:s.year,eligible:true,contract:club?3:0});
 }
 function staff(s,role,quality){
   const nat=pick(s,['FRA','ARG','SCO','ITA','ENG','RSA','NZL','AUS','IRL','JPN']);
   return {id:'st'+(++s.uid),role,quality,nat,name:localName(nat,()=>rand(s)),cost:quality*quality*16};
 }
 const vacancies=s=>['scout','director'].flatMap(role=>[2,3,4,5].map(q=>staff(s,role,q)));
 function protect(s){
    // Renforts locaux en cas de pénurie. Jamais de reprise d'un joueur retraité.
    const lists=index(s);
    for(const t of Object.values(s.teams)){
     const arr=lists[t.id]||[];
     const req=t.national?{PR:6,HK:3,LK:5,BR:6,SH:3,FH:3,WG:4,CE:4,FB:2}:{PR:4,HK:2,LK:3,BR:4,SH:2,FH:2,WG:2,CE:3,FB:1};
     const n={};for(const p of arr)if(active(p))n[p.pos]=(n[p.pos]||0)+1;
     for(const pos in req){
       for(let j=n[pos]||0;j<req[pos];j++){
         const p=junior(s,t.national?'':t.id,pos,t.nat,2,true);
         s.players[p.id]=p;arr.push(p);
       }
     }
     if(!t.national&&arr.length<32){
       while(arr.length<32){
        const p=junior(s,t.id,pick(s,KIT),t.nat,3,true);s.players[p.id]=p;arr.push(p);
       }
     }
    }
 }
 function index(s){
    const a=Object.fromEntries(Object.keys(s.teams).map(k=>[k,[]]));
    for(const p of all(s)){
      if(p.club)a[p.club].push(p);
      if(p.eligible)a['select-'+p.nat]?.push(p);
    }
    return a;
 }
 function makeAcademy(s,n=6,nat=team(s).nat){
   if(team(s).national)return;
   for(let i=0;i<n;++i){
    const p=junior(s,'',pick(s,KIT),nat,s.director.quality);
    if(i===0&&n>=5)p.pot=Math.max(p.pot,84+s.director.quality);
    p.entered=(s.year-2026)*52+s.week;
    s.academy.push(p);
   }
 }
 function create(id='stade-toulousain',manager='Alex Martin',seed=74183){
   const teams=Object.fromEntries([...DATA.clubs,...NATIONAL].map(t=>[t.id,{...t}]));
   const s={version:1,id,manager,rng:seed,year:2026,week:1,teams,players:{},uid:0,mail:0,line:[],callups:[],history:[],tactic:'balanced',intensity:'normal',training:'balanced',
     academy:[],jobs:[],news:[],watch:[],reports:{},staffPool:[],moves:[],ledger:[],focus:'',last:null,live:null};
   const t=team(s);
   for(const [name,club,pos,age,nat,mins,international,estimate] of DATA.players){
     const owner=teams[club], country=nat||owner?.nat||'FRA';
     const base=owner?.power||77;
     const rating=stars[name]||clamp(Math.round(base-10+int(s,-6,5)+Math.min(7,mins/100)+(international?5:0)-Math.max(0,24-age)*1.7),49,international?91:86);
     const pot=Math.min(98,rating+(age<21?int(s,9,24):age<24?int(s,6,16):age<27?int(s,1,9):age<31?int(s,0,3):0));
     const p=player(s,name,club,pos,age,country,rating,pot,{eligible:!!(nat||international),estimatedAge:!!estimate,estimatedNat:!nat});
     s.players[p.id]=p;
   }
   rebuild(s);
   s.director=staff(s,'director',3);
   s.scouts=[staff(s,'scout',3),staff(s,'scout',2)];
   s.staffPool=vacancies(s);
   protect(s);
   if(t.national)s.callups=optimal(pool(s),36);
   plan(s,true);
   s.cal=Calendar.create(s.year,Object.values(teams),s.rng);
   s.budget=t.national?1300:Math.round((1000+(t.power-65)*190)/50)*50;
   s.cap=t.national?0:wages(s)+Math.round(s.budget*.42);
   makeAcademy(s);
   notify(s,'Direction','Bienvenue, '+manager,'Vous prenez les commandes de '+t.name+'. Préparez votre première feuille de match et désignez votre capitaine. Vous pourrez enchaîner les saisons sans limite fixe.','lineup');
   notify(s,'Encadrement',t.national?'Votre liste des 36':'Promotion du centre 2026',t.national?'Le staff a préparé un groupe initial. Vous pouvez rappeler ou écarter des internationaux tout au long de la saison.':'Six jeunes ont rejoint le centre. La fourchette de potentiel s’affine grâce à votre responsable de formation.',t.national?'market':'academy');
   notify(s,'Analyse','Rapport sur le prochain adversaire','Le staff vous propose un XV de départ. Le jeu au près sollicite les avants, le grand large exploite les espaces et l’occupation privilégie le pied.','tactics');
   return s;
 }
 function rebuild(s){
   Object.defineProperty(s,'names',{value:new Set([...all(s),...s.academy].map(p=>p.name)),enumerable:false,configurable:true});
   return s;
 }
 function cash(s,amount,label){
   s.budget+=amount;
   s.ledger.unshift({amount,label,week:s.week,year:s.year});
   s.ledger.length=Math.min(60,s.ledger.length);
 }
 function transfer(s,p,amount,salary,years){
   if(team(s).national||!p||s.players[p.id]!==p)return 'Opération indisponible.';
   const renew=p.club===s.id,fee=renew?0:cost(p);
   if(!Number.isInteger(years)||years<1||years>5||!Number.isInteger(amount)||!Number.isInteger(salary)||amount<0||salary<1||years>p.retire-p.age)return 'Durée ou montant incorrect. Vérifiez la date de retraite.';
   if(amount>s.budget)return 'Budget de recrutement insuffisant.';
   if(wages(s)+salary-(renew?p.wage:0)>s.cap)return 'Plafond salarial dépassé.';
   if(salary<Math.ceil(pay(p)*(renew?.95:1.04)))return 'L’agent réclame au moins '+Math.ceil(pay(p)*(renew?.95:1.04))+' k€ par an.';
   const minimum=Math.ceil(fee*(p.contract<2?.92:1));
   if(amount<minimum)return 'Contre-proposition du club : '+minimum+' k€.';
   if(!renew){
    cash(s,-amount,'Arrivée de '+p.name);
    s.moves.unshift({id:p.id,name:p.name,from:p.club,to:s.id,amount,year:s.year});
   }
   p.club=s.id;p.wage=salary;p.contract=years;
   notify(s,'Contrat',p.name+(renew?' prolonge':' nous rejoint'),years+' saison(s) sous contrat. Salaire annuel de '+salary+' k€.','squad');
   return '';
 }
 function sell(s,p){
   if(p.club!==s.id||squad(s).length<=30)return 'Gardez au moins 30 joueurs.';
   if(!p.injury&&squad(s).filter(active).length<=23)return 'Gardez 23 joueurs en état de jouer.';
   const best=pick(s,DATA.clubs.filter(t=>t.id!==s.id&&t.power>Math.min(83,p.rating-12)));
   const fee=Math.round(cost(p)*.77);
   cash(s,fee,'Départ de '+p.name);
   s.moves.unshift({id:p.id,name:p.name,from:p.club,to:best.id,amount:fee,year:s.year});
   p.club=best.id;p.contract=2;p.training='auto';
   plan(s);return '';
 }
 function scout(s,id,filter){
   const a=s.scouts.find(a=>a.id===id);
   if(!a||s.jobs.some(j=>j.staff===id))return 'Ce recruteur est déjà en mission.';
   const fee=filter.player?15:filter.youth?80:40;
   if(s.budget<fee)return 'Budget insuffisant.';
   cash(s,-fee,'Mission de '+a.name);
   s.jobs.push({...filter,staff:id,remaining:filter.player?1:filter.youth?5:3});
   return '';
 }
 function reports(s){
   for(const j of s.jobs){
     if(--j.remaining>0)continue;
     const a=s.scouts.find(v=>v.id===j.staff);
     if(!a)continue;
     if(j.youth){
       const count=1+Math.floor(a.quality/2);
       makeAcademy(s,count,j.nat||team(s).nat);
       notify(s,'Formation','Détection terminée',a.name+' a identifié '+count+' espoirs. Consultez leur progression au centre.','academy');
       continue;
     }
     let candidates=all(s).filter(p=>(!team(s).national?p.club!==s.id:eligible(p,team(s))&&!s.callups.includes(p.id))&&(!j.player||p.id===j.player)&&(!j.pos||p.pos===j.pos)&&(!j.nat||p.nat===j.nat)&&(!j.max||p.age<=j.max));
     const ranked=candidates.map(p=>[p,p.pot*.65+p.rating*.35+rand(s)*(6-a.quality)*3]).sort((a,b)=>b[1]-a[1]);
     const found=ranked.slice(0,3+a.quality).map(([p])=>p);
     for(const p of found)s.reports[p.id]=Math.min(100,(s.reports[p.id]||0)+25+a.quality*12+(j.player?26:0));
     notify(s,'Recrutement','Rapport de '+a.name,found.length?'Joueurs repérés : '+found.map(p=>p.name).join(', ')+'.':'Aucun profil disponible. Essayez un autre poste ou une autre région.','reports');
   }
   s.jobs=s.jobs.filter(j=>j.remaining>0);
 }
 function promote(s,p){
   if(!s.academy.includes(p))return 'Joueur introuvable.';
   if(wages(s)+p.wage>s.cap)return 'Plafond salarial atteint.';
   s.academy=s.academy.filter(a=>a!==p);
   p.club=s.id;p.contract=3;s.players[p.id]=p;
   notify(s,'Formation',p.name+' passe professionnel','Le joueur a signé pour trois saisons. Pensez à lui accorder du temps de jeu.','squad');
   return '';
 }
 function range(s,p){
   if(p.club===s.id||s.callups.includes(p.id))return [p.pot,p.pot];
    let detail=s.reports[p.id]||0;
    if(s.academy.includes(p))detail=Math.min(100,s.director.quality*10+((s.year-2026)*52+s.week-p.entered)*2);
    const error=Math.ceil((100-detail)*(p.age<25?.13:.07));
    const mix=(parseInt(p.id.slice(1))*31%17)/17;
    return [Math.max(p.rating,p.pot-Math.round(2*error*mix)),Math.min(99,p.pot+Math.round(2*error*(1-mix)))];
 }
 function hire(s,id,slot=0){
   const v=s.staffPool.find(e=>e.id===id);
   if(!v||s.budget<v.cost)return 'Budget insuffisant.';
   if(v.role==='director')s.director=v;
   else{
     if(s.jobs.some(j=>j.staff===s.scouts[slot]?.id))return 'Terminez la mission de ce recruteur avant de le remplacer.';
     s.scouts[slot]=v;
   }
   cash(s,-v.cost,'Engagement de '+v.name);
   s.staffPool=s.staffPool.filter(z=>z!==v);return '';
 }
 function clubSide(s,id,by,manual){
    const t=s.teams[id], us=id===s.id;
    const ids=us?s.line:optimal(by[id]);
    const lineup=ids.map(k=>s.players[k]).map(({id,name,rating,fitness,pos,age,form})=>({id,name,fitness,pos,age,rating:clamp(rating+Math.round(form-6.5),40,99)}));
    return {id,name:t.name,lineup,manual:manual&&us,tactic:us?s.tactic:pick(s,Object.keys(PLANS)),intensity:us?s.intensity:'normal',captain:us?s.captain:ids[7],kicker:us?s.kicker:ids[9]};
 }
 function ensure(s){
    const t=team(s);
    if(t.national){
      const ids=s.callups.filter(k=>s.players[k]&&!s.players[k].injury);
      if(ids.length<23){
        const reserves=optimal(pool(s),45).filter(k=>!s.callups.includes(k));
        s.callups.push(...reserves.slice(0,26-ids.length));
      }
    }
    plan(s);
 }
 function setup(s,f,by,manual=false){
   return Match.start(clubSide(s,f.home,by,manual),clubSide(s,f.away,by,manual),int(s,1,1e9),f.stage!=='Saison régulière');
 }
 function start(s){
   const f=next(s);
   if(s.live||!f||f.week!==s.week)return false;
   ensure(s);
   s.live=setup(s,f,index(s),true);return true;
 }
 function settle(s,f,m,used){
   const competition=league(s,s.teams[f.home].league);
   const scoring=competition.scoring??={};
   f.score=m.score;f.tries=m.tries;
   f.winner=m.winner<0?null:[f.home,f.away][m.winner];
   if(m.shootout)f.shootout=m.shootout;
   const ours=[f.home,f.away].includes(s.id);
   for(const [side,v] of [m.home,m.away].entries()){
     for(const who of v.lineup){
       if(!who.minutes)continue;
       const p=s.players[who.id];
       if(!p)continue;
       const grade=clamp(6.1+who.tries*.8+who.points*.038+(m.winner===side?.7:0)+(who.red?-2:0)+rand(s)*1.3-.58,3,10);
       p.form=Math.round((p.form*.58+grade*.42)*10)/10;
       p.career++;p.season.games++;p.season.minutes+=who.minutes;p.season.tries+=who.tries;p.season.points+=who.points;
       if(who.points){
         const record=scoring[p.id]??=[0,0,v.id];
         record[0]+=who.points;record[1]+=who.tries;record[2]=v.id;
       }
       p.fitness=Math.round(clamp(p.fitness-who.minutes*(v.intensity==='high'?.39:v.intensity==='low'?.24:.31),34,100));
       used.add(p.id);
       if(rand(s)<.018*who.minutes/60*(v.intensity==='high'?1.5:1)){
          p.injury=int(s,2,6);
          if(p.club===s.id||s.callups.includes(p.id))notify(s,'Infirmerie',p.name+' indisponible','Retour estimé dans '+p.injury+' semaines. Le staff remplace automatiquement les blessés sur la feuille de match.','squad');
       }
     }
   }
   if(ours){
     s.last=m;
     const won=f.winner===s.id,draw=!f.winner;
     const str=s.teams[f.home].short+' '+f.score[0]+' – '+f.score[1]+' '+s.teams[f.away].short;
     notify(s,'Match',str,(won?'Victoire. ':draw?'Match nul. ':'Défaite. ')+m.tries[0]+' et '+m.tries[1]+' essais inscrits. Consultez le bilan du match.','calendar');
     if(!team(s).national)cash(s,(won?50:20)+(f.home===s.id?65:0),'Recette de match');
     f.details={stats:m.stats,events:m.events.filter(e=>e.points||['yellow','red','shootout'].includes(e.type)),weather:m.weather};
   }
 }
 function train(s,p,academy=false){
   const own=p.club===s.id||academy||s.callups.includes(p.id);
   const training=own?s.training:'balanced';
   if(p.injury){p.injury--;p.fitness=Math.min(100,p.fitness+6);return;}
   const recover=({physical:13,skills:18,rest:29,youth:19,balanced:20})[training];
   p.fitness=Math.min(100,p.fitness+recover+int(s,-1,2));
   if(p.training==='recovery')p.fitness=Math.min(100,p.fitness+6);
   if(p.rating>=p.pot||p.age>=34)return;
   const rate=p.age<=21?.054:p.age<=24?.042:p.age<=28?.023:.012;
   const method=training==='rest'?.5:training==='youth'?(p.age<=23?1.5:.65):training==='skills'?1.17:training==='physical'?1.1:1;
   let factor=academy?.95+s.director.quality*.21:1;
   if(p.training==='growth')factor*=1.24;
   if(p.training==='recovery')factor*=.60;
   if(p.training==='growth'&&s.week%2===0)p.fitness=Math.max(40,p.fitness-4);
   p.growth+=rate*method*factor*(.82+rand(s)*.36)*(1+Math.min(1,p.season.minutes/850)*.68);
   if(p.growth>=1){p.rating++;p.growth-=1;}
 }
 function tick(s){
   if(s.week>52||s.live&&!s.live.done)return false;
   ensure(s);
   const by=index(s), used=new Set();
   const fixtures=[];
   for(const l of s.cal.leagues)for(const f of l.fixtures)
     if(f.week===s.week&&!f.score)fixtures.push(f);
   // Priorité à la rencontre contrôlée, puis aux fenêtres internationales.
   const order=f=>[f.home,f.away].includes(s.id)?0:s.teams[f.home].national?1:2;
   fixtures.sort((a,b)=>order(a)-order(b));
   for(const f of fixtures){
     for(const id of [f.home,f.away]){
       let available=by[id].filter(p=>active(p)&&!used.has(p.id));
       if(id!==s.id&&available.length<23){
          const t=s.teams[id];
          while(available.length<23){
            const p=junior(s,t.national?'':id,KIT[available.length],t.nat,2,true);
            s.players[p.id]=p;available.push(p);
          }
       }
       by[id]=available;
     }
     const controlled=[f.home,f.away].includes(s.id);
     const m=controlled&&s.live?s.live:Match.finish(setup(s,f,by));
     settle(s,f,m,used);
   }
   s.live=null;
   for(const l of s.cal.leagues)Calendar.update(l);
   for(const p of all(s))train(s,p);
   for(const p of s.academy)train(s,p,true);
   reports(s);
   ++s.week;
   if(s.week===40){
     const due=squad(s).filter(p=>p.age+1>=p.retire);
     if(due.length)notify(s,'Carrière','Départs à la retraite',due.map(p=>p.name).join(', ')+' : fin de carrière en juin. Préparez la relève.','squad');
     const exp=squad(s).filter(p=>p.contract===1&&p.age+1<p.retire);
     if(!team(s).national&&exp.length)notify(s,'Contrats',exp.length+' contrats à renouveler','Les joueurs en fin de contrat quitteront le club en juillet si vous ne les prolongez pas.','squad');
   }
   if(squad(s).filter(active).length<23)protect(s);
   ensure(s);
   if(s.week>52)notify(s,'Direction','La saison est terminée','Consultez votre bilan et préparez la saison suivante.','history');
   return true;
 }
 function recap(s){
   const l=league(s),table=Calendar.table(l),rank=table.findIndex(r=>r.id===s.id);
   const list=squad(s);
   return {year:s.year,league:l.id,rank:rank+1,...table[rank],champion:l.champion,
    winners:Object.fromEntries(s.cal.leagues.map(v=>[v.id,v.champion])),
    scorer:list.slice().sort((a,b)=>b.season.points-a.season.points).map(p=>p.name+' · '+p.season.points+' pts')[0],
    retirees:list.filter(p=>p.age+1>=p.retire).map(p=>p.name),
    expired:list.filter(p=>p.contract===1&&p.age+1<p.retire).map(p=>p.name)};
 }
 function mature(s,p,academy=false){
   const minutes=p.season.minutes;
   const shift=academy?int(s,-1,1)+(s.director.quality>=4?1:0):
     minutes>=750&&p.form>=6.5?int(s,1,3):minutes>=400?int(s,0,1):minutes<150?int(s,-3,-1):-1;
   p.lastPot=p.pot;
   if(p.age<28)p.pot=clamp(p.pot+shift,p.rating,99);
   if(p.age>=31){
    p.rating=Math.max(42,p.rating-int(s,p.age>=35?2:0,p.age>=35?5:2));
    p.pot=Math.max(p.rating,Math.min(p.pot,p.rating+Math.max(33-p.age,0)));
   }
   p.age++;p.initial=p.rating;p.initialPot=p.pot;p.season=blank();p.form=6.5;p.fitness=100;p.injury=0;
 }
 function newSeason(s){
   if(s.week!==53||s.live)return false;
   const summary=recap(s),t=team(s),own=squad(s);
   s.history.unshift(summary);
   // Historique des joueurs que le manager a encadrés ou suivis.
   for(const p of new Set(own.concat(s.academy,s.watch.map(id=>s.players[id]).filter(Boolean)))){
     const [lo,hi]=range(s,p);
     (p.record??=[]).unshift([s.year,p.club,p.rating,lo,hi,p.season.minutes,p.season.tries,p.season.points]);
   }
   const up=league(s,'PROD2').champion,down=Calendar.table(league(s,'TOP14')).at(-1).id;
   s.teams[up].league='TOP14';s.teams[down].league='PROD2';
   s.week=1;s.year++;s.last=null;
   let retired=0;
   for(const p of all(s)){
     if(p.age+1>=p.retire){delete s.players[p.id];retired++;continue;}
     mature(s,p);
     if(p.club&&--p.contract<=0){
        if(p.club===s.id||rand(s)<.24){p.club='';p.training='auto';}
        else {p.contract=int(s,1,4);p.wage=pay(p);}
     }
   }
   for(const p of s.academy){
     mature(s,p,true);
     if(p.age>21)s.players[p.id]=p;
   }
   s.academy=s.academy.filter(p=>p.age<=21);
   const groups=index(s),free=all(s).filter(p=>!p.club).sort((a,b)=>b.rating-a.rating);
   const international=['ARG','ARG','SAM','TON','FJI','GEO','POR','URU','RSA','NZL','AUS','ITA','SCO','WAL','ENG','IRL','JPN','FRA','ESP','USA','CAN','NAM','ROU','CHI'];
   for(const v of Object.values(s.teams).filter(v=>!v.national&&v.id!==s.id).map(v=>[v,rand(s)*15+v.power]).sort((a,b)=>b[1]-a[1]).map(a=>a[0])){
     const list=groups[v.id];
     const need=()=>KIT.find((pos,i)=>list.filter(p=>p.pos===pos).length<KIT.slice(0,i+1).filter(k=>k===pos).length);
     const max=Math.min(6,Math.max(0,43-list.length));
     for(let i=0;i<max&&free.length;i++){
       const pos=need();
       const j=free.findIndex(p=>(!pos||pos===p.pos)&&p.rating>=v.power-15&&p.age<36);
       if(j<0)break;
       const p=free.splice(j,1)[0];p.club=v.id;p.wage=pay(p);p.contract=int(s,1,3);list.push(p);
     }
     while(list.length<41){
       const nat=rand(s)<.66?v.nat:pick(s,international);
       const p=junior(s,v.id,need()||pick(s,KIT),nat,clamp(Math.round((v.power-55)/6),2,5));
       s.players[p.id]=p;list.push(p);
     }
   }
   protect(s);
   s.watch=s.watch.filter(k=>s.players[k]);
   for(const k in s.reports)if(!s.players[k])delete s.reports[k];
   if(t.national)s.callups=optimal(pool(s),36);
   plan(s,true);
   const delta=own.filter(p=>p.lastPot<p.pot).sort((a,b)=>b.pot-b.lastPot-(a.pot-a.lastPot));
   makeAcademy(s);rebuild(s);
   s.staffPool=vacancies(s);s.moves.length=Math.min(50,s.moves.length);
   cash(s,(t.national?550:1200+Math.round(1400*(1-summary.rank/league(s,t.league).teams.length)))+(summary.champion===s.id?800:0),'Dotation annuelle');
   if(!t.national)s.cap=Math.max(s.cap+180,wages(s)+550);
   s.cal=Calendar.create(s.year,Object.values(s.teams),s.rng);
   notify(s,'Carrière','Nouvelle saison '+s.year+' – '+(s.year+1),retired+' retraites dans le monde. '+(summary.retirees.length?'Départs chez nous : '+summary.retirees.join(', ')+'. ':'')+s.teams[up].short+' monte en Top 14, '+s.teams[down].short+' descend en Pro D2.','history');
   if(!t.national)notify(s,'Formation','Six nouveaux espoirs au centre','Les jeunes de 22 ans non promus ont été libérés. Les contrats non prolongés sont arrivés à échéance.','academy');
   notify(s,'Progression','Potentiels réévalués',delta.length?'En hausse : '+delta.slice(0,5).map(p=>p.name+' (+'+(p.pot-p.lastPot)+')').join(', ')+'.':'Le temps de jeu et la forme ont fait évoluer les projections individuelles.','squad');
   return true;
 }
 return {create,team,squad,pool,all,eligible,league,fixtures,next,plan,ensure,start,tick,newSeason,rebuild,recap,
  transfer,promote,sell,scout,range,hire,value,cost,pay,wages,optimal,protect,notify};
})();
