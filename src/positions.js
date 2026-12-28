/* Postes de jeu simulés. Le poste principal reste celui du contrat.
   Les aptitudes naturelles dépendent du joueur et ne consomment pas le
   générateur aléatoire du calendrier, même dans une ancienne sauvegarde. */
const Positions=(()=>{
  'use strict';
  const nearby={
    PR:['HK'],HK:['PR','BR'],LK:['BR'],BR:['LK'],
    SH:['FH'],FH:['FB','CE','SH'],CE:['WG','FH','FB'],WG:['FB','CE'],FB:['WG','FH','CE']
  };
  const presets={
    'Thomas Ramos':['FH'],'Romain Ntamack':['CE'],'Antoine Dupont':['FH'],
    'Ange Capuozzo':['WG'],'Blair Kinghorn':['WG','FH'],'Juan Cruz Mallia':['FB','CE'],
    'Peato Mauvaka':['BR'],'Thibaud Flament':['BR'],'Alexandre Roumat':['LK'],
    'Louis Bielle-Biarrey':['FB'],'Damian Penaud':['CE'],'Yoram Moefana':['WG'],
    'Gaël Fickou':['WG'],'Cameron Woki':['BR'],'Maro Itoje':['BR'],
    'Owen Farrell':['CE'],'Marcus Smith':['FB'],'Henry Slade':['CE'],
    'George Furbank':['FH'],'Elliot Daly':['CE','WG'],'Henry Arundell':['WG'],
    'Rieko Ioane':['WG'],'Will Jordan':['WG'],'Jordie Barrett':['FB'],
    'Damian McKenzie':['FB'],'Beauden Barrett':['FB'],'Cheslin Kolbe':['FB'],
    'Ciaran Frawley':['CE','FB'],'Tommaso Menoncello':['WG']
  };
  // Pas de qualification automatique en première ligne. Les deux postes
  // techniques de la mêlée demandent une reconversion spécifique.
  const rate={PR:0,HK:0,LK:24,BR:15,SH:10,FH:34,CE:24,WG:29,FB:42};
  const memo=new WeakMap();
  function natural(p){
    const base=p.originPos||p.pos;
    const cached=memo.get(p);
    if(cached?.base===base&&cached.profile===p.profil)return cached.roles;
    const options=nearby[base]||[];
    let roles=[];
    if(!p.generated&&Object.hasOwn(presets,p.name))roles=presets[p.name].filter(k=>options.includes(k));
    else if(options.length&&rate[base]){
      let h=673;
      for(const ch of (p.generated?p.id+' ':'')+(p.name||p.id))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
      if(p.profil==='multi'||h%100<rate[base]){
        const index=(h>>>10)%options.length;
        roles=[options[index]];
        if(['WG','FB','CE'].includes(base)&&(h>>>20)%9===0){
          const extra=options.find(k=>k!==roles[0]&&nearby[roles[0]].includes(k));
          if(extra)roles.push(extra);
        }
      }
    }
    memo.set(p,{base,profile:p.profil,roles});return roles;
  }
  const others=p=>Array.isArray(p.secondary)?p.secondary:natural(p);
  function secondary(p){
    const source=others(p);
    if(!source.length&&!p.previousPos)return [];
    const list=source.filter(pos=>pos!==p.pos&&Object.hasOwn(POS,pos)&&nearby[p.pos]?.includes(pos));
    if(p.previousPos&&p.previousPos!==p.pos&&Object.hasOwn(POS,p.previousPos))list.unshift(p.previousPos);
    return [...new Set(list)].slice(0,2);
  }
  const all=p=>[p.pos,...secondary(p)];
  const label=p=>all(p).map(pos=>POS[pos]).join(' · ');
  function canPlay(p,pos){
    return !!p&&!!pos&&(p.pos===pos||p.previousPos===pos||secondary(p).includes(pos));
  }
  const targets=p=>[...new Set([...(nearby[p.pos]||[]),p.previousPos])].filter(pos=>Object.hasOwn(POS,pos)&&pos!==p.pos);
  // D'abord les spécialistes. Pour un maillot vacant, chercher ensuite une
  // suite de permutations de polyvalents avant de proposer un hors-poste.
  function assign(players,slots,score,starterCount=15){
    const sorted=score?players.slice().sort((a,b)=>score(b)-score(a)):players;
    const byRole={},spares={};
    for(const p of sorted){
      (byRole[p.pos]??=[]).push(p);
      for(const pos of secondary(p))(spares[pos]??=[]).push(p);
    }
    const lineup=slots.map(()=>null),used=new Map();
    function place(i,p){lineup[i]=p;used.set(p.id,i)}
    function fill(i,visited){
      const pos=slots[i];
      if(visited.has(pos))return false;
      visited.add(pos);
      const candidates=[...(byRole[pos]||[]),...(spares[pos]||[])];
      const free=candidates.find(p=>!used.has(p.id));
      if(free){place(i,free);return true}
      // Ne pas déshabiller le XV pour compléter le banc.
      candidates.sort((a,b)=>Number(used.get(b.id)>=split)-Number(used.get(a.id)>=split)||used.get(b.id)-used.get(a.id));
      for(const p of candidates){
        const j=used.get(p.id);
        if(fill(j,visited)){place(i,p);return true}
      }
      return false;
    }
    function distribute(begin,end){
      for(let i=begin;i<end;i++){
        const p=byRole[slots[i]]?.find(q=>!used.has(q.id));
        if(p)place(i,p);
      }
      for(let i=begin;i<end;i++)if(!lineup[i])fill(i,new Set());
    }
    const split=Math.min(slots.length,starterCount);
    distribute(0,split);
    distribute(split,slots.length);
    return lineup;
  }
  return {all,secondary,canPlay,label,targets,assign};
})();
