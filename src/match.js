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
    offload:  {pack:-1,run:4, foot:0, ball:1, risk:2, load:1.075, kick:-.035}
  };
  const speeds = {
    low:{tempo:-1.6,cost:.72,fouls:-.042},
    normal:{tempo:0,cost:1,fouls:0},
    high:{tempo:2.5,cost:1.32,fouls:.074}
  };
  // À niveau équivalent, le large contourne le défi frontal, le jeu au pied
  // punit le large, les avants gardent le ballon face aux chasseurs.
  const counters={power:'kick',kick:'wide',wide:'power',balanced:'offload',offload:'power'};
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
  const positionCost = (p,i) => {
    if(p.pos===roles[i]) return 0;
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
    return {id:t.id,name:t.name,lineup,manual:!!t.manual,
      tactic:valid(plans,t.tactic)?t.tactic:'balanced',
      intensity:valid(speeds,t.intensity)?t.intensity:'normal',
      captain:t.captain??null,kicker:t.kicker??null,subs:0};
  }
  function start(home,away,seed,knockout=false){
    const stats={};
    for(const key of ['possession','territory','tackles','metres','turnovers','penalties',
      'scrums','scrumsWon','lineouts','lineoutsWon','yellow','red','conversions','kicks','drops']){
      stats[key]=['possession','territory'].includes(key)?[50,50]:[0,0];
    }
    const m={home:cloneTeam(home),away:cloneTeam(away),minute:0,done:false,winner:null,
      knockout:!!knockout,score:[0,0],tries:[0,0],stats,events:[],rng:seedNumber(seed),
      weather:'Sec',posTime:0,fieldTime:0,phases:0,shootout:null};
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
    t.lineup[outIndex]=on;t.lineup[inIndex]=off;
    if(t.captain===off.id)t.captain=on.id;
    if(t.kicker===off.id)t.kicker=on.pos===off.pos?on.id:null;
    t.subs++;
    note(m,m.minute,side,'sub',on,on.name+' remplace '+off.name+'.');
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
        if(!playable(on))continue;
        for(let i=0;i<15;i++){
          const off=t.lineup[i];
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
  // Les postes 1-8, les trois-quarts et la charnière contribuent différemment.
  function strength(t){
    let pack=0,run=0,foot=0,lead=0,missing=0;
    const plan=plans[t.tactic],speed=speeds[t.intensity];
    for(let i=0;i<15;i++){
      const p=t.lineup[i],here=playable(p);
      if(!here)missing++;
      const skill=here ? p.rating-positionCost(p,i)-.16*(100-p.energy) : 26;
      if(here && p.id===t.captain)lead=clamp((skill-56)*.055,.15,2);
      if(i<8)pack+=skill;
      else run+=skill;
      if(i===8||i===9||i===14)foot+=skill;
    }
    const bias=lead+speed.tempo-missing*.85;
    return {pack:pack/8+plan.pack+bias,run:run/7+plan.run+bias,foot:foot/3+plan.foot+bias,
      level:(pack+run)/15+bias,plan,speed};
  }
  function pick(m,t,weights){
    let total=0;
    for(let i=0;i<15;i++)if(playable(t.lineup[i]))total+=weights[i];
    let choice=random(m)*total;
    for(let i=0;i<15;i++){
      const p=t.lineup[i];
      if(playable(p) && (choice-=weights[i])<0)return p;
    }
    return null;
  }
  function kicker(t){
    let best=-Infinity,chosen=null;
    for(let i=0;i<15;i++){
      const p=t.lineup[i];
      if(!playable(p))continue;
      if(p.id===t.kicker)return p;
      const weight=p.rating+({FH:25,FB:14,SH:10,CE:6}[p.pos]||0);
      if(weight>best){chosen=p;best=weight;}
    }
    return chosen;
  }
  function goal(m,s,minute,type){
    const p=kicker(teamAt(m,s));
    if(!p)return;
    const bonus=type==='conversion'?0:type==='drop'?-.32:.04;
    const wind=m.weather==='Vent fort' ? .10:m.weather==='Pluie' ? .045:0;
    const accuracy=clamp(.758+(p.rating-75)*.006+bonus-wind-(100-p.energy)*.0011-
      (p.pos==='FH'||p.pos==='FB'?0:p.pos==='SH'||p.pos==='CE' ? .055:.17),.25,.95);
    const good=random(m)<accuracy;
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
  function phase(m,str,minute){
    const st=m.stats,wind=m.weather==='Vent fort',wet=m.weather==='Pluie';
    const home = m.knockout ? .65 : 2.3;
    const edge=(str[0].level-str[1].level+home)*.58+
      (str[0].pack-str[1].pack)*.42+str[0].plan.ball-str[1].plan.ball;
    const homeBall=clamp(.50+.006*edge,.29,.71);
    let s=random(m)<homeBall?0:1;
    let piece=random(m);
    const kind = piece<.32 ? 'scrums' : piece<(wet ? .99 : .94) ? 'lineouts' : null;
    let won=true;
    if(kind){
      st[kind][s]++;
      const gain=str[s].pack-str[1-s].pack;
      won=random(m)<clamp((kind==='scrums' ? .91:.86)+gain*.006-(wet ? .05:0),.57,.98);
      if(won)st[kind+'Won'][s]++;
      else {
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
    const counter=(counters[team.tactic]===enemy.tactic?1:0)-(counters[enemy.tactic]===team.tactic?1:0);
    const push=clamp(power*.35+pace*.46+(att.foot-def.foot)*.19+bias+counter*1.95,-29,29);
    const speed=att.speed.tempo;
    m.phases++;
    const ball=clamp(.68+random(m)*.22+att.plan.ball*.012,.57,.97);
    m.posTime+=s===0?ball:1-ball;
    const territory=clamp(.52+push*.006+att.plan.foot*.012+random(m)*.32,.22,.98);
    m.fieldTime+=s===0?territory:1-territory;
    st.possession[0]=Math.round(100*m.posTime/m.phases);st.possession[1]=100-st.possession[0];
    st.territory[0]=Math.round(100*m.fieldTime/m.phases);st.territory[1]=100-st.territory[0];
    st.tackles[d]+=Math.floor(4+random(m)*8+att.plan.ball*.33);
    st.tackles[s]+=Math.floor(1+random(m)*3);
    st.metres[s]+=Math.round(9+random(m)*23+push*.22+att.plan.run);
    st.metres[d]+=Math.floor(2+random(m)*7);
    const foul=random(m)<clamp(.63+def.speed.fouls+push*.004,.39,.83);
    if(foul){
      st.penalties[d]++;
      if(random(m)<.068)sanction(m,d,minute-1);
    }
    const rush=team.tactic==='offload',wide=team.tactic==='wide',pack=team.tactic==='power';
    const gap=m.score[d]-m.score[s],urgent=minute>=70&&gap>3;
    const preference=pack?power*.0019:wide?pace*.0021:0;
    const rainLoss=wet?(rush||wide ? .056 : pack ? -.008 : .019):0;
    const chance=clamp(.178+.0046*push+preference+(rush ? .032 : 0)-rainLoss+
      speed*.002+(kind&&!won ? .025:0)+(urgent ? .025:0),.037,.448);
    const action=random(m);
    if(action<chance){
      const scorer=pick(m,team,pack?choices.power:wide?choices.wide:choices.normal);
      if(!scorer)return;
      const finish=scorer.pos==='WG'||scorer.pos==='FB' ?
        [' gagne son duel dans le couloir et plonge en coin.',' conclut un décalage sur l’aile.',' aplatit derrière le dernier défenseur.']:
        !backs.includes(scorer.pos) ?
        [' s’arrache au ras du regroupement.',' enfonce le dernier rideau au contact.',' conclut une longue séquence des avants.']:
        [' traverse la défense sur un crochet.',' arrive lancé sur une passe après contact.',' profite d’un intervalle et file entre les poteaux.'];
      scorer.tries++;m.tries[s]++;st.metres[s]+=Math.floor(4+random(m)*24);
      note(m,minute-1,s,'try',scorer,'Essai ! '+scorer.name+finish[Math.floor(random(m)*finish.length)],5);
      goal(m,s,minute,'conversion');
      return;
    }
    const posts=clamp(.232+att.plan.kick+(wet ? .035:0)-(wind ? .028:0)+
      (urgent?-.13:minute>=70&&gap>0&&gap<=3 ? .10:0),.05,.48);
    if(foul&&action<chance+posts){goal(m,s,minute,'penalty');return;}
    if(!foul&&action<chance+((minute>=70&&gap>=0&&gap<=3) ? .16:.026)){
      goal(m,s,minute,'drop');return;
    }
    const loss=random(m)<.46+.055*att.plan.risk+(wet ? .064:0)-.003*push;
    if(loss)st.turnovers[d]++;
    if(random(m)<.40){
      const p=pick(m,teamAt(m,loss?d:s),loss?choices.foul:choices.wide);
      if(!p)return;
      if(loss)note(m,minute, d,'tackle',p,p.name+(random(m)<.5?' gratte le ballon au sol.':' récupère le ballon sur un gros plaquage.'));
      else note(m,minute,s,'break',p,p.name+(random(m)<.5?' franchit la ligne puis est repris dans les 22.':' trouve une brèche, la défense se replace.'));
    }
  }
  // Une exclusion temporaire dure dix minutes, même à cheval sur la pause.
  function returns(m,minute){
    for(let s=0;s<2;s++){
      const team=teamAt(m,s);
      for(let i=0;i<15;i++){
        const p=team.lineup[i];
        if(p?.yellowUntil && p.yellowUntil<=minute){
          note(m,p.yellowUntil,s,'return',p,p.name+' retrouve ses partenaires.');
          p.yellowUntil=0;
        }
      }
    }
  }
  function energy(m){
    for(let s=0;s<2;s++){
      const t=teamAt(m,s),cost=speeds[t.intensity].cost*plans[t.tactic].load;
      for(let i=0;i<15;i++){
        const p=t.lineup[i];
        if(!playable(p))continue;
        p.minutes+=5;
        const fatigue=(i<3?3.9:i<8?3.45:2.9)+Math.max(0,(p.age??28)-31)*.075;
        p.energy=clamp(Math.round((p.energy-fatigue*cost)*10)/10,0,100);
      }
    }
  }
  function shootout(m){
    const result=m.shootout=[0,0];
    for(let i=0;i<20;i++){
      for(let s=0;s<2;s++){
        const kickerRating=kicker(teamAt(m,s))?.rating??55;
        if(random(m)<clamp(.71+.006*(kickerRating-75),.36,.91))result[s]++;
      }
      if(i>=4&&result[0]!==result[1])break;
    }
    if(result[0]===result[1])result[random(m)<.5?0:1]++;
    m.winner=result[0]>result[1]?0:1;
    note(m,100,m.winner,'shootout',null,'Victoire aux tirs au but, '+result[0]+' à '+result[1]+'.');
  }
  function step(m){
    if(m.done)return m;
    rotation(m,0);rotation(m,1);
    energy(m);
    for(const offset of [2,5]){
      returns(m,m.minute+offset-1);
      const str=[strength(m.home),strength(m.away)];
      phase(m,str,m.minute+offset);
    }
    m.minute+=5;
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
  return {start,step,finish,sub,change,auto};
})();
