/* Le monde est un objet sérialisable. Les quatre tirages (rencontres, calendrier,
   progression et recrutement) sont reproductibles depuis une sauvegarde. */
const POS={PR:'Pilier',HK:'Talonneur',LK:'Deuxième ligne',BR:'Troisième ligne',SH:'Demi de mêlée',FH:"Demi d’ouverture",CE:'Centre',WG:'Ailier',FB:'Arrière'};
const KIT='PR HK PR LK LK BR BR BR SH FH WG CE CE WG FB HK PR PR LK BR SH FH CE'.split(' ');
const COUNTRY={FRA:'France',ENG:'Angleterre',SCO:'Écosse',WAL:'Pays de Galles',IRL:'Irlande',ITA:'Italie',RSA:'Afrique du Sud',NZL:'Nouvelle-Zélande',AUS:'Australie',ARG:'Argentine',FJI:'Fidji',JPN:'Japon',SAM:'Samoa',TON:'Tonga',GEO:'Géorgie',ESP:'Espagne',POR:'Portugal',URU:'Uruguay',CHI:'Chili',CAN:'Canada',USA:'États-Unis',ROU:'Roumanie',NAM:'Namibie',ZIM:'Zimbabwe',GER:'Allemagne',BEL:'Belgique',HKG:'Hong Kong',KEN:'Kenya',NED:'Pays-Bas',BRA:'Brésil',PNG:'Papouasie-Nouvelle-Guinée',RUS:'Russie',KOR:'Corée du Sud',MON:'Monaco',ALG:'Algérie',COD:'RD Congo',MAR:'Maroc',COK:'Îles Cook',SEN:'Sénégal',POL:'Pologne',MDA:'Moldavie',FIN:'Finlande',COL:'Colombie',SUI:'Suisse',CIV:'Côte d’Ivoire',SWE:'Suède',AUT:'Autriche',ASA:'Samoa américaines'};
const LEAGUES={TOP14:'Top 14',PROD2:'Pro D2',PREM:'Premiership',URC:'United Rugby Championship',SR:'Super Rugby Pacific',JPN:'Japan Rugby League One',SIX:'Six Nations',SOUTH:'Rugby Championship',OTHER:'Nations émergentes'};
const PLANS={balanced:'Équilibré',power:'Jeu au près',wide:'Grand large',kick:'Occupation',offload:'Après contact',pick:'Pick and go',maul:'Mauls portés'};
const TRAIN={balanced:'Polyvalence',physical:'Préparation physique',skills:'Technique',rest:'Récupération',youth:'Développement U23'};
const INTENSITY={low:'Modérée',normal:'Normale',high:'Élevée'};
const NATIONAL=[
 ['FRA','Stade de France','#2457cd','#f54456',91],['ENG','Twickenham','#ffffff','#ba1937',87],['IRL','Aviva Stadium','#128762','#ffffff',90],
 ['WAL','Principality Stadium','#c51c37','#ffffff',79],['SCO','Murrayfield','#202454','#ffffff',86],['ITA','Stadio Olimpico','#1483db','#ffffff',82],
 ['RSA','Ellis Park','#00614a','#ffa922',93],['NZL','Eden Park','#131821','#ffffff',92],['AUS','Stadium Australia','#ffbc28','#115447',85],
 ['ARG','Estadio Vélez Sarsfield','#89d4ff','#ffffff',87],['FJI','HFC Bank Stadium','#ffffff','#171e26',83],['JPN','Stade national de Tokyo','#cc2340','#ffffff',79]
].map(([nat,stadium,color,second,power],i)=>({id:'select-'+nat,nat,abbr:nat,stadium,color,second,power,name:COUNTRY[nat],short:COUNTRY[nat],league:i<6?'SIX':i<10?'SOUTH':'OTHER',national:true}));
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
 const fixtures=(s,id=s.id)=>Rules.fixtures(s,id);
 const next=s=>fixtures(s).find(f=>!f.score);
 const eligible=(p,t)=>t.national?p.nat===t.nat&&p.eligible:p.club===t.id;
 const pool=(s,t=team(s))=>all(s).filter(p=>eligible(p,t));
 const squad=s=>team(s).national?s.callups.map(id=>s.players[id]).filter(Boolean):pool(s);
 const active=p=>!p.injury;
 const value=p=>Pricing.value(p);
 const pay=p=>Pricing.wage(p);
 const cost=p=>Pricing.cost(p);
 const wages=s=>squad(s).reduce((a,p)=>a+p.wage,0);
 const priority=p=>p.rating-(100-p.fitness)*.23+(p.form-6.5)*1.5;
 const front=['PR','HK','LK','BR'];
 function optimal(list,limit=23){
   const ranked=list.filter(active).sort((a,b)=>priority(b)-priority(a)),slots=KIT;
   const chosen=Positions.assign(ranked,slots).map(p=>p?.id);
   const used=new Set(chosen),pool=ranked.filter(p=>!used.has(p.id));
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
    const holes=Sport.slots(s).filter((_,i)=>!selected.has(s.line[i]));
    if(holes.length){
      const starters=s.line.slice(0,15).filter(id=>!selected.has(id)).length;
      const choices=Positions.assign(rest,holes,null,starters);
      const used=new Set(choices),spares=rest.filter(p=>!used.has(p));
      s.line=s.line.map(id=>selected.has(id)?id:(choices.shift()||spares.shift())?.id).filter(Boolean);
    }
   }
   const xv=s.line.slice(0,15);
   if(!xv.includes(s.captain)||auto)s.captain=xv.slice().sort((a,b)=>s.players[b].rating-s.players[a].rating)[0];
   if(auto&&s.strategy?.[s.id])Sport.arrange(s);
   if(!xv.includes(s.kicker)||auto)s.kicker=Positions.canPlay(s.players[xv[9]],'FH')?xv[9]:xv.find(id=>Positions.canPlay(s.players[id],'FH'))||xv[9];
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
   p.wage=pay(p);Sport.init(s,p);
   return p;
 }
 function unique(s,nat){
    let name;if(!NAME_BANK[nat])nat='FRA';
    for(let i=0;i<100;i++){
     name=localName(nat,()=>rand(s));
     if(!s.names.has(name)){s.names.add(name);return name;}
    }
    name+=' '+localName(nat,()=>rand(s)).split(' ')[1];s.names.add(name);return name;
 }
 function junior(s,club,pos,nat,level=3,cover=false,intake=false){
    const age=cover?int(s,18,22):int(s,17,20);
    const t=s.teams[club],tier=t?Business.lower(t):0;
    let rating=int(s,49,60)+level+Math.max(0,age-18)*2-(cover?tier*2:0);
    const spread=int(s,7,21),talent=rand(s);
    // Certaines promotions estivales comptent un espoir prêt pour le XV pro.
    // Les renforts d’urgence et les rapports du recruteur restent inchangés.
    if(intake&&talent<.05/(tier+1))rating=Math.max(rating,72+age-18-tier*2);
    const pot=clamp(rating+spread+level+(talent<.06?7:0)-(cover?3:0),rating,97);
    const p=player(s,unique(s,nat),club,pos,age,nat,rating,pot,{generated:s.year,eligible:true,contract:club?3:0});
    if(t&&cover){p.wage=Math.min(p.wage,Economy.traineePay(t));p.development=true}
    return p;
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
     if(t.temporary)continue;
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
    Cups.index(s,a);return a;
 }
 function makeAcademy(s,n=6,nat=team(s).nat,review=false){
   if(team(s).national)return;
   for(let i=0;i<n;++i){
    const p=junior(s,'',pick(s,KIT),nat,s.director.quality);
    if(i===0&&n>=5)p.pot=Math.max(p.pot,84+s.director.quality);
    p.entered=(s.year-2026)*52+s.week;
    if(review)s.prospects.push({p,job:'local-'+s.year,local:true,scout:s.director.name,quality:s.director.quality,samples:1,profile:'local',until:s.year*52+16});
    else s.academy.push(p);
   }
 }
 function addPlayers(s,rows,extra=true){
   for(const [name,club,pos,age,nat,mins,international,estimate] of rows){
     if(extra&&(s.names.has(name)||age+s.year-2026>39))continue;
     const owner=s.teams[club], country=nat||owner?.nat||'FRA';
     const base=owner?.power||77;
     const rating=stars[name]||clamp(Math.round(base-10+int(s,-6,5)+Math.min(7,mins/100)+(international?5:0)-Math.max(0,24-age)*1.7),49,international?91:86);
     const pot=Math.min(98,rating+(age<21?int(s,9,24):age<24?int(s,6,16):age<27?int(s,1,9):age<31?int(s,0,3):0));
     const p=player(s,name,club,pos,extra?age+s.year-2026:age,country,rating,pot,{eligible:!!(nat||international),estimatedAge:!!estimate,estimatedNat:!nat});
     s.players[p.id]=p;if(extra)s.names.add(name);
   }
 }
 function create(id='stade-toulousain',manager='Alex Martin',seed=74183){
   const teams=Object.fromEntries([...DATA.clubs,...NATIONAL].map(t=>[t.id,{...t}]));
   const s={version:2,marketModel:3,id,manager,rng:seed,year:2026,week:1,teams,players:{},uid:0,mail:0,line:[],callups:[],history:[],tactic:'balanced',intensity:'normal',training:'balanced',
     academy:[],jobs:[],news:[],watch:[],reports:{},staffPool:[],moves:[],ledger:[],focus:'',last:null,live:null};
   const t=team(s);
   addPlayers(s,DATA.players,false);
   rebuild(s);
   s.director=staff(s,'director',3);
   s.scouts=[staff(s,'scout',3),staff(s,'scout',2)];
   s.staffPool=vacancies(s);
   protect(s);
   if(t.national)s.callups=optimal(pool(s),36);
   plan(s,true);
   Rules.create(s);
   s.budget=t.national?1300:Math.round((1000+(t.power-65)*190)/50)*50;
   s.cap=t.national?0:wages(s)+Math.round(s.budget*.42);
   makeAcademy(s);Office.init(s);Generations.annual(s);
   notify(s,'Direction','Bienvenue, '+manager,'Vous prenez les commandes de '+t.name+'. Préparez votre première feuille de match et désignez votre capitaine. Vous pourrez enchaîner les saisons sans limite fixe.','lineup');
   notify(s,'Encadrement',t.national?'Votre liste des 36':'Promotion du centre 2026',t.national?'Le staff a préparé un groupe initial. Vous pouvez rappeler ou écarter des internationaux tout au long de la saison.':'Six jeunes ont rejoint le centre. La fourchette de potentiel s’affine grâce à votre responsable de formation.',t.national?'market':'academy');
   Briefing.week(s,true);
   return s;
 }
 function rebuild(s){
   Object.defineProperty(s,'names',{value:new Set([...all(s),...s.academy,...(s.duo?.other.academy||[]),...(s.duo?.other.prospects||[]).map(q=>q.p),...(s.prospects||[]).map(q=>q.p)].map(p=>p.name)),enumerable:false,configurable:true});
   return s;
 }
 function cash(s,amount,label){
   Finance.log(s,amount);
   s.budget+=amount;
   s.ledger.unshift({amount,label,week:s.week,year:s.year});
   s.ledger.length=Math.min(60,s.ledger.length);
 }
 function transfer(s,p,amount,salary,years,terms={}){
   if(team(s).national||!p||s.players[p.id]!==p)return 'Opération indisponible.';
   const renew=p.club===s.id,fee=renew?0:cost(p);
   const refusal=Business.refusal(s,p,terms);
   if(refusal)return refusal;
   const bonus=terms.bonus||0;
   if(!Number.isInteger(bonus)||bonus<0||bonus+amount>Math.max(0,s.budget))return 'Budget insuffisant, prime incluse.';
   if(!Number.isInteger(years)||years<1||years>5||!Number.isInteger(amount)||!Number.isInteger(salary)||amount<0||salary<1||years>p.retire-p.age)return 'Durée ou montant incorrect. Vérifiez la date de retraite.';
   if(!fee&&amount)return 'Aucune indemnité à verser.';
   if(amount>Pricing.room(s))return 'Enveloppe de recrutement insuffisante.';
   if(wages(s)+salary-(renew?p.wage:0)>s.cap)return 'Plafond salarial dépassé.';
   const floor=Business.salaryFloor(s,p,years,terms);
   if(salary<floor)return 'L’agent réclame au moins '+floor+' k€ par an.';
   const minimum=Math.ceil(fee*(p.contract<2?.92:1));
   if(amount<minimum)return 'Contre-proposition du club : '+minimum+' k€.';
   if(!renew){
    cash(s,-amount,'Arrivée de '+p.name);
    Office.transfer(s,p,p.club,s.id,amount);
   }
   Business.sign(s,p,terms,renew);delete p.development;p.club=s.id;p.wage=salary;p.contract=years;
   notify(s,'Contrat',p.name+(renew?' prolonge':' nous rejoint'),years+' saison(s) sous contrat. Salaire annuel de '+salary+' k€.','squad');
   return '';
 }
 function sell(s,p){
   if(p.joker)return 'Un joker médical ne peut pas être vendu.';
   if(p.precontract)return 'Départ prévu en juillet.';
   if(p.loan)return 'Ce joueur est prêté.';
   if(Business.saleDelay(s,p))return 'Transfert récent. Ce joueur doit rester au club pendant 13 semaines.';
   if(p.club!==s.id||squad(s).length<=30)return 'Gardez au moins 30 joueurs.';
   if(!p.injury&&squad(s).filter(active).length<=23)return 'Gardez 23 joueurs en état de jouer.';
   const fee=Math.round(cost(p)*.77);
   const best=Economy.buyer(s,p,Object.values(s.teams).filter(t=>!t.national&&t.id!==s.id),null,fee);
   if(!best)return 'Aucun club ne peut financer ce transfert pour ce poste.';
   cash(s,fee,'Départ de '+p.name);
   Office.transfer(s,p,p.club,best.id,fee);
   delete p.development;p.club=best.id;p.wage=pay(p);p.contract=Math.min(2,p.retire-p.age);p.training='auto';delete p.promise;p.exit=false;p.worry=false;
   plan(s);return '';
 }
 function scout(s,id,filter){
   const a=s.scouts.find(a=>a.id===id);
   if(!a||s.jobs.some(j=>j.staff===id))return 'Ce recruteur est déjà en mission.';
   if(filter.youth){
     if(team(s).national)return 'Réservé aux clubs.';
     filter.months=[3,6,9].includes(filter.months)?filter.months:3;
   }
   const fee=filter.player?15:filter.youth?80*filter.months:40;
   if(s.budget<fee)return 'Budget insuffisant.';
   cash(s,-fee,'Mission de '+a.name);
   s.jobs.push({...filter,staff:id,remaining:filter.player?1:filter.youth?4:3});
   return '';
 }
 function reports(s){
   for(const j of s.jobs){
     if(--j.remaining>0)continue;
     const scout=s.scouts.find(v=>v.id===j.staff),a=scout&&{...scout,precision:team(s).national?0:Finance.effect(s,'network')};
     if(!a)continue;
     if(j.worldU20){Releve.report(s,j,a);continue}
     if(j.youth){Youth.month(s,j,a);continue;}
     let candidates=all(s).filter(p=>(!team(s).national?p.club!==s.id:eligible(p,team(s))&&!s.callups.includes(p.id))&&(!j.player||p.id===j.player)&&(!j.pos||Positions.canPlay(p,j.pos))&&(!j.nat||p.nat===j.nat)&&(!j.max||p.age<=j.max));
     const ranked=candidates.map(p=>[p,p.pot*.65+p.rating*.35+rand(s)*(6-a.quality)*3]).sort((a,b)=>b[1]-a[1]);
     const found=ranked.slice(0,3+a.quality).map(([p])=>p);
     for(const p of found)s.reports[p.id]=Math.min(100,(s.reports[p.id]||0)+25+a.quality*12+a.precision+(j.player?26:0));
     notify(s,'Recrutement','Rapport de '+a.name,found.length?'Joueurs repérés : '+found.map(p=>p.name).join(', ')+'.':'Aucun profil disponible. Essayez un autre poste ou une autre région.','reports');
   }
   s.jobs=s.jobs.filter(j=>j.remaining>0);
 }
 function academyMember(s,p){
   return p&&!team(s).national&&s.academy.includes(p)&&!s.players[p.id];
 }
 function promote(s,p){
   if(!academyMember(s,p))return 'Ce joueur ne fait plus partie du centre.';
   if(wages(s)+p.wage>s.cap)return 'Plafond salarial atteint.';
   s.academy=s.academy.filter(a=>a!==p);
   p.school=s.id;p.club=s.id;p.contract=3;s.players[p.id]=p;
   notify(s,'Formation',p.name+' passe professionnel','Le joueur a signé pour trois saisons. Pensez à lui accorder du temps de jeu.','squad');
   return '';
 }
 function release(s,p){
   if(!academyMember(s,p))return 'Ce joueur ne fait plus partie du centre.';
   s.academy=s.academy.filter(a=>a!==p);
   p.club='';
   p.contract=0;
   p.training='auto';
   s.players[p.id]=p;
   notify(s,'Formation',p.name+' quitte le centre','Le joueur est désormais libre de signer dans un autre club.','market');
   return '';
 }
 function range(s,p){
   if(p.rating===100)return [99,99];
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
 function clubSide(s,id,by,manual,opponent){
    if(id===s.duo?.other.id)return Duo.second(s,()=>clubSide(s,id,by,false,opponent));
    const t=s.teams[id], us=id===s.id;
    const owner=us?s:s.alt?.id===id?s.alt:null;
    const available=new Set(by[id].filter(active).map(p=>p.id));
    const ai=!owner&&typeof Rival!=='undefined'?Rival.plan(s,id,by,opponent):null;
    const ids=owner&&owner.line.length===23&&owner.line.every(k=>available.has(k))?owner.line:ai?.ids||optimal(by[id]);
    const lineup=ids.map(k=>s.players[k]).map(({id,name,rating,fitness,pos,age,form,morale})=>({id,name,fitness,pos,age,...(rating===100?{leader100:true}:{}),rating:clamp(rating+Math.round(form-6.5+((morale??70)-70)/18),40,rating===100?100:99)}));
    const gamePlan=owner||ai;
    const side=Sport.side(s,{id,name:t.name,lineup,manual:manual&&us,tactic:gamePlan?.tactic||pick(s,Object.keys(PLANS)),intensity:gamePlan?.intensity||'normal',captain:gamePlan&&ids.includes(gamePlan.captain)?gamePlan.captain:ids[7],kicker:gamePlan&&ids.includes(gamePlan.kicker)?gamePlan.kicker:ids[9]},!!owner);
    if(ai){side.strategy=ai.strategy;side.rival=true}
    if(owner&&!t.national&&typeof Coaching!=='undefined')Coaching.side(s,side);
    if(owner){Training.side(s,side);MatchPlan.attach(s,side);Direct.attach(s,side)}
    return side;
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
   const m=Object.assign(Match.start(clubSide(s,f.home,by,manual,f.away),clubSide(s,f.away,by,manual,f.home),int(s,1,1e9),f.ko??(f.stage!=='Saison régulière')),{neutral:f.neutral,venue:f.venue,derby:Office.derby(s,f)});
   Relations.inspire(s,f,m);
   if(s.duo)Duo.second(s,()=>Relations.inspire(s,f,m));
   Heritage.prepare(s,f,m);
   return m;
 }
 function start(s){
   const f=next(s);
   if(s.duo||s.live||!f||f.week!==s.week)return false;
   ensure(s);
   const by=index(s);
   s.live=setup(s,f,by,true);
   Direct.kickoff(s,f,s.live,other=>setup(s,other,by));return true;
 }
 function settle(s,f,m,used){
   const competition=f.cup||f.tree||f.access?f:league(s,s.teams[f.home].league);
   const scoring=competition.scoring??={};
   f.score=m.score;f.tries=m.tries;
   f.winner=m.winner<0?null:[f.home,f.away][m.winner];
   if(m.shootout)f.shootout=m.shootout;
   Training.match(s,m);
   const ours=[f.home,f.away].includes(s.id),second=s.alt&&[f.home,f.away].includes(s.alt.id);
   const guest=s.duo&&[f.home,f.away].includes(s.duo.other.id);
   Relations.match(s,f,m,used);
   if(guest)Duo.second(s,()=>Relations.match(s,f,m,used));
   for(const [side,v] of [m.home,m.away].entries()){
     for(const who of v.lineup){
       if(!who.minutes)continue;
       const p=s.players[who.id];
       if(!p)continue;
       const grade=clamp(6.1+who.tries*.8+who.points*.038+(m.winner===side?.7:0)+(who.red?-2:0)+rand(s)*1.3-.58,3,10);
       p.form=Math.round((p.form*.58+grade*.42)*10)/10;
       p.career++;p.season.games++;p.season.minutes+=who.minutes;p.season.tries+=who.tries;p.season.points+=who.points;
       Office.stat(s,v.id,p,who);
       if(who.points&&competition!==f){
         const record=scoring[p.id]??=[0,0,v.id];
         record[0]+=who.points;record[1]+=who.tries;record[2]=v.id;
       }
       p.fitness=Math.round(clamp(p.fitness-who.minutes*(v.intensity==='high'?.39:v.intensity==='low'?.24:.31),34,100));
       used.add(p.id);
       if(rand(s)<.018*Sport.injury(p)*who.minutes/60*(v.intensity==='high'?1.5:1)){
          p.injury=Renforts.injury(s,p,int(s,2,6));delete p.returnPlan;
          const alert=()=>notify(s,'Infirmerie',p.name+' indisponible','Retour estimé dans '+p.injury+' semaines. Le staff remplace automatiquement les blessés sur la feuille de match.'+(p.injury>=9&&!team(s).national?' Consultez les jokers médicaux sur le marché.':''),p.injury>=9&&!team(s).national?'market':'infirmerie');
          if(p.club===s.id||s.callups.includes(p.id))alert();
          else if(s.duo&&p.club===s.duo.other.id)Duo.second(s,alert);
       }
     }
   }
   Office.result(s,f,m);
   if(guest)Duo.second(s,()=>Office.result(s,f,m,true));
   if(ours||second||guest){
     Heritage.result(s,f,m);
     if(guest)s.duo.other.last=m;
     Direct.archive(s,m);
     if(ours)s.last=m;
     f.details={
       stats:m.stats,weather:m.weather,incidents:m.incidents,
       events:m.events.filter(e=>e.points||['yellow','red','shootout','tactic','speech','extra','fifty','combo','cover','return','farewell'].includes(e.type))
     };
   }
 }
 function train(s,p,academy=false){
   const clubPlayer=p.club===s.id||academy||s.callups.includes(p.id),international=s.alt?.callups?.includes(p.id),own=clubPlayer||international;
   const training=clubPlayer?s.training:international?s.alt.training:'balanced';
   if(p.injury){
     const medical=(p.club===s.id||academy)?Finance.effect(s,'medical'):0;
     const faster=p.injury>=2&&medical>0&&rand(s)*100<medical;
     p.injury=Math.max(0,p.injury-(faster?2:1));p.fitness=Math.min(100,p.fitness+6);
     if(!p.injury&&own&&!academy)MatchPlan.recovered(s,p);
     return;
   }
   const recovering=!!p.returnPlan;
   const session=recovering?{recover:23,method:.65}:own&&!academy?Training.session(s,p):null;
   const recover=session?.recover??({physical:13,skills:18,rest:29,youth:19,balanced:20})[training];
   p.fitness=Math.min(100,p.fitness+recover+int(s,-1,2));
   if(p.training==='recovery')p.fitness=Math.min(100,p.fitness+6);
   const specialized=own&&p.tech?.focus&&Development.week(s,p);
   if(recovering)MatchPlan.rehab(s,p);
   const exceptional=Generations.chosen(s,p);
   const capped=p.rating>=Generations.ceiling(s,p)||(!exceptional&&p.age>=34);
   if(!recovering&&p.training==='growth'&&s.week%2===0&&(!capped||specialized))p.fitness=Math.max(40,p.fitness-4);
   if(capped)return;
   const rate=p.age<=21?.054:p.age<=24?.042:p.age<=28?.023:.012;
   const method=session?.method??(training==='rest'?.5:training==='youth'?(p.age<=23?1.5:.65):training==='skills'?1.17:training==='physical'?1.1:1);
   const improvement=academy?Finance.effect(s,'academy'):p.club===s.id?Finance.effect(s,'training'):0;
   let factor=Sport.growth(p)*(academy?.95+s.director.quality*.21:1)*(1+improvement/100);
   if(!recovering&&p.training==='growth')factor*=1.24;
   if(p.training==='recovery')factor*=.60;
   // Les derniers points sont les plus difficiles à gagner. Un joueur sans
   // club ni convocation ne dispose pas d’un programme professionnel.
   const mastery=clamp((100-p.rating)/23,.18,1)**.92;
   const access=own||p.club?1:p.season.minutes?.42:.12;
   const normal=rate*mastery*access*(1+Math.min(1,p.season.minutes/850)*.68);
   const development=exceptional?Generations.growth(p,academy):normal;
   if(!development)return;
   p.growth+=development*method*factor*(.82+rand(s)*.36);
   if(p.growth>=1){
     p.rating++;p.growth-=1;
     p.pot=Math.min(99,Math.max(p.pot,p.rating));
     if(p.rating===100&&own)notify(s,'Encadrement',p.name+' atteint le sommet','Son influence renforce le collectif tant qu’il joue.','lineup');
   }
 }
 function tick(s){
   if(s.week>52||s.live&&!s.live.done)return false;
   Duo.each(s,()=>{ensure(s);Rotations.begin(s)});
   const by=index(s), used=new Set();
   const fixtures=[];
   for(const f of Rules.matches(s))
     if(f.week===s.week&&!f.score)fixtures.push(f);
   // Priorité à la rencontre contrôlée, puis aux fenêtres internationales.
   const order=f=>[f.home,f.away].some(id=>Duo.managed(s,id))?0:s.teams[f.home].national?1:2;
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
     const controlled=[f.home,f.away].includes(s.id)&&s.live?.home.id===f.home&&s.live?.away.id===f.away;
     const m=controlled&&s.live?s.live:Direct.parallel(s.live,f)||Match.finish(setup(s,f,by));
     settle(s,f,m,used);
   }
   if(s.live)delete s.live.multiplex;
   s.live=null;
   for(const l of s.cal.leagues)Calendar.update(l);
   Cups.update(s);Rules.update(s);
   const back=team(s).national&&s.alt;
   if(back)Office.swap(s);
   const partner=[];
   for(const p of all(s)){
     if(s.duo&&p.club===s.duo.other.id){partner.push(p);continue}
     train(s,p);Sport.week(s,p);
   }
   Duo.second(s,()=>{for(const p of partner){train(s,p);Sport.week(s,p)}});
   Duo.each(s,()=>{
     for(const p of s.academy){train(s,p,true);Sport.week(s,p)}
     reports(s);Youth.tick(s);Office.week(s);
     if(!team(s).national){
       Business.week(s);
       if(typeof Coaching!=='undefined')Coaching.week(s);
       Finance.week(s);Renforts.week(s);Relations.week(s);
     }
   });
   Economy.week(s);
   if(s.alt){Office.swap(s);reports(s);ensure(s);Office.swap(s)}
   Duo.each(s,Rotations.week);
   ++s.week;
   Duo.each(s,prepareWeek);
   if(back)Office.swap(s);
   return true;
 }
 function prepareWeek(s){
   if(s.week===40){
     const due=squad(s).filter(p=>p.age+1>=p.retire);
     if(due.length)notify(s,'Carrière','Départs à la retraite',due.map(p=>p.name).join(', ')+' : fin de carrière en juin. Préparez la relève.','squad');
     const exp=squad(s).filter(p=>!p.loan&&!p.joker&&!p.precontract&&p.contract===1&&p.age+1<p.retire);
     if(!team(s).national&&exp.length)notify(s,'Contrats',exp.length+' contrats à renouveler','Les joueurs en fin de contrat quitteront le club en juillet si vous ne les prolongez pas.','squad');
   }
   if(squad(s).filter(active).length<23)protect(s);
   ensure(s);
   Heritage.week(s);
   Briefing.week(s);
   if(s.week>52)notify(s,'Direction','La saison est terminée','Consultez votre bilan et préparez la saison suivante.','history');
 }
 function recap(s){
   const l=league(s),table=Calendar.table(l),rank=table.findIndex(r=>r.id===s.id);
   const list=squad(s);
   return {year:s.year,league:l.id,rank:rank+1,...table[rank],champion:l.champion,
    winners:Object.fromEntries(s.cal.leagues.map(v=>[v.id,v.champion])),
    scorer:list.slice().sort((a,b)=>b.season.points-a.season.points).map(p=>p.name+' · '+p.season.points+' pts')[0],
    retirees:list.filter(p=>p.age+1>=p.retire).map(p=>p.name),
    expired:list.filter(p=>!p.loan&&!p.joker&&!p.precontract&&p.contract===1&&p.age+1<p.retire).map(p=>p.name)};
 }
 function mature(s,p,academy=false){
   const minutes=p.season.minutes;
   const shift=academy?int(s,-1,1)+(s.director.quality>=4?1:0):
     minutes>=750&&p.form>=6.5?int(s,1,3):minutes>=400?int(s,0,1):minutes<150?int(s,-3,-1):-1;
   p.lastPot=p.pot;
   if(p.age<28){
    const support=academy?Number(s.facility.academy>1&&rand(s)<Finance.effect(s,'academy')*.02):Number(shift>0&&Sport.growth(p)>1.05)+Number((p.caps||0)>0&&p.form>=7.4&&minutes>=750);
    const setback=Number((p.morale??70)<40||p.injury>2);
    p.pot=clamp(p.pot+shift+support-(shift<=0?setback:0),p.rating,99);
   }
   if(p.age>=31){
    p.rating=Math.max(42,p.rating-int(s,p.age>=35?2:0,p.age>=35?5:2));
    p.pot=Math.max(p.rating,Math.min(p.pot,p.rating+Math.max(33-p.age,0)));
   }
   p.pot=Math.min(99,p.pot);
   delete p.returnPlan;
   p.age++;Sport.year(s,p);p.initial=p.rating;p.initialPot=p.pot;p.season=blank();p.form=6.5;p.fitness=100;p.injury=0;
 }
 function newSeason(s){
   if(s.week!==53||s.live)return false;
   if(team(s).national&&s.alt)Office.swap(s);
   if(s.cal.cross?.some(f=>!f.score))return false;
   const season=new Map(),access=Rules.outcomes(s);
   Duo.each(s,()=>{
     const summary=recap(s),own=squad(s);
     season.set(s.id,{summary,own});
     Finance.close(s,summary);
     Office.close(s,summary,season.size===1);
     s.history.unshift(summary);
     const followed=new Set(own.concat(s.academy,s.watch.map(id=>s.players[id]).filter(Boolean)));
     for(const p of followed){
       const [lo,hi]=range(s,p);
       const log=s.duo?((s.careerRecords??={})[p.id]??=[]):(p.record??=[]);
       log.unshift([s.year,p.club,p.rating,lo,hi,p.season.minutes,p.season.tries,p.season.points]);
     }
   });
   const up=league(s,'PROD2').champion,down=Calendar.table(league(s,'TOP14')).at(-1).id;
   const moves=Rules.move(s);
   Duo.each(s,()=>{
     const {summary}=season.get(s.id);
     Object.assign(summary,{access,moves});Business.close(s,summary);s.last=null;
   });
   s.week=1;s.year++;
   let retired=0;
   for(const p of all(s)){
     if(p.contract<=1)delete p.development;
     if(p.age+1>=p.retire){delete s.players[p.id];retired++;continue;}
     mature(s,p);
     if(p.club&&--p.contract<=0&&Duo.managed(s,p.club)){
        p.club='';p.training='auto';delete p.promise;delete p.discussion;
     }
   }
   Duo.each(s,()=>{
     for(const p of s.academy){
       mature(s,p,true);
       if(p.age>21)s.players[p.id]=p;
     }
     s.academy=s.academy.filter(p=>p.age<=21);
   });
   Rules.expand(s);
   Renforts.summer(s);
   const groups=index(s);
   Economy.summer(s,groups);
   const international=['ARG','ARG','SAM','TON','FJI','GEO','POR','URU','RSA','NZL','AUS','ITA','SCO','WAL','ENG','IRL','JPN','FRA','ESP','USA','CAN','NAM','ROU','CHI'];
   for(const v of Object.values(s.teams).filter(v=>!v.national&&!Duo.managed(s,v.id)).map(v=>[v,rand(s)*15+v.power]).sort((a,b)=>b[1]-a[1]).map(a=>a[0])){
     const list=groups[v.id];
     const need=()=>KIT.find((pos,i)=>list.filter(p=>p.pos===pos).length<KIT.slice(0,i+1).filter(k=>k===pos).length);
     while(list.length<Economy.size(v)){
       const nat=rand(s)<.66?v.nat:pick(s,international);
       const p=junior(s,v.id,need()||pick(s,KIT),nat,clamp(Math.round((v.power-55)/6),2,5),true,true);
       s.players[p.id]=p;list.push(p);
     }
   }
   protect(s);
   Economy.updatePower(s,index(s));
   Duo.each(s,()=>{
     const t=team(s);
     s.watch=s.watch.filter(k=>s.players[k]);
     for(const k in s.careerRecords)if(!s.players[k]&&!s.academy.some(p=>p.id===k))delete s.careerRecords[k];
     for(const k in s.reports)if(!s.players[k])delete s.reports[k];
     if(t.national)s.callups=optimal(pool(s),36);
     if(s.alt){s.alt.last=null;s.alt.staffPool=vacancies(s);for(const k in s.alt.reports)if(!s.players[k])delete s.alt.reports[k]}
     plan(s,true);
     makeAcademy(s,6,t.nat,true);rebuild(s);
     s.staffPool=vacancies(s);s.moves.length=Math.min(50,s.moves.length);
     if(t.national)cash(s,550,'Dotation annuelle');
   });
   Rules.create(s,s.cal);
   Duo.each(s,Office.open);Generations.annual(s);
   if(typeof Coaching!=='undefined')Coaching.year(s);
   Duo.each(s,()=>{
     const t=team(s),{own,summary}=season.get(s.id);
     const delta=own.filter(p=>p.lastPot<p.pot).sort((a,b)=>b.pot-b.lastPot-(a.pot-a.lastPot));
     Renforts.results(s);
     notify(s,'Carrière','Nouvelle saison '+s.year+' – '+(s.year+1),retired+' retraites dans le monde. '+(summary.retirees.length?'Départs chez nous : '+summary.retirees.join(', ')+'. ':'')+s.teams[up].short+' monte en Top 14, '+s.teams[down].short+' descend en Pro D2.','history');
     if(!t.national)notify(s,'Formation','Six candidatures locales à examiner','Vous disposez de seize semaines pour choisir les jeunes à inviter. Les espoirs de 22 ans non promus ont été libérés.','youth');
     notify(s,'Progression','Potentiels réévalués',delta.length?'En hausse : '+delta.slice(0,5).map(p=>p.name+' (+'+(p.pot-p.lastPot)+')').join(', ')+'.':'Le temps de jeu et la forme ont fait évoluer les projections individuelles.','squad');
     Briefing.week(s,true);
   });
   return true;
 }
 return {addPlayers,rand,int,pick,junior,makeAcademy,staff,vacancies,cash,create,team,squad,pool,all,eligible,league,fixtures,next,plan,ensure,start,tick,newSeason,rebuild,recap,
  transfer,promote,release,sell,scout,range,hire,value,cost,pay,wages,optimal,protect,notify};
})();
