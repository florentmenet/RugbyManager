/* Le plafond exceptionnel appartient à la génération, jamais à la fiche.
   Les projections publiques p.pot restent des estimations ordinaires. */
const Generations=(()=>{
 const birth=(s,p)=>s.year-p.age;
 const chosen=(s,p)=>s.generations?.[birth(s,p)]?.id===p.id;
 const ceiling=(s,p)=>chosen(s,p)?100:Math.min(99,p.pot);
 function annual(s){
   if(s.generationYear===s.year&&s.generations)return;
   const classes=s.generations??={};
   // Générer des pensionnaires des centres adverses avec un tirage indépendant.
   // Le calendrier et les séances d'une carrière importée ne sont pas retirés.
   const rng=s.rng;
   s.rng=s.intakeSeed??(rng^0x328dac91)>>>0;
   const byAge=new Map();
   function add(p){
     if(!byAge.has(p.age))byAge.set(p.age,[]);
     byAge.get(p.age).push(p);
   }
   for(const p of Sim.all(s).concat(s.academy,s.duo?.other.academy||[]))add(p);
   if(!byAge.has(17))byAge.set(17,[]);
   for(const [age,list] of byAge){
     const key=s.year-age;
     // L'élu conserve son plafond. Le groupe suivi peut évoluer si des
     // joueurs prennent leur retraite ou si de nouveaux profils émergent.
     const previous=classes[key]&&list.find(p=>p.id===classes[key].id);
     let pool=list;
     if(!previous&&age<=18){
       pool=list.filter(p=>s.academy.includes(p)||s.duo?.other.academy.includes(p)||p.school||p.development);
       for(const p of pool)if(p.club)p.school??=p.club;
       // Chaque club partenaire forme un jeune. Aucun n'est inscrit d'office
       // dans le centre du manager, y compris en double mandat.
       const sizes={};
       for(const p of Sim.all(s))sizes[p.club]=(sizes[p.club]||0)+1;
       const clubs=Object.values(s.teams).filter(t=>!t.national&&!t.temporary&&t.id!==Office.host(s)&&t.id!==s.duo?.other.id&&NAME_BANK[t.nat]&&sizes[t.id]);
       while(pool.length<10&&clubs.length){
         const t=clubs.splice(Sim.int(s,0,clubs.length-1),1)[0];
         const p=Sim.junior(s,t.id,Sim.pick(s,KIT),t.nat,4,true);
         p.school=t.id;p.age=age;p.pot=p.initialPot=Math.max(p.pot,Sim.int(s,80,94));
         s.players[p.id]=p;pool.push(p);list.push(p);
       }
     }
     if(!pool.length)continue;
     const order=(p,q)=>q.rating-p.rating||q.pot-p.pot||Number(p.id.slice(1))-Number(q.id.slice(1));
     const lead=previous||(age<=18?Sim.pick(s,pool):[...pool].sort(order)[0]);
     const peers=[lead,...list.filter(p=>p!==lead).sort((a,b)=>b.rating+b.pot-a.rating-a.pot||order(a,b)).slice(0,9)];
     classes[key]={id:lead.id,watch:peers.map(p=>p.id).sort()};
   }
   for(const key of Object.keys(classes))if(!byAge.has(s.year-Number(key)))delete classes[key];
   s.generationYear=s.year;s.intakeSeed=s.rng;s.rng=rng;
 }
 const signal=(s,p)=>!!s.generations?.[birth(s,p)]?.watch?.includes(p.id);
 function hint(s,p){
   if(p.rating===100)return 'Son influence sur le collectif se ressent dès son entrée sur le terrain.';
   if(!signal(s,p))return '';
   const notes=['Garde une avance sur le jeu, même face à des adversaires plus expérimentés.',
    'Assimile les nouvelles consignes à une vitesse rare. Le staff suit sa progression.',
    'Ses partenaires se replacent mieux quand il dirige le jeu.',
    'Le staff remarque une capacité inhabituelle à hausser son niveau sous pression.'];
   return notes[Number(p.id.slice(1))%notes.length];
 }
 // Une trajectoire possible, pas un point gratuit en juillet. Dernier palier
 // réservé aux saisons avec du temps de jeu régulier et de bonnes performances.
 function growth(p,academy){
   const active=p.season.minutes;
   if(p.rating>=99&&(active<600||p.form<6.9||p.injury))return 0;
   const exposure=academy?.95:p.club||active?(.72+Math.min(1,active/680)*.65):.18;
   const pace=p.age<22?4.7:p.age<26?3.5:p.age<30?2.45:p.age<34?1.95:1.55;
   return pace*exposure*(p.rating>=96?.83:1)/52;
 }
 // La présence d'un seul leader suffit. Le cumul de stars n'empile pas les bonus.
 const influence=t=>t.lineup.some((p,i)=>i<15&&p?.leader100&&!p.out&&!p.red&&!p.yellowUntil)?1.8:0;
 return {annual,ceiling,chosen,signal,hint,growth,influence};
})();
