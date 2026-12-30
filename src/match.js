/*
 * Simulation par séquences de jeu. Tout l'état (y compris la suite aléatoire)
 * peut être sauvegardé en JSON entre deux périodes de cinq minutes.
 * Les compteurs sont des paires [domicile, extérieur].
 */
const Match = (() => {
  'use strict';
  const roles = 'PR HK PR LK LK BR BR BR SH FH WG CE CE WG FB'.split(' ');
  const backs = ['SH','FH','CE','WG','FB'];
  // Les bonus d'un plan ne s'appliquent qu'aux secteurs qu'il sollicite.
  // Les valeurs représentent des choix d'équilibrage du jeu.
  const plans = {
    balanced: {pack:0, run:0, foot:0, ball:0, risk:0, load:1,     kick:0},
    power:    {pack:3, run:-1,foot:-2,ball:1, risk:0, load:1.07,  kick:-.018},
    wide:     {pack:-1,run:4, foot:-1,ball:0, risk:1, load:1.015, kick:0},
    kick:     {pack:-1,run:-1,foot:6, ball:-2,risk:-1,load:.92,   kick:.054},
    offload:  {pack:-1,run:4, foot:0, ball:1, risk:2, load:1.075, kick:-.035},
    pick:     {pack:2, run:-2,foot:-2,ball:3,risk:-1,load:1.065,kick:-.033},
    maul:     {pack:4, run:-3,foot:0,ball:0,risk:-1,load:1.09,kick:-.069}
  };
  const speeds = {
    low:{tempo:-1.6,cost:.72,fouls:-.042},
    normal:{tempo:0,cost:1,fouls:0},
    high:{tempo:2.5,cost:1.32,fouls:.074}
  };
  // À niveau équivalent, le large contourne le défi frontal, le jeu au pied
  // punit le large, les avants gardent le ballon face aux chasseurs.
  const counters={power:'kick',kick:'wide',wide:'power',balanced:'offload',offload:'power',pick:'offload',maul:'kick'};
  const choices = {
    normal:[1,3,1,1,1,3,3,4,4,3,8,4,5,8,6],
    power: [4,9,4,3,3,6,6,8,3,1,3,2,2,3,2],
    wide:  [1,1,1,1,1,2,2,3,4,3,12,5,7,12,8],
    foul:  [5,4,5,3,3,4,4,4,2,1,1,2,2,1,1]
  };
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const teamAt = (m,s) => s===0 ? m.home : m.away;
  const playable = p => !!p && !p.red && !p.yellowUntil && !p.out;
  const valid = (table,key) => Object.prototype.hasOwnProperty.call(table,key);
  // Les postes sont figés au coup d'envoi. Une ancienne partie peut ne
  // connaître que previousPos, même après une nouvelle reconversion en club.
  const knows=(p,pos)=>p.pos===pos||p.previousPos===pos||!!p.secondary?.includes(pos);
  const kickingRole=p=>knows(p,'FH')?25:knows(p,'FB')?14:knows(p,'SH')?10:knows(p,'CE')?6:0;
  const positionCost = (p,i) => {
    if(knows(p,roles[i]))return 0;
    if(!p.secondary&&p.profil==='multi'&&i>=3&&backs.includes(p.pos)===(i>=8))return 2;
    if(p.pos==='PR'||p.pos==='HK'||i<3) return 17;
    if(backs.includes(p.pos)!==(i>=8)) return 16;
    return (i===8||i===9||p.pos==='SH'||p.pos==='FH') ? 9 : 5;
  };
  function random(m){
    let x=m.rng;
    x^=x<<13; x^=x>>>17; x^=x<<5;
    m.rng=x>>>0;
    return m.rng/4294967296;
  }
  function seedNumber(seed){
    let h=2166136261;
    for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);
    return (h>>>0)||137;
  }
  function cloneTeam(t){
    const lineup=t.lineup.slice(0,23).map(p=>p && ({
      ...p, energy:clamp(p.fitness??100,0,100), minutes:0, points:0, tries:0,
      yellowUntil:0, cautions:0, red:false, out:false
    }));
    return {id:t.id,name:t.name,lineup,manual:!!t.manual,rival:!!t.rival,strategy:{...t.strategy},
      tactic:valid(plans,t.tactic)?t.tactic:'balanced',
      intensity:valid(speeds,t.intensity)?t.intensity:'normal',
      openingCaptain:t.captain??null,captain:t.captain??null,kicker:t.kicker??null,subs:0};
  }
  function start(home,away,seed,knockout=false){
    const stats={};
    for(const key of ['possession','territory','tackles','metres','turnovers','penalties',
      'scrums','scrumsWon','lineouts','lineoutsWon','yellow','red','conversions','kicks','drops']){
      stats[key]=['possession','territory'].includes(key)?[50,50]:[0,0];
    }
    const m={home:cloneTeam(home),away:cloneTeam(away),minute:0,done:false,winner:null,
      knockout:!!knockout,score:[0,0],tries:[0,0],stats,events:[],rng:seedNumber(seed),
      weather:'Sec',posTime:0,fieldTime:0,phases:0,shootout:null,decisions:0};
    const r=random(m);
    m.weather=r<.16?'Pluie':r<.28?'Vent fort':r<.63?'Couvert':'Ensoleillé';
    return m;
  }
  function note(m,minute,side,type,p,text,points=0){
    if(points){
      m.score[side]+=points;
      if(p)p.points+=points;
    }
    m.events.push({minute,side,type,text,points,playerId:p?.id??null,score:m.score.slice()});
  }
  // Le fil désigne le voleur du ballon. Le bilan suit le camp qui perd
  // son lancer ou son introduction, et celui qui concède la pénalité.
  function recordLoss(m,kind,minute,side,fromPenalty=false){
    m.incidents??={lineouts:[],scrums:[],penalties:[]};
    const entry={minute,side};
    if(fromPenalty)entry.fromPenalty=true;
    m.incidents[kind].push(entry);
  }
  function change(m,side,tactic,intensity){
    if(m.done || (side!==0 && side!==1) || !valid(plans,tactic) || !valid(speeds,intensity))return false;
    const t=teamAt(m,side);
    t.tactic=tactic;t.intensity=intensity;
    return true;
  }
  function sub(m,side,outIndex,inIndex){
    if(m.done || (side!==0 && side!==1) || !Number.isInteger(outIndex) || !Number.isInteger(inIndex)
      || outIndex<0 || outIndex>14 || inIndex<15 || inIndex>22)return false;
    const t=teamAt(m,side),off=t.lineup[outIndex],on=t.lineup[inIndex];
    if(!playable(off) || !playable(on) || t.subs>=8)return false;
    // Un joueur entré puis sorti ne peut pas revenir du banc.
    off.out=true;
    on.cameOn=true;
    t.lineup[outIndex]=on;t.lineup[inIndex]=off;
    if(t.captain===off.id)t.captain=on.id;
    if(t.kicker===off.id)t.kicker=knows(on,roles[outIndex])?on.id:null;
    t.subs++;
    note(m,m.minute,side,'sub',on,on.name+' remplace '+off.name+'.');
    if(side===0&&t.sendoff)Heritage.captain(m);
    return true;
  }
  function auto(m,side){
    if(side===0 || side===1)teamAt(m,side).manual=false;
    return m;
  }
  function rotation(m,side){
    const t=teamAt(m,side);
    if(t.manual || m.minute<50 || m.minute>75)return;
    const count=m.minute===60?2:1;
    for(let n=0;n<count;n++){
      let iOut=-1,iIn=-1,best=0;
      for(let j=15;j<t.lineup.length;j++){
        const on=t.lineup[j];
        if(!playable(on)||t.strategy?.changes?.some(r=>!r.done&&r.sub===on.id))continue;
        for(let i=0;i<15;i++){
          const off=t.lineup[i];
          if(t.strategy?.changes?.some(r=>!r.done&&r.out===off.id))continue;
          if(!playable(off)||off.minutes<40||positionCost(on,i)>5)continue;
          const weight=(on.energy-off.energy)*.48+(on.rating-off.rating)*.5+
            positionCost(off,i)-positionCost(on,i)-(off.id===t.kicker?9:0);
          if(weight>best){best=weight;iOut=i;iIn=j;}
        }
      }
      if(iOut<0)break;
      sub(m,side,iOut,iIn);
    }
  }
  const jumpTargets={short:3,middle:4,deep:7};
  const routine=t=>t.strategy?.call?Direct.routine(t):null;
  function announce(m,minute,side,call){
    call.c.used++;
    note(m,minute,side,'combo',call.jumper,'« '+call.c.name+' » · '+call.decoy.name+' attire le contre, '+call.jumper.name+' monte au saut. Sortie prévue vers '+call.finisher.name+'.');
  }
  function jumper(t){
    const called=routine(t);
    if(called)return called.jumper;
    const pick=t.lineup[jumpTargets[t.strategy?.target]];
    if(playable(pick))return pick;
    let best=null,weight=-1;
    for(let i=3;i<8;i++){
      const p=t.lineup[i];
      if(!playable(p))continue;
      const lift=(p.skills?.jump??p.rating)-.16*(100-p.energy);
      if(lift>weight){weight=lift;best=p}
    }
    return best;
  }
  // Chaque secteur tire sa valeur des joueurs encore actifs. Les aptitudes
  // sont pondérées par le poste, la fatigue et la consigne collective.
  function strength(t,m){
    let pack=0,run=0,foot=0,lead=0,missing=0,scrum=0,def=0,ruck=0,discipline=0,passing=0;
    const plan=plans[t.tactic],speed=speeds[t.intensity];
    const instructions=t.strategy||{},chase=m.minute>=60&&Math.abs(m.score[0]-m.score[1])<=7;
    const blitz=instructions.defense==='blitz';
    for(let i=0;i<15;i++){
      const p=t.lineup[i],here=playable(p);
      if(!here)missing++;
      const v=here?p.skills:null;
      const skill=here ? p.rating-positionCost(p,i)-.16*(100-p.energy)+
        (chase?((v?.nerve??p.rating)-p.rating)*.12:0)+
        (p.feature==='ice'&&chase?5:p.feature==='sub'&&p.cameOn?6:0):26;
      const diff=here?skill-p.rating:0;
      if(here&&p.id===t.captain)lead=clamp(((v?.leadership??skill)-56)*.06,.15,2.4)+(p.feature==='lead'?.85:0);
      if(i<8){
        // Les avants participent aussi aux passes après contact. Leur
        // accélération et leurs appuis comptent sur les départs au ras.
        pack+=v?.power!==undefined?.30*skill+.70*diff+.34*v.power+.26*v.ruck+
          .06*(v.burst??p.rating)+.04*(v.agility??p.rating):skill;
        passing+=.2*(v?.pass!==undefined?.7*v.pass+.3*v.vision+diff:skill);
        scrum+=(v?.scrum!==undefined?.66*v.scrum+.34*v.power+diff:skill)*(i<3?2:1);
        ruck+=v?v.ruck+diff:skill;
      }else{
        run+=v?.pace!==undefined?.32*skill+.68*diff+.20*v.pace+.18*v.burst+.15*v.agility+.15*v.pass:skill;
        passing+=v?.vision!==undefined?.55*v.pass+.45*v.vision+diff:skill;
      }
      if(i===8||i===9||i===14)foot+=v?.kick!==undefined?.72*v.kick+.28*v.vision+diff:skill;
      def+=v?.tackle!==undefined?.67*v.tackle+.18*v.vision+.15*v.power+diff:skill;
      discipline+=v?.discipline??skill;
    }
    const prepared=typeof Training!=='undefined'&&t.strategy?.prepared?Training.bonus(t,m):0;
    const aura=typeof Generations!=='undefined'?Generations.influence(t):0;
    const bias=lead+speed.tempo-missing*.85+prepared+aura;
    const jump=jumper(t),hook=t.lineup[1];
    const throwing=playable(hook)?(hook.skills?.jump??hook.rating)-.14*(100-hook.energy):26;
    const catchBall=jump?(jump.skills?.jump??jump.rating)-.14*(100-jump.energy):26;
    const targetRisk=instructions.target==='short'?4:instructions.target==='deep'?-5:0;
    const lineout=.4*throwing+.6*catchBall+bias+(instructions.conquest==='contest'?4:0)+(routine(t)?.lift??targetRisk);
    const values={pack:pack/8+plan.pack+bias,run:run/7+plan.run+bias,foot:foot/3+plan.foot+bias,
      scrum:scrum/11+bias+(instructions.conquest==='scrum'?5:0),lineout,
      def:def/15+bias+(blitz?1.8:0),ruck:ruck/8+bias,passing:passing/(7+8*.2)+bias,
      fouls:speed.fouls+(blitz?.07:0)+clamp((73-discipline/15)*.003,-.06,.08),
      level:(pack+run)/15+bias,plan,speed};
    return t.cover?Direct.adjust(t,values):values;
  }
  function wall(defense,tactic){
    const close=['maul','pick','power'].includes(tactic);
    if(defense==='tight')return close?4:-2;
    if(defense==='reverse')return tactic==='offload'?4:tactic==='kick'?-3:0;
    if(defense==='blitz')return tactic==='kick'?-4:tactic==='pick'?2:0;
    if(defense==='press')return tactic==='kick'||tactic==='balanced'?3:close?-2:0;
    return tactic==='wide'?3:close?-1:0;
  }
  function pick(m,t,weights){
    let total=0;
    const weight=(p,i)=>weights[i]*(weights===choices.foul?
      clamp(1+(75-(p.skills?.discipline??75))*.023,.36,1.9):
      clamp(1+((weights===choices.power?p.skills?.power:p.skills?.pace)??p.rating)*.01-.75,.45,1.5));
    for(let i=0;i<15;i++)if(playable(t.lineup[i]))total+=weight(t.lineup[i],i);
    let choice=random(m)*total;
    for(let i=0;i<15;i++){
      const p=t.lineup[i];
      if(playable(p) && (choice-=weight(p,i))<0)return p;
    }
    return null;
  }
  function kicker(t){
    let best=-Infinity,chosen=null;
    for(let i=0;i<15;i++){
      const p=t.lineup[i];
      if(!playable(p))continue;
      if(p.id===t.kicker)return p;
      const weight=p.skills?.kick??(p.rating+kickingRole(p));
      if(weight>best){chosen=p;best=weight;}
    }
    return chosen;
  }
  function accuracy(m,p,type,distance=34){
    if(!p)return 0;
    const bonus=type==='conversion'?0:type==='drop'?-.32:.04;
    const wind=m.weather==='Vent fort' ? .12:m.weather==='Pluie' ? .045:0;
    const pressure=m.minute>=65&&Math.abs(m.score[0]-m.score[1])<=3;
    const precision=p.skills?.kick??p.rating,nerve=p.skills?.nerve??p.rating,role=kickingRole(p);
    return clamp(.735+(precision-75)*.007+(nerve-75)*(pressure?.004:.001)+
      bonus-wind-(100-p.energy)*.0011+(34-distance)*.012-
      (role>=14?0:role ? .03:.09),.12,.97);
  }
  function goal(m,s,minute,type,distance){
    const p=kicker(teamAt(m,s));
    if(!p)return;
    const good=random(m)<accuracy(m,p,type,distance);
    const name=type==='conversion'?'Transformation':type==='drop'?'Tentative de drop':'Pénalité';
    if(!good){
      note(m,minute,s,'miss',p,name+' manquée par '+p.name+'.');
      return;
    }
    m.stats[type==='conversion'?'conversions':type==='drop'?'drops':'kicks'][s]++;
    note(m,minute,s,type,p,p.name+(type==='conversion'?' transforme l’essai.':
      type==='drop'?' réussit un drop face aux perches.':' passe la pénalité.'),type==='conversion'?2:3);
  }
  function sanction(m,s,minute){
    const p=pick(m,teamAt(m,s),choices.foul);
    if(!p)return;
    if(random(m)<.06 || p.cautions){
      p.red=true;m.stats.red[s]++;
      note(m,minute,s,'red',p,p.name+(p.cautions?' est exclu après un second jaune.':' voit rouge pour un plaquage haut.'));
    }else{
      p.cautions++;p.yellowUntil=minute+10;m.stats.yellow[s]++;
      note(m,minute,s,'yellow',p,p.name+' écope de dix minutes pour '+(random(m)<.5?'un hors-jeu répété.':'une faute dans le ruck.'));
    }
  }
  // En direct, la simulation s'interrompt avant une pénalité décisive.
  // La décision contient les chances annoncées pour conserver exactement
  // la même situation après sauvegarde. Aucun tirage avant le choix.
  function penaltyOptions(m,s,minute,distance,str){
    const team=teamAt(m,s),att=str[s],def=str[1-s],wet=m.weather==='Pluie',wind=m.weather==='Vent fort';
    const p=kicker(team),drive=team.strategy?.conquest==='drive';
    const field=(34-distance)*.004;
    const touch=clamp(.84+(att.lineout-def.lineout)*.007+(att.foot-75)*.003-(wind?.11:wet?.045:0),.48,.97);
    const scrum=clamp(.91+(att.scrum-def.scrum)*.008-(wet?.035:0),.54,.99);
    const call=routine(team);
    const maul=(drive?.065:0)+(team.tactic==='maul'?.035:0)+(call?call.edge*.009:team.strategy?.target==='deep'?.05:team.strategy?.target==='short'?-.04:0);
    const chances={
      posts:accuracy(m,p,'penalty',distance),
      touch:touch*clamp(.34+(att.pack-def.def)*.008+maul+field,.10,.65),
      scrum:scrum*clamp(.22+(att.scrum-def.scrum)*.009+field*1.6,.06,.55),
      tap:clamp(.22+(att.run+att.passing-2*def.def)*.004+field*2-(wet?.075:0),.04,.55)
    };
    const gap=m.score[1-s]-m.score[s];
    const recommend=minute>=70&&gap>3||chances.posts<.52||team.tactic==='maul'?
      ['touch','scrum','tap'].sort((a,b)=>chances[b]-chances[a])[0]:'posts';
    return {s,minute,distance,kicker:p?.name||'Buteur',chances,touch,scrum,recommend};
  }
  function resolvePenalty(m,d,choice){
    const {s,minute,distance,chances}=d,t=teamAt(m,s),st=m.stats;
    if(choice==='posts'){
      goal(m,s,minute,'penalty',distance);return;
    }
    let opportunity=chances[choice];
    const call=choice==='touch'&&routine(t);
    if(call)announce(m,minute,s,call);
    if(choice!=='tap'){
      const touch=choice==='touch',stat=touch?'lineouts':'scrums',target=touch?jumper(t):t.lineup[1];
      st[stat][s]++;
      if(random(m)>=d[choice]){
        recordLoss(m,stat,minute,s,true);
        note(m,minute,1-s,touch?'lineout':'scrum',null,touch?'La défense vole le ballon sur la pénaltouche.':'Les avants renversent la mêlée choisie sur pénalité.');
        return;
      }
      opportunity/=d[choice];st[stat+'Won'][s]++;
      note(m,minute,s,touch?'lineout':'scrum',target,touch?(target?.name||'Le sauteur')+' capte le ballon en touche.'+(call&&call.c.release!=='maul'?' Le ballon sort vite.':' Le maul avance.'):'La mêlée avance et libère le ballon.');
    }else note(m,minute,s,'tap',null,'Pénalité jouée rapidement à la main.');
    if(random(m)>=opportunity){
      st.turnovers[1-s]++;
      note(m,minute,1-s,'tackle',null,'La défense résiste et récupère le ballon.');
      return;
    }
    const scorer=call?call.finisher:pick(m,t,choice==='tap'?choices.wide:choices.power);
    if(!scorer)return;
    scorer.tries++;m.tries[s]++;st.metres[s]+=Math.max(3,distance-5);
    note(m,minute,s,'try',scorer,'Essai de '+scorer.name+' sur la combinaison choisie !',5);
    goal(m,s,minute,'conversion');
  }
  // La recherche d’un 50:22 n’est proposée que sur une sortie de camp.
  // Un premier essai attire l’arrière adverse en couverture du couloir.
  function fifty(m,s,minute){
    const t=teamAt(m,s),opponent=teamAt(m,1-s);
    if(!t.strategy?.fifty||random(m)>.145)return null;
    const p=[t.lineup[9],t.lineup[14],t.lineup[8]].find(playable);
    if(!p)return null;
    const back=opponent.lineup[14],cover=playable(back)?(back.skills?.vision??back.rating):42;
    const precision=.68*(p.skills?.kick??p.rating)+.32*(p.skills?.vision??p.rating);
    const success=random(m)<clamp(.40+(precision-cover)*.009-(t.fiftyWatched?.13:0)
      -(m.weather==='Vent fort'?.12:0)-(100-p.energy)*.0015,.08,.68);
    (m.stats.fifty??=[0,0])[s]++;
    m.stats.fiftyWon??=[0,0];
    if(success)m.stats.fiftyWon[s]++;
    note(m,minute,s,'fifty',p,p.name+(success?
      ' trouve le 50:22 ! Depuis son camp, le ballon rebondit avant la touche dans les 22. Lancer conservé.':
      ' cherche le 50:22. Le fond du terrain est couvert, la défense récupère.'));
    t.fiftyWatched=true;
    return success;
  }
  function phase(m,str,minute,interactive){
    const st=m.stats,wind=m.weather==='Vent fort',wet=m.weather==='Pluie';
    const home = m.neutral ? 0 : m.knockout ? .65 : 2.3;
    const edge=(str[0].level-str[1].level+home)*.58+
      (str[0].pack-str[1].pack)*.42+str[0].plan.ball-str[1].plan.ball;
    const homeBall=clamp(.50+.006*edge,.29,.71);
    let s=random(m)<homeBall?0:1;
    const attempt=fifty(m,s,minute-1);
    if(attempt===false)s=1-s;
    const piece=random(m);
    const kind = attempt===true?'lineouts':attempt===false?null:piece<.32 ? 'scrums' : piece<(wet ? .99 : .94) ? 'lineouts' : null;
    const call=kind==='lineouts'&&routine(teamAt(m,s));
    if(call)announce(m,minute-1,s,call);
    let won=true;
    if(kind){
      st[kind][s]++;
      const sector=kind==='scrums'?'scrum':'lineout';
      const gain=str[s][sector]-str[1-s][sector];
      won=random(m)<clamp((kind==='scrums' ? .91:.86)+gain*.006-(wet ? .05:0),.57,.98);
      if(won)st[kind+'Won'][s]++;
      else {
        recordLoss(m,kind,minute-1,s);
        s=1-s;
        const p=pick(m,teamAt(m,s),choices.power);
        if(p)note(m,minute-1,s,kind==='scrums'?'scrum':'lineout',p,
          kind==='scrums'?'Le pack gagne la mêlée sur introduction adverse.':'Ballon volé en touche, belle lecture du saut adverse.');
      }
    }
    const d=1-s,att=str[s],def=str[d],team=teamAt(m,s);
    const bias=s===0?home:-home;
    const power=att.pack-def.pack,pace=att.run-def.run;
    const enemy=teamAt(m,d);
    // Contester le ruck ralentit la sortie adverse et aide à récupérer le
    // ballon. Le défenseur s'expose en revanche au sifflet de l'arbitre.
    // Les anciennes parties conservent la valeur neutre, sans tirage en plus.
    const pressure=enemy.strategy?.discipline==='safe'?-1:enemy.strategy?.discipline==='hunt'?1:0;
    const counter=(counters[team.tactic]===enemy.tactic?1:0)-(counters[enemy.tactic]===team.tactic?1:0);
    const kick=team.tactic==='kick',close=['maul','pick','power'].includes(team.tactic);
    const drive=kind==='lineouts'&&team.strategy?.conquest==='drive';
    const deep=kind==='lineouts'&&!call&&team.strategy?.target==='deep';
    const space=team.fiftyWatched&&['wide','offload'].includes(team.tactic)?3:0;
    const platform=(attempt&&won?7:0)+(won&&call?call.edge:0)+space;
    const weather=wet?(kick?2:close?1.5:-1.5):wind&&kick?-3:0;
    const push=clamp(power*.30+pace*.37+(att.foot-def.foot)*.15+(att.level-def.def)*.18+
      bias+counter*1.95-wall(enemy.strategy?.defense,team.tactic)+weather+(drive?2:0)+(deep?1:0)+platform-1.5*pressure,-29,29);
    const speed=att.speed.tempo;
    m.phases++;
    const ball=clamp(.68+random(m)*.22+att.plan.ball*.012,.57,.97);
    m.posTime+=s===0?ball:1-ball;
    const territory=attempt&&won?.89:clamp(.52+push*.006+att.plan.foot*.012+random(m)*.32,.22,.98);
    m.fieldTime+=s===0?territory:1-territory;
    st.possession[0]=Math.round(100*m.posTime/m.phases);st.possession[1]=100-st.possession[0];
    st.territory[0]=Math.round(100*m.fieldTime/m.phases);st.territory[1]=100-st.territory[0];
    st.tackles[d]+=Math.floor(4+random(m)*8+att.plan.ball*.33);
    st.tackles[s]+=Math.floor(1+random(m)*3);
    st.metres[s]+=Math.round(9+random(m)*23+push*.22+att.plan.run);
    st.metres[d]+=Math.floor(2+random(m)*7);
    const foul=random(m)<clamp(.63+def.fouls+push*.004+.105*pressure,.39,.83);
    if(foul){
      st.penalties[d]++;
      recordLoss(m,'penalties',minute-1,d);
      if(random(m)<.068)sanction(m,d,minute-1);
    }
    const rush=team.tactic==='offload',wide=team.tactic==='wide',pack=close;
    const gap=m.score[d]-m.score[s],urgent=minute>=70&&gap>3;
    const preference=team.tactic==='maul'?(kind==='lineouts'?.051:-.048):team.tactic==='pick'?
      .0025*(att.ruck-def.ruck):pack?power*.0019:wide?pace*.0021:0;
    const rainLoss=wet?(rush||wide ? .056 : pack ? -.008 : .019):0;
    const chance=clamp(.178+.0046*push+preference+(rush ? .032 : 0)-rainLoss+
      speed*.002+(kind&&!won ? .025:0)+(urgent ? .025:0),.037,.448);
    const action=random(m);
    if(action<chance){
      const scorer=call&&won&&playable(call.finisher)?call.finisher:pick(m,team,pack?choices.power:wide?choices.wide:choices.normal);
      if(!scorer)return;
      const spot=roles[team.lineup.indexOf(scorer)];
      const finish=spot==='WG'||spot==='FB' ?
        [' gagne son duel dans le couloir et plonge en coin.',' conclut un décalage sur l’aile.',' aplatit derrière le dernier défenseur.']:
        !backs.includes(spot) ?
        [' s’arrache au ras du regroupement.',' enfonce le dernier rideau au contact.',' conclut une longue séquence des avants.']:
        [' traverse la défense sur un crochet.',' arrive lancé sur une passe après contact.',' profite d’un intervalle et file entre les poteaux.'];
      scorer.tries++;m.tries[s]++;st.metres[s]+=Math.floor(4+random(m)*24);
      note(m,minute-1,s,'try',scorer,'Essai ! '+scorer.name+finish[Math.floor(random(m)*finish.length)],5);
      goal(m,s,minute,'conversion');
      return;
    }
    const posts=clamp(.232+att.plan.kick+(wet ? .035:0)-(wind ? .028:0)+
      (urgent?-.13:minute>=70&&gap>0&&gap<=3 ? .10:0),.05,.48);
    if(foul&&action<chance+posts){
      const keyKick=team.watchPenalty&&minute>=60&&Math.abs(gap)<=7;
      const canAsk=interactive&&minute>=10&&minute%5===0&&(keyKick||team.manual&&
        ((m.decisions||0)<1||((m.decisions||0)<2&&minute>=55&&minute-(m.lastDecision||0)>=15)||
          ((m.decisions||0)<3&&minute>=75&&Math.abs(gap)<=7)));
      if(canAsk){
        const distance=boundDistance(territory);
        m.decision=penaltyOptions(m,s,minute,distance,str);
        m.decisions=(m.decisions||0)+1;m.lastDecision=minute;
      }else if(team.rival&&(minute>=70&&gap>3||team.tactic==='maul'&&(gap>3||minute<60&&gap<=0))){
        // À la recherche d'un essai, le banc choisit parmi les combinaisons
        // possibles selon les chances de réussite de la conquête.
        const d=penaltyOptions(m,s,minute,boundDistance(territory),str);
        resolvePenalty(m,d,d.recommend);
      }else goal(m,s,minute,'penalty');
      return;
    }
    if(!foul&&action<chance+((minute>=70&&gap>=0&&gap<=3) ? .16:.026)){
      goal(m,s,minute,'drop');return;
    }
    const loss=random(m)<.46+.055*att.plan.risk+(wet ? .064:0)-.003*push+.003*(def.ruck-att.ruck)-.002*(att.passing-72)+.10*pressure;
    if(loss)st.turnovers[d]++;
    if(random(m)<.40){
      const p=pick(m,teamAt(m,loss?d:s),loss?choices.foul:choices.wide);
      if(!p)return;
      if(loss)note(m,minute, d,'tackle',p,p.name+(random(m)<.5?' gratte le ballon au sol.':' récupère le ballon sur un gros plaquage.'));
      else note(m,minute,s,'break',p,p.name+(random(m)<.5?' franchit la ligne puis est repris dans les 22.':' trouve une brèche, la défense se replace.'));
    }
  }
  const boundDistance=territory=>Math.round(clamp(76-62*territory,16,49));
  // Une exclusion temporaire dure dix minutes, même à cheval sur la pause.
  function returns(m,minute){
    for(let s=0;s<2;s++){
      const team=teamAt(m,s);
      for(let i=0;i<15;i++){
        const p=team.lineup[i];
        if(p?.yellowUntil && p.yellowUntil<=minute){
          note(m,p.yellowUntil,s,'return',p,p.name+' retrouve ses partenaires.');
          if(team.cover?.id===p.id)delete team.cover;
          p.yellowUntil=0;
        }
      }
    }
  }
  function energy(m){
    if(typeof Training!=='undefined')Training.minutes(m);
    for(let s=0;s<2;s++){
      const t=teamAt(m,s),cost=speeds[t.intensity].cost*plans[t.tactic].load;
      for(let i=0;i<15;i++){
        const p=t.lineup[i];
        if(!playable(p))continue;
        p.minutes+=5;
        const fatigue=(i<3?3.9:i<8?3.45:2.9)+Math.max(0,(p.age??28)-31)*.075+
          (73-(p.skills?.stamina??73))*.015+(t.strategy?.defense==='blitz'?.24:0);
        p.energy=clamp(Math.round((p.energy-fatigue*cost)*10)/10,0,100);
      }
    }
  }
  function shootout(m){
    const result=m.shootout=[0,0];
    for(let i=0;i<20;i++){
      for(let s=0;s<2;s++){
        const k=kicker(teamAt(m,s));
        const kickerRating=k?.skills?(.55*k.skills.kick+.45*k.skills.nerve):(k?.rating??55);
        if(random(m)<clamp(.71+.006*(kickerRating-75),.36,.91))result[s]++;
      }
      if(i>=4&&result[0]!==result[1])break;
    }
    if(result[0]===result[1])result[random(m)<.5?0:1]++;
    m.winner=result[0]>result[1]?0:1;
    note(m,100,m.winner,'shootout',null,'Victoire aux tirs au but, '+result[0]+' à '+result[1]+'.');
  }
  function decide(m,choice){
    if(!m.decision||m.done||!valid(m.decision.chances,choice))return false;
    resolvePenalty(m,m.decision,choice);m.decision=null;
    finishPeriod(m);
    return true;
  }
  function step(m,interactive=false){
    if(m.done)return m;
    if(m.decision){
      if(!interactive)decide(m,m.decision.recommend);
      return m;
    }
    if(typeof MatchPlan!=='undefined'){
      MatchPlan.check(m,interactive);
      if(m.suggestion)return m;
    }
    if(typeof Rival!=='undefined')for(let side=0;side<2;side++){
      const message=Rival.adapt(m,side);
      if(message)note(m,m.minute,side,'tactic',null,message);
    }
    rotation(m,0);rotation(m,1);
    energy(m);
    for(const offset of [2,5]){
      returns(m,m.minute+offset-1);
      const str=[strength(m.home,m),strength(m.away,m)];
      phase(m,str,m.minute+offset,interactive);
    }
    m.minute+=5;
    if(!m.decision)finishPeriod(m);
    if(typeof MatchPlan!=='undefined'&&interactive)MatchPlan.check(m,true);
    return m;
  }
  function finishPeriod(m){
    if(m.minute===80 && m.knockout && m.score[0]===m.score[1]){
      note(m,80,0,'extra',null,'Égalité au terme du temps réglementaire. Deux périodes de dix minutes.');
    }else if(m.minute===80||m.minute===100){
      m.done=true;
      m.winner=m.score[0]>m.score[1]?0:m.score[1]>m.score[0]?1:-1;
      if(m.winner===-1 && m.knockout)shootout(m);
    }
    return m;
  }
  function finish(m){
    while(!m.done)step(m);
    return m;
  }
  return {start,step,finish,sub,change,auto,decide,positionCost};
})();
