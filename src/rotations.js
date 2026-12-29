/* Feuilles de match et observations glissantes, séparées par équipe. */
const Rotations=(()=>{
  'use strict';
  const fronts=['PR','HK','LK','BR'];
  const snapshot=new WeakMap();
  const day=s=>s.year*52+s.week;
  const key=(s,f)=>[s.year,f.week,f.home,f.away].join('/');
  const upcoming=s=>Sim.fixtures(s).filter(f=>!f.score&&f.week>=s.week).slice(0,4);
  const own=s=>[s,s.alt].filter(Boolean);
  function data(s,id){
    s.rotations??={};
    return s.rotations[id]??={records:[],plans:{}};
  }
  function canUse(s,id){
    return Sim.squad(s).some(p=>p.id===id&&!p.injury);
  }
  const score=p=>p.rating+p.growth;
  function begin(s){
    const base={};
    for(const desk of own(s)){
      const world=desk===s?s:{...s,...desk};
      for(const p of Sim.squad(world))base[p.id]={...p.season,training:score(p)};
    }
    snapshot.set(s.coach||s,base);
  }
  function week(s){
    const base=snapshot.get(s.coach||s);
    snapshot.delete(s.coach||s);
    const ids=own(s).map(d=>d.id);
    for(const id of Object.keys(s.rotations||{}))if(!ids.includes(id))delete s.rotations[id];
    for(const desk of own(s)){
      const world=desk===s?s:{...s,...desk};
      const db=data(s,desk.id);
      if(base){
        const row={};
        for(const p of Sim.squad(world)){
          const b=base[p.id];
          if(!b)continue;
          row[p.id]=[p.season.minutes-b.minutes,p.season.games-b.games,p.season.tries-b.tries,
            p.season.points-b.points,Math.round((score(p)-b.training)*10000),p.form,p.fitness];
        }
        db.records=db.records.filter(r=>r.day>day(s)-4&&r.day<day(s));
        db.records.push({day:day(s),row});
      }
      // À l'entrée dans la semaine du match seulement. Une retouche manuelle
      // le jour du match ne sera donc jamais écrasée au coup d'envoi.
      if(!Object.keys(db.plans).length)continue;
      const future=upcoming(world);
      const keep=new Set(future.map(f=>key(s,f)));
      for(const k of Object.keys(db.plans))if(!keep.has(k))delete db.plans[k];
      const next=future.find(f=>f.week===s.week+1&&db.plans[key(s,f)]);
      if(next){
        const requested=db.plans[key(s,next)];
        const ready=repair(world,requested);
        if(ready){
          apply(world,ready);
          desk.line=world.line;desk.kicker=world.kicker;desk.captain=world.captain;
        }
        if(!ready||requested.some((id,i)=>id!==ready[i])){
          Sim.notify(s,'Encadrement','Rotation à vérifier · '+s.teams[desk.id].short,
            ready?'Certains joueurs prévus ne sont plus disponibles. Vérifiez les remplacements proposés par le staff.':'Trop de joueurs manquent pour appliquer la feuille préparée. Vérifiez votre groupe.','lineup');
        }
        delete db.plans[key(s,next)];
      }
    }
  }
  function form(s,id){
    const rows=(s.rotations?.[s.id]?.records||[]).filter(r=>r.day>=day(s)-4&&r.day<day(s)).map(r=>r.row[id]).filter(Boolean);
    const sum=n=>rows.reduce((v,r)=>v+r[n],0);
    const avg=n=>rows.length?Math.round(sum(n)/rows.length*10)/10:null;
    return {weeks:rows.length,minutes:sum(0),games:sum(1),tries:sum(2),points:sum(3),progress:sum(4)/100,form:avg(5),fitness:avg(6)};
  }
  function repair(s,line,score=p=>p.rating+p.fitness*.2){
    if(!Array.isArray(line)||line.length!==23)return null;
    const available=new Map(Sim.squad(s).filter(p=>!p.injury).map(p=>[p.id,p]));
    if(available.size<23)return null;
    // Garder les choix valides du manager. Traiter toutes les places vacantes
    // ensemble pour réserver un polyvalent au poste sans autre solution.
    const ids=Array.from(line,id=>available.delete(id)?id:null);
    if(ids.every(Boolean))return ids;
    const slots=Sport.slots(s);
    const missing=slots.filter((_,i)=>!ids[i]);
    const choices=[...available.values()].sort((a,b)=>score(b)-score(a));
    const starters=ids.slice(0,15).filter(id=>!id).length;
    const replacements=Positions.assign(choices,missing,undefined,starters);
    for(const p of replacements)if(p)available.delete(p.id);
    const rest=choices.filter(p=>available.has(p.id));
    let vacancy=0;
    return ids.map((id,i)=>{
      if(id)return id;
      const match=replacements[vacancy++];
      if(match)return match.id;
      const index=rest.findIndex(p=>fronts.includes(slots[i])===fronts.includes(p.pos));
      return rest.splice(Math.max(0,index),1)[0].id;
    });
  }
  function apply(s,line){
    const ids=repair(s,line);
    if(!ids)return false;
    s.line=ids;
    Sim.plan(s);
    return true;
  }
  function proposed(s,f){
    return s.rotations?.[s.id]?.plans?.[key(s,f)];
  }
  function store(s,f,line){
    if(!f||!upcoming(s).some(m=>key(s,m)===key(s,f)))return false;
    if(!line){delete data(s,s.id).plans[key(s,f)];return true}
    const fixed=repair(s,line);
    if(!fixed||line.some((id,i)=>id!==fixed[i]))return false;
    if(f.week===s.week)return apply(s,fixed);
    data(s,s.id).plans[key(s,f)]=fixed;
    return true;
  }
  function suggestion(s,lines=[]){
    const tally=new Map();
    for(const ids of lines)for(const id of ids.slice(0,15))tally.set(id,(tally.get(id)||0)+1);
    const rank=p=>p.rating+(p.form-6.5)*1.5-(100-p.fitness)*.22-(tally.get(p.id)||0)*6;
    return repair(s,Array(23).fill(null),rank);
  }
  function coverage(s,line=s.line){
    const xv=line.slice(0,15).map(id=>s.players[id]);
    const bench=line.slice(15).map(id=>s.players[id]);
    const choices=pos=>bench.filter(p=>Positions.canPlay(p,pos)).sort((a,b)=>b.rating-a.rating);
    const forwards=bench.filter(p=>fronts.includes(p.pos)).length;
    const roles=Object.fromEntries(Object.keys(POS).map(pos=>[pos,choices(pos)]));
    // Un pilier aussi formé au talonnage ne peut pas couvrir deux sorties.
    const safe=roles.HK.some(h=>new Set(roles.PR.filter(p=>p.id!==h.id).map(p=>p.id)).size>=2);
    const bestKick=p=>Sport.skills(p).kick;
    const opener=roles.FH[0]||[...bench].sort((a,b)=>{
      const score=p=>bestKick(p)+Sport.skills(p).pass-100*Number(fronts.includes(p.pos));
      return score(b)-score(a);
    })[0];
    xv[9]=opener;
    const kicker=xv.find(p=>p.id===s.kicker)||roles.FH[0]||[...xv].sort((a,b)=>bestKick(b)-bestKick(a))[0];
    return {forwards,roles,opener,kicker,covered:!!roles.FH.length,safe};
  }
  return {begin,week,upcoming,form,repair,apply,store,proposed,suggestion,coverage,canUse};
})();
