/* Plan de jeu des clubs non dirigés. La prévision et la simulation utilisent les
   mêmes critères et ne consomment aucun tirage de la carrière. */
const Rival=(()=>{
  'use strict';
  const forward=k=>k==='PR'||k==='HK'||k==='LK'||k==='BR';
  const close=k=>k==='power'||k==='pick'||k==='maul';
  const styles=['wide','power','kick','offload','maul','pick','balanced'];
  const response={
    wide:'Gardez une défense glissée et cherchez les espaces dans le dos des ailiers au pied.',
    power:'Resserrez la défense près des rucks. Dès la récupération, écartez le jeu avant le replacement du pack.',
    kick:'Prévoyez un arrière frais pour les relances et conservez le ballon au près.',
    offload:'La défense inversée peut couper les passes après contact. Sécurisez les soutiens à la perte du ballon.',
    maul:'Contestez leurs lancers en touche et évitez les fautes qui leur offriraient une pénaltouche.',
    pick:'Resserrez la défense autour des rucks. Renouvelez votre première ligne en seconde période.',
    balanced:'Mettez leur ouvreur sous pression. Gardez une option au pied si leur ligne défensive monte vite.'
  };
  const names={pack:'Puissance',set:'Mêlée',air:'Touche',pace:'Vitesse',foot:'Pied',pass:'Création'};
  // Signature stable du club et de l'entraîneur en poste, indépendante du classement.
  function identity(team){
    let h=0;
    for(const c of team.id+'|'+(team.boss||''))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
    return {favourite:styles[h%styles.length],bold:(h>>>5)%5,market:team.market?.style};
  }
  // Un seul parcours du calendrier par semaine pour toutes les équipes.
  const calendars=new WeakMap();
  function calendar(world){
    let cache=calendars.get(world.cal);
    if(cache?.week===world.week)return cache;
    const schedule=new Map();
    for(const f of Rules.matches(world)){
      if(f.week<world.week-1||f.week>world.week+2)continue;
      for(const id of [f.home,f.away]){
        if(!schedule.has(id))schedule.set(id,[]);
        schedule.get(id)[f.week-world.week+1]=f;
      }
    }
    cache={week:world.week,schedule};calendars.set(world.cal,cache);
    return cache;
  }
  const knockout=f=>!!f&&(f.ko??f.stage!=='Saison régulière');
  function stakes(world,id,other,fixture){
    const t=world.teams[id],foe=world.teams[other];
    // Lors d'une consultation lointaine, la compétition et l'enchaînement prévus
    // sont déjà connus, mais les blessures et la fatigue peuvent évoluer.
    let games=calendar(world).schedule.get(id)||[];
    if(fixture&&fixture.week!==world.week){
      games=[];
      for(const f of Sim.fixtures(world,id))if(Math.abs(f.week-fixture.week)<=2)games[f.week-fixture.week+1]=f;
    }
    const current=fixture||games[1],decisive=knockout(current);
    const congested=!!games[2]&&!!(games[0]||games[3]);
    const ahead=knockout(games[2]);
    const margin=(t.power||70)-(foe.power||70);
    const rest=decisive?0:ahead||congested&&margin>=6?2:congested||margin>=8||current?.friendly?1:0;
    return {decisive,congested,ahead,rest,margin};
  }
  const priority=p=>p.rating+(p.form-6.5)*1.5+(p.fitness-100)*.22+((p.morale??70)-70)/18;
  // Réserver d'abord les spécialistes. En cas de pénurie, le second poste et
  // la polyvalence permettent d'éviter de placer un trois-quarts dans le pack.
  function take(pool,roles){
    const lineup=Positions.assign(pool,roles);
    for(const p of lineup)if(p)pool.splice(pool.indexOf(p),1);
    for(let i=0;i<roles.length;i++)if(!lineup[i]){
      const pos=roles[i];
      let best=-1,score=-Infinity;
      for(let j=0;j<pool.length;j++){
        const p=pool[j],same=forward(pos)===forward(p.pos);
        const suitability=(same?22:0)-
          ((p.pos==='PR'||p.pos==='HK')&&pos!=='HK'&&pos!=='PR'?9:0)-j*.4;
        if(suitability>score){best=j;score=suitability}
      }
      if(best>=0)lineup[i]=pool.splice(best,1)[0];
    }
    return lineup;
  }
  function chart(xv){
    const a=xv.map(p=>p?Sport.skills(p):null);
    const mean=(indexes,f)=>indexes.reduce((sum,i)=>sum+(a[i]?f(a[i])-.12*(100-xv[i].fitness):45),0)/indexes.length;
    return {
      pack:mean([0,1,2,3,4,5,6,7],v=>.6*v.power+.4*v.ruck),
      set:mean([0,1,2],v=>.7*v.scrum+.3*v.power),
      air:mean([1,3,4],v=>v.jump),
      pace:mean([10,11,12,13,14],v=>.45*v.pace+.35*v.burst+.2*v.agility),
      foot:mean([8,9,14],v=>.8*v.kick+.2*v.vision),
      pass:mean([8,9,11,12],v=>.6*v.pass+.4*v.vision)
    };
  }
  const bestKey=obj=>Object.keys(obj).reduce((a,b)=>obj[b]>obj[a]?b:a);
  function orders(own,opp,style,context){
    const edge={};
    for(const k in own)edge[k]=own[k]-opp[k];
    const power=(edge.pack+edge.set)/2, outside=(edge.pace+edge.pass)/2;
    const scores={
      wide:edge.pace*.8+edge.pass*.2, power, kick:edge.foot,
      maul:edge.air*.62+edge.pack*.38, pick:edge.pack,
      offload:edge.pass*.65+edge.pace*.35, balanced:(power+outside+edge.foot)/3+1.6
    };
    scores[style.favourite]+=3.4;
    // L'effectif construit au fil du mercato encourage les choix du banc.
    if(style.market===1){scores.power+=1.3;scores.maul+=1.3}
    if(style.market===2)scores.balanced+=1;
    if(style.market===3){scores.wide+=1.3;scores.offload+=1.3}
    if(context.decisive)scores.kick+=.7;
    const tactic=bestKey(scores);
    const defense=power<outside-3?'tight':edge.foot<outside-4?'press':
      edge.pass<edge.pace-2?'reverse':style.bold>=3&&edge.foot>0?'blitz':'slide';
    const conquest=tactic==='maul'?'drive':edge.air<edge.set-3?'contest':
      close(tactic)||edge.set>edge.air+3?'scrum':'balanced';
    const target=conquest==='contest'||edge.air<-3?'short':'best';
    return {tactic,defense,conquest,target};
  }
  function plan(world,id,by,opponentId,fixture){
    const team=world.teams[id];
    if(!team||!world.teams[opponentId])return null;
    const pool=by[id]?.filter(p=>!p.injury);
    if(!pool||pool.length<23)return null;
    const style=identity(team),context=stakes(world,id,opponentId,fixture);
    const {rest,decisive}=context;
    const workload=new Map();
    for(const p of pool){
      const development=p.age<=23&&p.season.minutes<500?(style.market===0?3.5:2.3):0;
      const freshness=(p.fitness-100)*.19;
      workload.set(p,priority(p)+rest*(development+freshness)+
        (decisive?.08*(Sport.skills(p).nerve-70):0));
    }
    pool.sort((a,b)=>workload.get(b)-workload.get(a));
    const xv=take(pool,KIT.slice(0,15));
    // Le staff étudie les joueurs disponibles, sans lire les consignes du manager.
    const likely=(by[opponentId]||[]).filter(p=>!p.injury).sort((a,b)=>priority(b)-priority(a));
    const metrics=chart(xv),rival=chart(take(likely,KIT.slice(0,15)));
    const {tactic,defense,conquest,target}=orders(metrics,rival,style,context);
    const depth=pool.reduce((a,p)=>a+Number(forward(p.pos)),0);
    const count=close(tactic)&&depth>=6?depth>=7&&style.bold>=3&&tactic==='maul'&&decisive?7:6:5;
    const benchSlots={5:'HK PR PR LK BR SH FH CE',6:'HK PR PR LK BR BR SH FH',7:'HK PR PR LK LK BR BR SH'};
    for(const p of pool)workload.set(p,priority(p)+(Sport.trait(p)==='Super-sub'?3:0));
    pool.sort((a,b)=>workload.get(b)-workload.get(a));
    const bench=take(pool,benchSlots[count].split(' '));
    const line=xv.concat(bench),ids=line.map(p=>p.id);
    if(new Set(ids).size!==23)return null;
    const captain=bestMember(xv,(p,a)=>a.leadership+.2*a.nerve+.1*p.age);
    const kicker=bestMember(xv,(p,a)=>a.kick+.2*a.nerve+(Positions.canPlay(p,'FH')||Positions.canPlay(p,'FB')?4:0));
    const intensity=rest===2?'low':decisive&&style.bold>=3&&xv.every(p=>p.fitness>=74)?'high':'normal';
    const strategy={defense,conquest,target,bench:bench.filter(p=>forward(p.pos)).length};
    return {ids,tactic,strategy,intensity,captain,kicker,metrics,context};
  }
  function bestMember(xv,score){
    let best=-Infinity,selected;
    for(const p of xv){
      const n=score(p,Sport.skills(p));
      if(n>best){best=n;selected=p.id}
    }
    return selected;
  }


  function players(t){
    let n=0;
    for(let i=0;i<15;i++){
      const p=t.lineup[i];
      if(p&&!p.red&&!p.yellowUntil&&!p.out)n++;
    }
    return n;
  }
  // Les changements de consigne suivent l'évolution du match. Conserver le plan
  // initial dans le match permet de le reprendre, y compris après un rechargement.
  function adapt(m,side){
    const t=side?m.away:m.home,other=side?m.home:m.away;
    if(!t.rival||t.manual||m.done)return '';
    const original=t.baseOrders??={tactic:t.tactic,intensity:t.intensity,...t.strategy};
    let {tactic,intensity,defense,conquest,target}=original,reason='';
    const gap=m.score[side]-m.score[1-side],n=players(t)-players(other);
    const wet=m.weather==='Pluie',wind=m.weather==='Vent fort';
    const st=m.stats,late=m.minute>=60;
    if(wet&&!close(tactic)&&tactic!=='kick'){
      tactic='pick';target='short';reason='Ballon glissant, le pack enchaîne les charges courtes.';
    }else if(wind&&tactic==='kick'){
      tactic='balanced';reason='Le vent gêne les dégagements, retour à un jeu plus varié.';
    }
    if(m.minute>=30&&st.lineouts[side]>=4&&st.lineoutsWon[side]/st.lineouts[side]<.63){
      target='short';conquest='contest';
      if(tactic==='maul'){tactic='power';reason='Trop de ballons perdus en touche. Les avants jouent au près.'}
    }
    if(n<0){
      defense='slide';intensity='low';tactic=wind?'pick':'kick';target='short';
      reason='En infériorité numérique, le groupe cherche à gagner du temps.';
    }else if(n>0){
      tactic=wet?'power':'wide';intensity='normal';
      reason=wet?'Avec le surnombre, le pack insiste au près.':'L’attaque exploite le surnombre sur les ailes.';
    }
    if(late&&gap<=-4){
      tactic=wet?'maul':n>0?'wide':m.minute>=70?'offload':'wide';
      if(wet)conquest='drive';
      intensity='high';defense='blitz';reason='Il faut un essai. La défense monte vite pour récupérer le ballon.';
    }else if(late&&gap>=8){
      tactic=wind?'pick':'kick';intensity=gap>=15?'low':'normal';
      defense='slide';reason='Le banc demande de préserver l’avance et de limiter les fautes.';
    }else if(m.minute>=70&&gap>=-3&&gap<=0&&n>=0&&!wind){
      tactic='kick';intensity='normal';reason='Le score est serré. Le buteur se prépare à prendre les points.';
    }else if(m.minute>=40&&n===0&&st.penalties[side]>=8&&intensity==='high'){
      intensity='normal';defense='slide';reason='Trop de pénalités concédées. Le banc réduit la pression défensive.';
    }
    const changed=t.tactic!==tactic||t.intensity!==intensity;
    Object.assign(t,{tactic,intensity});Object.assign(t.strategy,{defense,conquest,target});
    if(!changed||t.messages>=5)return '';
    t.messages=(t.messages||0)+1;
    return (reason||'Le staff revient au plan initial.')+' '+PLANS[tactic]+' · intensité '+INTENSITY[intensity].toLowerCase()+'.';
  }
  function study(s,f=Sim.next(s)){
    if(!f)return null;
    const enemy=f.home===s.id?f.away:f.home,t=s.teams[enemy];
    if(!t)return null;
    const pool=t.temporary?Sim.all(s).filter(p=>p.eligible&&['ENG','IRL','WAL','SCO'].includes(p.nat)):Sim.pool(s,t);
    const game=plan(s,enemy,{[enemy]:pool,[s.id]:Sim.squad(s)},s.id,f);
    if(!game)return null;
    return {...game,enemy,my:chart(s.line.slice(0,15).map(k=>s.players[k]))};
  }
  function view(){
    const f=Sim.next(s);
    if(!f)return '';
    const enemy=f.home===s.id?f.away:f.home,t=s.teams[enemy];
    if(!t)return '';
    const game=study(s,f);
    if(!game)return '';
    const {tactic,strategy,metrics,context,my}=game;
    const lines=Object.entries(names).map(([k,name])=>{
      const a=Math.round(my[k]),b=Math.round(metrics[k]);
      return `<div class="rv-line"><i><em style="width:${a}%"></em></i><strong>${a}</strong><span>${name}</span><strong>${b}</strong><i><em style="width:${b}%"></em></i></div>`;
    }).join('');
    const bench=strategy.bench;
    const message=context.decisive?'Match décisif, les cadres devraient débuter.':context.rest===2?'Rotation importante attendue.':context.rest?'Quelques titulaires pourraient souffler.':'Un XV proche de l’équipe type est attendu.';
    const player=(id,label)=>`<button data-act="player" data-id="${id}" class="rv-watch"><small>${label}</small><b>${esc(s.players[id].name)}</b>${icon('chevron-right',14)}</button>`;
    return `<section class="panel pad rv-report">
      <div class="row wrap between"><div class="row">${badge(t,40)}<div><small>Prochain adversaire · ${when(f.week)}</small><h2>${esc(t.name)}</h2></div></div>${tag('Plan probable · '+PLANS[tactic])}</div>
      <div class="rv-layout">
        <div><div class="row between rv-key"><b>Votre XV</b><small>Notes sur 99</small><b>XV probable</b></div>${lines}</div>
        <div><div class="row wrap">${tag(Sport.defense[strategy.defense])}${tag(Sport.conquest[strategy.conquest])}${tag('Banc '+bench+' + '+(8-bench))}</div>
        <p>${message} ${response[tactic]}</p>${player(game.captain,'Capitaine probable')}${player(game.kicker,'Buteur probable')}</div>
      </div>
    </section>`;
  }
  return {plan,adapt,view,study,response,names};
})();
