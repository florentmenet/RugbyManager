/* Attributs ludiques calculés. Ni les profils physiques ni les spécialités
   ne sont des données médicales ou des appréciations sur des personnes. */
const Sport=(()=>{
  'use strict';
  const labels={pace:'Vitesse',burst:'Accélération',power:'Puissance',stamina:'Endurance',pass:'Passe',vision:'Vision',kick:'Jeu au pied',tackle:'Plaquage',ruck:'Grattage',agility:'Appuis',discipline:'Discipline',leadership:'Leadership',nerve:'Sang-froid',scrum:'Mêlée',jump:'Touche'};
  const keys=Object.keys(labels);
  const sizes={PR:[185,122],HK:[182,108],LK:[201,118],BR:[192,109],SH:[176,83],FH:[183,89],CE:[186,100],WG:[183,92],FB:[184,91]};
  // Écarts autour du niveau général, selon le poste d’apprentissage.
  const profileByRole={
    PR:[-27,-20,  9,-10,-20,-19,-44,  1, -6,-21,-3,-5,-5,  9,-24],
    HK:[-14, -9,  6, -6, -7, -9,-38,  5,  1,-12,-1,-1,-2,  6,  4],
    LK:[-18,-18,  5, -4,-12, -9,-36,  5,  0,-16, 0, 0,-4,  1,  9],
    BR:[ -6, -4,  3,  4, -5, -6,-32,  5,  6, -6,-2, 0,-1, -6,  1],
    SH:[ -1,  4,-12,  3,  6,  5, -4, -5, -4,  4, 1, 3, 1,-46,-38],
    FH:[ -5, -2,-14,  0,  5,  6,  5,-10,-14,  1, 2, 2, 4,-44,-34],
    CE:[  0,  1,  0,  0, -1,  0,-14,  1, -6,  2,-2,-3, 0,-29,-23],
    WG:[  8,  7, -7, -2, -7, -7,-13, -9,-13,  6,-1,-7,-2,-38,-25],
    FB:[  3,  3, -9,  2,  2,  3,  3, -4, -8,  3, 1, 0, 3,-39,-23]
  };
  const features={
    rush:['Fusée','Vitesse de pointe et démarrages.',{pace:5,burst:6}],
    wall:['Muraille','Plaquage et lecture de la défense.',{tackle:7,vision:3}],
    boot:['Sniper','Précision au pied et maîtrise sous pression.',{kick:7,nerve:5}],
    mind:['Maestro','Créativité et qualité de passe.',{vision:6,pass:5}],
    truck:['Bulldozer','Puissance au contact et conquête.',{power:7,scrum:4}],
    ice:['Sang-froid','Gagne en lucidité en fin de match serrée.',{nerve:7}],
    lead:['Leader naturel','Bonus collectif lorsque le joueur porte le brassard.',{leadership:9}],
    sub:['Super-sub','Impact accru après une entrée en jeu.',{burst:3}],
    brittle:['Fragile','Risque de blessure accru dans la simulation.',{}],
    cards:['Indiscipliné','Plus de risques de faute ou de carton.',{discipline:-14}],
    young:['Prodige','Développement accéléré jusqu’à 23 ans.',{}],
    late:['Éclosion tardive','Progresse plus vite à partir de 25 ans.',{}],
    steal:['Gratteur','Efficace dans les rucks.',{ruck:7,tackle:3}],
    jump:['Tour de contrôle','Spécialiste de la touche.',{jump:8,vision:2}]
  };
  const experts={'Antoine Dupont':'mind','Louis Bielle-Biarrey':'rush','Thomas Ramos':'boot','Romain Ntamack':'ice','Matthieu Jalibert':'mind','Finn Russell':'mind','Cheslin Kolbe':'rush','Maro Itoje':'jump','Eben Etzebeth':'wall','Ardie Savea':'steal'};
  const profiles={
    pack:{power:6,tackle:4,ruck:2},wing:{pace:6,burst:5,agility:4},foot:{kick:8,nerve:5},
    ruck:{ruck:8,tackle:5},play:{vision:7,pass:5},touch:{jump:8,power:2},
    prop:{scrum:8,power:5,stamina:3},multi:{pass:4,tackle:4,vision:3,power:3,kick:3}
  };
  const specialty={PR:['truck','wall'],HK:['jump','truck','steal'],LK:['jump','wall'],BR:['steal','wall','truck'],SH:['mind','ice'],FH:['boot','mind'],WG:['rush'],CE:['wall','truck','rush'],FB:['boot','rush']};
  const general=['lead','ice','sub','young','late'];
  const gyms={
    none:['Entretien','Préserve l’équilibre physique.'],
    mass:['Puissance','+4 kg, puissance +5 et mêlée +3. Vitesse −2.'],
    speed:['Explosivité','−2 kg, accélération +5 et appuis +4. Puissance −2.'],
    cardio:['Endurance','Endurance +7 et vitesse +2.']
  };
  const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
  const origins=p=>Object.hasOwn(sizes,p.originPos)?p.originPos:p.pos;
  const seedCache=new WeakMap();
  function seed(p){
    let h=seedCache.get(p);
    if(h!==undefined)return h;
    h=1237;
    for(const c of (p.id+' '+p.name))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
    seedCache.set(p,h);return h;
  }
  function noise(p,i,span){
    let n=seed(p)^Math.imul(i+29,0x9e3779b9);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return (((n^(n>>>16))>>>0)%(span*2+1))-span;
  }
  function feature(p){
    if(Object.hasOwn(experts,p.name))return experts[p.name];
    const x=seed(p),specials=specialty[origins(p)];
    if(p.generated&&x%19===0)return (x&1)?'cards':'brittle';
    if(x%100<53)return specials[(x>>>12)%specials.length];
    return general[(x>>>8)%general.length];
  }
  function trait(p){return features[feature(p)][0]}
  function growth(p){
    const t=feature(p);
    return (t==='young'&&p.age<=23?1.32:t==='late'?(p.age>=25?1.65:.86):1)*(p.switchRole? .87:1);
  }
  const injury=p=>feature(p)==='brittle'?1.6:1;
  function measured(p){
    if(p.generated||typeof DATA==='undefined')return null;
    const measurements=DATA.body?.[p.name];
    return Array.isArray(measurements)&&measurements.length===2?measurements:null;
  }
  let baseAges;
  function body(p){
    const [cm,kg]=sizes[origins(p)],young=bound(22-p.age,0,7);
    const height=cm+(p.profil==='touch'?4:0)+noise(p,30,7)-Math.max(0,young-1);
    const mass=p.gym?.type==='mass'?4:p.gym?.type==='speed'?-2:0;
    const training=mass*(p.gym?.n||0)/12;
    const weight=Math.round(kg+(['pack','prop'].includes(p.profil)?4:0)+noise(p,31,8)+noise(p,30,7)*.5-2*young+training);
    const observed=measured(p);
    if(observed){
      baseAges??=new Map((DATA.players||[]).map(row=>[row[0],row[3]]));
      const base=bound(22-(baseAges.get(p.name)??p.age),0,7);
      return {
        height:observed[0]?+observed[0]+Math.max(0,base-1)-Math.max(0,young-1):height,
        weight:observed[1]?Math.round(+observed[1]+2*(base-young)+training):weight
      };
    }
    return {height,weight};
  }
  const cache=new WeakMap();
  function skills(p){
    const old=cache.get(p),tag=[p.rating,p.age,p.pos,p.profil,p.gym?.type,p.gym?.n].join('/');
    if(old?.tag===tag&&old.bonus===p.tech?.bonus)return old.v;
    const v={},base=profileByRole[origins(p)],mod=features[feature(p)][2],b=body(p);
    for(let i=0;i<keys.length;i++){
      const k=keys[i];
      v[k]=p.rating+base[i]*.78+profileByRole[p.pos][i]*.22+noise(p,i,6)+(mod[k]||0)+(profiles[p.profil]?.[k]||0);
    }
    const age=bound(p.age-30,0,10),youth=bound(22-p.age,0,7);
    v.pace-=age*.7;v.burst-=age*.6;v.leadership+=age*.5-youth;v.vision+=age*.35;
    v.power+=(b.weight-101)*.14;v.scrum+=(b.weight-110)*.2;
    v.jump+=p.pos==='HK'?v.pass*.06-4:(b.height-189)*.34;
    v.nerve-=youth*.9;v.discipline-=youth*.45;
    const pct=(p.gym?.n||0)/12;
    if(p.gym?.type==='mass'){v.power+=4*pct;v.scrum+=2*pct;v.pace-=2*pct}
    if(p.gym?.type==='speed'){v.burst+=5*pct;v.agility+=4*pct;v.power-=2*pct}
    if(p.gym?.type==='cardio'){v.stamina+=7*pct;v.pace+=2*pct}
    for(const k of keys)v[k]=bound(Math.round(v[k])+(p.tech?.bonus?.[k]||0)+(p.legacySkill?.skill===k?2:0),10,99);
    cache.set(p,{v,tag,bonus:p.tech?.bonus});return v;
  }
  function init(world,p){
    if(p.gym&&!Object.hasOwn(gyms,p.gym.type))delete p.gym;
    if(p.switchRole&&!Object.hasOwn(sizes,p.switchRole.to))delete p.switchRole;
    return p;
  }
  function week(world,p){
    if(p.injury)return;
    if(p.gym&&p.gym.n<12){
      ++p.gym.n;p.fitness=Math.max(40,p.fitness-2);
    }
    if(!p.switchRole||--p.switchRole.left>0)return;
    p.originPos??=p.pos;p.previousPos=p.pos;p.pos=p.switchRole.to;delete p.switchRole;
    if(p.tech?.focus&&!Development.active(p))Development.choose(p,'');
    if(p.club===world.id||world.academy.includes(p)||world.callups.includes(p.id)){
      Sim.notify(world,'Formation',p.name+' change de poste','Son nouveau poste est '+POS[p.pos].toLowerCase()+'. Son ancien poste reste maîtrisé.',world.academy.includes(p)?'academy':'lineup');
    }
  }
  function year(world,p){cache.delete(p)}
  const defense={slide:'Glissée',reverse:'Inversée',blitz:'Montée agressive',tight:'Resserrée',press:'Pression sur le 10'};
  const conquest={balanced:'Équilibrée',scrum:'Priorité mêlée',contest:'Contester les touches',drive:'Mauls structurés'};
  const target={best:'Meilleur sauteur',short:'Premier bloc',middle:'Milieu',deep:'Fond'};
  function strategy(world,id){
    return {defense:'slide',conquest:'balanced',target:'best',bench:5,...world.strategy?.[id]};
  }
  function side(world,t,us){
    const first=world.players[t.lineup[0]?.id];
    const n=first?seed(first)+world.week:0;
    t.strategy=us?strategy(world,t.id):{defense:Object.keys(defense)[n%5],conquest:Object.keys(conquest)[(n>>>5)%4],target:'best'};
    for(const a of t.lineup){
      const p=world.players[a.id];
      if(!p)continue;
      a.skills=skills(p);a.feature=feature(p);
      if(p.profil)a.profil=p.profil;
      if(p.previousPos)a.previousPos=p.previousPos;
      const secondary=Positions.secondary(p);
      if(secondary.length)a.secondary=secondary;
    }
    return t;
  }
  function duration(p,to){
    if(Positions.canPlay(p,to))return 3;
    const b=body(p),[cm,kg]=sizes[to],a=skills(p);
    const wanted=keys.filter((k,i)=>profileByRole[to][i]>=2);
    const lack=wanted.reduce((sum,k)=>sum+Math.max(0,p.rating-a[k]),0)/Math.max(1,wanted.length);
    const minimum=['PR','HK'].includes(to)?18:6;
    return bound(Math.round(5+Math.abs(b.weight-kg)*.48+Math.abs(b.height-cm)*.3+1.35*lack),minimum,45);
  }
  function slots(world){
    const count=Number(strategy(world,world.id).bench);
    const orders={5:'HK PR PR LK BR SH FH CE',6:'HK PR PR LK BR BR SH FH',7:'HK PR PR LK LK BR BR SH'};
    return [...KIT.slice(0,15),...(orders[count]||orders[5]).split(' ')];
  }
  function arrange(world){
    const bench=slots(world).slice(15);
    const xv=world.line.slice(0,15),a=Sim.squad(world).filter(p=>!p.injury&&!xv.includes(p.id));
    if(a.length<8)return false;
    const front=k=>['PR','HK','LK','BR'].includes(k);
    const score=p=>p.rating+.2*p.fitness+p.form+(feature(p)==='sub'?3:0);
    a.sort((p,q)=>score(q)-score(p));
    const list=Positions.assign(a,bench).map(p=>p?.id);
    const used=new Set(list),spares=a.filter(p=>!used.has(p.id));
    let missing=0;
    for(let i=0;i<8;i++)if(!list[i]){
      const j=spares.findIndex(p=>front(p.pos)===front(bench[i]));
      if(j<0||i<3)missing++;
      list[i]=spares.splice(Math.max(0,j),1)[0].id;
    }
    world.line=xv.concat(list);
    return missing===0;
  }
  const coachable=p=>(p.club===s.id||s.academy.includes(p))&&!s.teams[s.id].national;
  function profile(p){
    const {height,weight}=body(p),skillsNow=skills(p),f=features[feature(p)];
    const course=p.switchRole;
    const targets=Positions.targets(p).map(k=>[k,duration(p,k)]).sort((a,b)=>a[1]-b[1]);
    return `<details class="block sp-profile"><summary><span>Profil technique</span><span>${height} cm · ${weight} kg</span></summary>
      <p class="sp-special">${tag(f[0],'mint')} ${f[1]}</p>
      <div class="sp-grid">${keys.map(k=>`<div><span>${labels[k]}</span><b>${skillsNow[k]}</b>${bar(skillsNow[k],skillsNow[k]>=80?'var(--mint)':'#9774ff')}</div>`).join('')}</div>
      <p class="muted">Aptitudes simulées. ${measured(p)?.every(Boolean)?'Gabarit initial documenté':'Gabarit initial estimé en partie ou en totalité'}. Croissance possible jusqu’à 22 ans.${Positions.secondary(p).length?' Autres postes maîtrisés · '+Positions.secondary(p).map(k=>POS[k]).join(' · ')+'.':''}</p>
      ${btn('sp-compare','Comparer avec un joueur','chart-no-axes-column','',p.id)}
    </details>
    ${coachable(p)?`<details class="block sp-train"><summary>Préparation physique et reconversion</summary>
      <p>Un programme dure douze semaines avec un coût de 2 points de condition par semaine de travail. Changer de programme annule le bonus en cours.</p>
      <label class="field">Préparation physique<select data-sp="gym" data-id="${p.id}">${opt(Object.fromEntries(Object.entries(gyms).map(([v,a])=>[v,a[0]])),p.gym?.type||'none')}</select></label>
      <p>${gyms[p.gym?.type||'none'][1]} ${p.gym?`<b>${p.gym.n}/12 sem.</b>`:''}</p>
      <div class="block">${course?`<p>${POS[p.pos]} → ${POS[course.to]} · ${course.left} sem. restantes</p>${bar((1-course.left/course.total)*100)}<br>${btn('sp-stop','Annuler la reconversion','x','',p.id)}`:
       `<label class="field">Nouveau poste principal<select id="sp-position">${opt(Object.fromEntries(targets.map(([k,n])=>[k,POS[k]+' · '+n+' sem.'])),targets[0][0])}</select></label>
       <p>La progression ralentit de 13 % pendant la reconversion. Seuls les postes proches sont proposés. Un poste déjà maîtrisé demande trois semaines. Le joueur conserve son poste actuel comme poste secondaire.</p>
       ${btn('sp-switch','Commencer la reconversion','arrow-left-right','',p.id)}`}</div>
    </details>`:''}`;
  }
  function radar(p,q){
    const dims=[['Vitesse','pace','burst','agility'],['Force','power','stamina'],['Conquête','scrum','jump'],['Défense','tackle','ruck'],['Mental','discipline','leadership','nerve'],['Création','pass','vision','kick']];
    const x=i=>Math.sin(i*Math.PI/3),y=i=>-Math.cos(i*Math.PI/3);
    const point=(i,r)=>[210+x(i)*r,148+y(i)*r];
    const polygon=(fn,color,fill='none',w=1)=>`<polygon stroke="${color}" fill="${fill}" stroke-width="${w}" points="${dims.map((d,i)=>point(i,fn(d)).join(',')).join(' ')}"/>`;
    const trace=(v,color,fill)=>polygon(d=>d.slice(1).reduce((a,k)=>a+v[k],0)/(d.length-1)*1.12,color,fill,2.2);
    return `<svg class="sp-radar" viewBox="0 0 420 300" role="img" aria-label="Comparaison des six familles d’aptitudes">
      ${[28,56,84,112].map(r=>polygon(()=>r,'#454761')).join('')}
      ${dims.map(([label],i)=>{const [a,b]=point(i,112),[u,v]=point(i,127);return `<path d="M210 148L${a} ${b}" stroke="#414357"/><text x="${u}" y="${v+4}" fill="#c8c8dd" font-size="13" text-anchor="${i%3===0?'middle':i<3?'start':'end'}">${label}</text>`}).join('')}
      ${trace(skills(p),'#5ce9bc','#55dfa92b')}${trace(skills(q),'#b596ff','#a576fe36')}
    </svg>`;
  }
  function compareContent(p,q){
    const label=a=>`<button data-act="player" data-id="${a.id}">${esc(a.name)}<small>${Positions.label(a)} · ${a.age} ans · ${esc(s.teams[a.club]?.short||'Sans club')}</small></button>`;
    const row=(key,a,b,compare=true)=>`<div class="sp-row"><b class="${compare&&+a>+b?'positive':''}">${a}</b><span>${key}</span><b class="${compare&&+b>+a?'pot':''}">${b}</b></div>`;
    const actual=a=>Sim.range(s,a).filter((v,i,arr)=>!i||v!==arr[0]).join('–');
    return `<div class="sp-pair"><div>${label(p)}</div><div>${label(q)}</div></div>
      <div class="sp-comp"><div>${radar(p,q)}${row('Niveau',p.rating,q.rating)}
      ${row('Potentiel',actual(p),actual(q),false)}
      ${row('Spécialité',trait(p),trait(q),false)}
      ${row('Salaire annuel',cash(p.wage),cash(q.wage),false)}
      ${row('Indemnité',cash(Sim.cost(p)),cash(Sim.cost(q)),false)}
      ${row('Matchs',p.season.games,q.season.games)}${row('Essais',p.season.tries,q.season.tries)}
      ${row('Points',p.season.points,q.season.points)}</div>
      <div>${keys.map(k=>row(labels[k],skills(p)[k],skills(q)[k])).join('')}</div></div>`;
  }
  function compare(p){
    const list=Sim.all(s).concat(s.academy).filter(q=>q.id!==p.id);
    const score=q=>q.rating+100*Number(Positions.canPlay(q,p.pos))+10*(q.club===s.id);
    list.sort((a,b)=>score(b)-score(a));
    openModal('Comparer les joueurs',`<div class="sp-search"><input type="search" aria-label="Rechercher un autre joueur" placeholder="Nom, poste ou club" id="sp-find"><select aria-label="Deuxième joueur" id="sp-other" data-sp="other" data-id="${p.id}"></select></div><div id="sp-content"></div>`,true);
    const input=$('#sp-find'),options=$('#sp-other'),content=$('#sp-content');
    function matches(){
      const value=norm(input.value),results=list.filter(q=>!value||norm(q.name+' '+Positions.label(q)+' '+(s.teams[q.club]?.name||'')).includes(value)).slice(0,60);
      options.innerHTML=opt(Object.fromEntries(results.map(q=>[q.id,q.name+' · '+Positions.label(q)+' · '+q.rating])),results[0]?.id);
      content.innerHTML=results.length?compareContent(p,results[0]):empty('Aucun joueur trouvé.');
    }
    input.addEventListener('input',matches);matches();input.focus();
  }
  function refresh(p){
    const el=$('.dialog'),scroll=el?.scrollTop||0;
    save();render();modalPlayer(p.id);
    const d=$('.sp-train');if(d)d.open=true;
    if($('.dialog'))$('.dialog').scrollTop=scroll;
  }
  function action(act,d){
    if(!act.startsWith('sp-'))return false;
    const p=player(d.id);
    if(!p)return true;
    if(act==='sp-compare'){compare(p);return true;}
    if(!coachable(p))return true;
    if(act==='sp-switch'){
      const to=$('#sp-position')?.value;
      if(!Positions.targets(p).includes(to)||p.switchRole)return true;
      const total=duration(p,to);
      p.switchRole={to,total,left:total};refresh(p);
    }
    if(act==='sp-stop'){delete p.switchRole;refresh(p)}
    return true;
  }
  function change(el){
    const key=el.dataset?.sp;
    if(!key)return false;
    const p=player(el.dataset.id);
    if(!p)return true;
    if(key==='other'&&player(el.value))$('#sp-content').innerHTML=compareContent(p,player(el.value));
    if(key==='gym'&&coachable(p)&&Object.hasOwn(gyms,el.value)){
      if(el.value==='none')delete p.gym;else p.gym={type:el.value,n:0};
      refresh(p);
    }
    return true;
  }
  return {labels,init,year,week,trait,body,skills,growth,injury,side,profile,action,change,arrange,slots,strategy,defense,conquest,target};
})();
