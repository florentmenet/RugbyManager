/* Une orientation individuelle influe sur des aptitudes déjà utilisées en
   match. Elle ne modifie ni le général ni le potentiel caché. */
const Development=(()=>{
  'use strict';
  const profiles={
    PR:[
      ['ancre','Pilier de mêlée','shield','Verrouiller la mêlée sans concéder de pénalité.','scrum','power','discipline'],
      ['belier','Bélier','flame','Franchir la ligne au ras du regroupement.','power','burst','stamina'],
      ['mobile','Pilier mobile','bolt','Enchaîner les soutiens et les déblayages.','stamina','ruck','pace'],
      ['relais','Premier relais','repeat-2','Fixer un défenseur et libérer les bras au contact.','pass','vision','power']
    ],
    HK:[
      ['lanceur','Lanceur de précision','crosshair','Trouver le sauteur visé sous pression.','jump','nerve','pass'],
      ['gratteur','Talonneur gratteur','shield','Plaquer puis disputer le ballon au sol.','ruck','tackle','discipline'],
      ['pointe','Dynamiteur','bolt','Accélérer dans les intervalles autour du ruck.','burst','agility','power'],
      ['pack','Patron du pack','users','Coordonner la poussée et les annonces.','scrum','leadership','stamina']
    ],
    LK:[
      ['sauteur','Tour de contrôle','arrows-up-from-line','Lire les annonces et contester les lancers.','jump','vision','burst'],
      ['pousseur','Pousseur','shield','Caler le pilier et transmettre la poussée.','scrum','power','stamina'],
      ['plaqueur','Plaqueur de ligne','shield-check','Fermer le jeu au près sans se mettre à la faute.','tackle','stamina','discipline'],
      ['soutien','Avant de liaison','repeat-2','Jouer debout et faire vivre le ballon au contact.','pass','vision','ruck']
    ],
    BR:[
      ['chasseur','Chasseur de ballons','crosshair','Isoler le porteur et récupérer la possession.','ruck','tackle','agility'],
      ['huit','N° 8 perforateur','flame','Gagner des mètres puis servir le soutien.','power','burst','pass'],
      ['coureur','Coureur de couloir','bolt','Suivre les percées et offrir une solution au large.','stamina','pace','agility'],
      ['conteste','Contreur en touche','arrows-up-from-line','Anticiper le lancer adverse et gagner le duel aérien.','jump','vision','discipline']
    ],
    SH:[
      ['ejecteur','Éjecteur','bolt','Sortir vite le ballon et accélérer les enchaînements.','pass','burst','stamina'],
      ['strateur','Stratège','eye','Dicter le tempo et déplacer le rideau défensif.','vision','kick','leadership'],
      ['franc','Franc-tireur','flame','Exploiter le petit côté en sortie de ruck.','burst','agility','pace'],
      ['box','Spécialiste de la boîte','target','Lever une chandelle précise derrière le regroupement.','kick','nerve','pass']
    ],
    FH:[
      ['chef','Chef d’orchestre','eye','Lire la montée et mettre les centres dans les intervalles.','vision','pass','leadership'],
      ['buteur','Buteur de précision','crosshair','Sécuriser les points face aux perches.','kick','nerve','discipline'],
      ['attaquant','Ouvreur attaquant','bolt','Attaquer la ligne et changer de direction au dernier appui.','agility','burst','pass'],
      ['territoire','Gestionnaire','flag','Trouver les espaces au pied et contrôler le territoire.','kick','vision','nerve']
    ],
    CE:[
      ['fixateur','Premier centre puissant','flame','Fixer la défense et avancer au contact.','power','burst','tackle'],
      ['createur','Deuxième ouvreur','repeat-2','Prendre le relais du 10 et distribuer vers les ailes.','pass','vision','kick'],
      ['verrou','Verrou défensif','shield','Commander la montée et couper les transmissions.','tackle','vision','discipline'],
      ['perceur','Perceur de ligne','bolt','Prendre le bon intervalle et gagner le duel.','burst','agility','pace']
    ],
    WG:[
      ['finisseur','Finisseur','flag','Conclure les occasions le long de la touche.','pace','agility','nerve'],
      ['chercheur','Ailier dézoné','eye','Quitter son aile pour apparaître dans le dos du 10.','vision','burst','pass'],
      ['puissant','Ailier de puissance','flame','Rester debout au contact et résister au dernier plaquage.','power','burst','stamina'],
      ['poursuite','Chasseur de chandelles','target','Arriver vite à la retombée et bloquer la relance.','pace','tackle','vision']
    ],
    FB:[
      ['relance','Relanceur','bolt','Identifier le décalage et contre-attaquer de loin.','agility','pace','vision'],
      ['sentinelle','Dernier rempart','shield-check','Se placer en couverture et sauver les duels décisifs.','tackle','vision','nerve'],
      ['canonnier','Arrière long jeu','target','Repousser le jeu chez l’adversaire par un coup de pied précis.','kick','nerve','vision'],
      ['ouverture','Arrière créateur','repeat-2','S’intercaler dans la ligne comme deuxième meneur.','pass','vision','burst']
    ]
  };
  const roles={},weights=[4,3,2],capacity=9;
  for(const [pos,items] of Object.entries(profiles)){
    for(const [key,name,icon,text,...skills] of items){
      roles[key]={key,name,pos,icon,text,skills};
    }
  }
  const options=pos=>Object.values(roles).filter(role=>role.pos===pos);
  const known=(p,key)=>Object.hasOwn(roles,key)&&Positions.canPlay(p,roles[key].pos);
  const active=p=>known(p,p.tech?.focus)?roles[p.tech.focus]:null;
  const points=p=>p.tech?.bonus||{};
  const total=bonus=>Object.values(bonus).reduce((a,b)=>a+b,0);
  const pause=p=>p.injury?'Blessure':p.returnPlan?'Reprise progressive':p.training==='recovery'?'Récupération':'';
  // 48 unités par point. Les jeunes acquièrent plus vite un nouveau geste.
  const pace=p=>(p.age<=22?24:p.age<30?16:12)*(p.training==='growth'?1.25:1);
  function choose(p,key){
    if(key!==''&&!known(p,key))return false;
    if(key===p.tech?.focus)return true;
    if(!key&&!p.tech)return true;
    p.tech={focus:key,bonus:points(p),work:0};
    return true;
  }
  function remove(bonus,role){
    const excess=k=>(bonus[k]||0)-(weights[role.skills.indexOf(k)]||0);
    const old=Object.keys(bonus).sort((a,b)=>excess(b)-excess(a))[0];
    if(--bonus[old]===0)delete bonus[old];
    return old;
  }
  function preview(p,role){
    const current=Sport.skills(p),bonus=points(p);
    const rows=role.skills.map((key,i)=>{
      const level=bonus[key]||0;
      const left=Math.max(0,Math.min(weights[i]-level,99-current[key]));
      return {key,level,left,now:current[key],aim:current[key]+left};
    });
    const left=rows.reduce((n,r)=>n+r.left,0),work=active(p)===role?p.tech.work:0;
    const steps=Math.max(0,total(bonus)+left-capacity);
    const losses={};
    if(steps){
      const adjusted={...bonus};
      for(let i=0;i<steps;i++){
        const key=remove(adjusted,role);
        losses[key]=(losses[key]||0)+1;
      }
      // Certains acquis sont masqués par le plafond technique de 99.
      const after=Sport.skills({...p,tech:{bonus:adjusted}});
      for(const key of Object.keys(losses))losses[key]=current[key]-after[key];
      for(const r of rows)r.aim-=losses[r.key]||0;
    }
    return {rows,steps,left,losses,weeks:Math.ceil(Math.max(0,left*48-work)/pace(p)),
      next:left?Math.ceil((48-work)/pace(p)):0};
  }
  // Réorienter un plan conserve les acquis. À neuf points, un gain remplace
  // un point de l'ancienne spécialité. Aucun cumul par changement de plan.
  function gain(p,role,rows){
    const bonus={...points(p)};
    const next=rows.filter(r=>r.left).sort((a,b)=>a.level-b.level)[0];
    if(!next)return;
    if(total(bonus)>=capacity){
      remove(bonus,role);
    }
    bonus[next.key]=(bonus[next.key]||0)+1;
    p.tech.bonus=bonus;
  }
  function week(s,p){
    const role=active(p);
    if(!role||pause(p))return false;
    const plan=preview(p,role);
    if(!plan.left)return false;
    p.tech.work+=pace(p);
    if(p.tech.work<48)return true;
    p.tech.work-=48;
    gain(p,role,plan.rows);
    if(plan.left===1){
      p.tech.work=0;
      Sim.notify(s,'Entraînement',p.name+' maîtrise son profil',role.name+' · Les objectifs techniques sont atteints. Vous pouvez maintenir ce profil ou en choisir un autre.',s.academy.includes(p)?'academy':'individual');
    }
    return true;
  }
  return {options,active,choose,points,pause,preview,week};
})();
