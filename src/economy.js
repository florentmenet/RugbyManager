/* Économie sportive en milliers d'euros constants. Chaque club a son propre
   budget de transferts et sa limite salariale. Les sélections n'achètent pas. */
const Economy=(()=>{
  const needs={PR:6,HK:3,LK:5,BR:7,SH:3,FH:3,WG:4,CE:5,FB:3};
  const safety={PR:4,HK:2,LK:3,BR:4,SH:2,FH:2,WG:2,CE:3,FB:1};
  const styles=['Formation','Conquête','Équilibre','Vitesse'];
  const size=t=>[41,40,37,35][Business.lower(t)];
  const traineePay=t=>[46,34,26,21][Business.lower(t)];
  const wage=list=>list.reduce((a,p)=>a+p.wage,0);
  const ceiling=(s,t)=>Finance.reference(s,t);
  const clubs=s=>Object.values(s.teams).filter(t=>!t.national&&!Business.managed(s,t.id));
  function rosters(s){
    const lists={};
    for(const id of Object.keys(s.teams))lists[id]=[];
    for(const p of Sim.all(s))if(p.club)lists[p.club].push(p);
    return lists;
  }
  function account(s,t,list){
    if(t.market?.year===s.year)return t.market;
    const old=t.market,base=ceiling(s,t),rep=Business.rep(t),style=Array.from(t.id).reduce((a,c)=>a+c.charCodeAt(0),0)%styles.length;
    const carry=old?Math.min(base*.025,Math.max(0,old.funds)*.2):0;
    const funds=Math.round(Pricing.allocation(s,t)+carry);
    const payroll=wage(list);
    return t.market={year:s.year,style,funds,start:funds,purchases:0,sales:0,
      cap:Math.round(Math.max(base*(.86+rep*.046),payroll+base*.055))};
  }
  function init(s){
    const missing=clubs(s).filter(t=>t.market?.year!==s.year);
    if(!missing.length)return;
    const lists=rosters(s);
    for(const t of missing)account(s,t,lists[t.id]);
  }
  function canBuy(s,t,p,fee,list){
    if(!t||t.national||Business.managed(s,t.id)||p.club===t.id||p.loan||p.joker||p.precontract||!Business.interest(t,p)||!Number.isFinite(fee)||fee<0)return false;
    list??=Sim.pool(s,t);
    const m=account(s,t,list);
    return m.funds>=fee&&list.length<54&&wage(list)+Sim.pay(p)<=m.cap;
  }
  function score(t,p,peers){
    const style=t.market.style,n=peers.length;
    const current=n?peers.reduce((a,q)=>a+q.rating,0)/n:t.power-12;
    const gap=p.rating-current,short=Math.max(-2,Math.min(3,needs[p.pos]-n));
    const fit=(style===1&&['PR','LK','BR','HK'].includes(p.pos))||(style===3&&['WG','FB','CE','SH'].includes(p.pos));
    const youth=p.age<=23?(p.pot-p.rating)*(style===0?.73:.32):0;
    return gap+short*5+youth+(fit?4:0)+(p.nat===t.nat?2:0)-Math.max(0,p.age-31)*2;
  }
  function buyer(s,p,teams,lists,fee=Math.ceil(Sim.cost(p)*1.1)){
    lists??=rosters(s);
    let best=null,mark=-3;
    for(const t of teams){
      const list=lists[t.id]||[];
      if(!canBuy(s,t,p,fee,list))continue;
      const peers=list.filter(q=>q.pos===p.pos);
      const points=score(t,p,peers)+Sim.rand(s)*4-Math.abs(t.power-p.rating)*.3;
      if(points>mark){mark=points;best=t}
    }
    return best;
  }
  function move(s,p,from,to,fee){
    const seller=s.teams[from],buyer=s.teams[to];
    if(seller&&!Business.managed(s,from)){
      const m=account(s,seller,Sim.pool(s,seller));
      m.funds+=fee;m.sales+=fee;
    }
    if(buyer&&!Business.managed(s,to)){
      const m=account(s,buyer,Sim.pool(s,buyer));
      m.funds-=fee;m.purchases+=fee;
    }
    p.lastMove=Business.day(s);
    delete p.discussion;
  }
  function priorities(t,list){
    const peers=Object.fromEntries(Object.keys(needs).map(pos=>[pos,[]]));
    for(const p of list)peers[p.pos].push(p);
    const value=pos=>{
      const a=peers[pos],n=a.length;
      const best=n?Math.max(...a.map(p=>p.rating)):40;
      return (needs[pos]-n)*5+(t.power-best)*.65+Number(n<safety[pos])*40+a.filter(p=>p.age>=34).length;
    };
    return Object.keys(peers).map(pos=>({pos,list:peers[pos],need:value(pos)})).sort((a,b)=>b.need-a.need);
  }
  function week(s){
    if(s.week%4||s.week>48)return;
    const teams=clubs(s),lists=rosters(s),marked=new Set([...s.deals,...(s.duo?.other.deals||[])].map(d=>d.id));
    const candidates=Object.fromEntries(Object.keys(needs).map(pos=>[pos,[]]));
    for(const t of teams){
      const list=lists[t.id];
      if(list.length<35)continue;
      for(const p of list)if(p.contract===1&&!p.injury&&!p.loan&&!p.joker&&!p.precontract&&!marked.has(p.id)&&p.age<35&&p.age+1<p.retire)
        candidates[p.pos].push(p);
    }
    // Douze fenêtres d'observation. Chaque club réévalue ses priorités à tour de rôle.
    const windows=teams.filter((t,i)=>(i+s.year)%12===(s.week/4)%12);
    for(const t of windows){
      const list=lists[t.id],m=account(s,t,list),room=m.cap-wage(list);
      if(room<20||list.length>=48)continue;
      let best=null,top=3;
      for(const role of priorities(t,list).slice(0,3)){
        for(const p of candidates[role.pos]){
          if(marked.has(p.id)||p.club===t.id||!Business.interest(t,p)||Sim.pay(p)>room)continue;
          const fee=Sim.cost(p);
          if(fee>m.funds)continue;
          const pts=score(t,p,role.list)+Math.min(10,role.need*.25)-fee/m.funds*4;
          if(pts<=top)continue;
          const src=lists[p.club];
          if(src.length<35||src.filter(q=>q.pos===p.pos&&!q.injury).length<=safety[p.pos])continue;
          best=p;top=pts;
        }
      }
      if(!best)continue;
      const src=lists[best.club];
      if(!Business.send(s,best,t,Sim.cost(best),false)){
        marked.add(best.id);list.push(best);src.splice(src.indexOf(best),1);
      }
    }
    s.moves.length=Math.min(100,s.moves.length);
  }
  // Les fins de contrat sont examinées en priorité pour les titulaires et les espoirs.
  function summer(s,groups){
    const teams=clubs(s);
    for(const t of teams){
      const list=groups[t.id],due=list.filter(p=>p.contract<=0);
      if(!due.length)continue;
      const target=ceiling(s,t)*(.86+Business.rep(t)*.046);
      const money=wage(list),limit=Math.max(target,money*.88);
      let spend=money-wage(due),countSigned=list.length-due.length;
      const value=p=>p.rating+.27*(p.pot-p.rating)+Math.min(5,p.career/20)-1.9*Math.max(0,p.age-31);
      due.sort((a,b)=>value(b)-value(a));
      const count={};
      for(const p of list)if(p.contract>0)count[p.pos]=(count[p.pos]||0)+1;
      for(const p of due){
        const salary=Sim.pay(p),n=count[p.pos]||0;
        const chance=n<safety[p.pos]?.94:n>=needs[p.pos]?.28:p.age>=34?.43:.77;
        if(spend+salary+Math.max(0,size(t)-countSigned-1)*traineePay(t)<=limit&&Sim.rand(s)<chance&&Business.interest(t,p)){
          p.wage=salary;p.contract=Math.min(p.retire-p.age,Sim.int(s,1,p.age>=32?2:4));
          spend+=salary;countSigned++;count[p.pos]=n+1;
        }else{
          list.splice(list.indexOf(p),1);p.club='';p.training='auto';delete p.promise;
        }
      }
    }
    const free=Object.fromEntries(Object.keys(needs).map(pos=>[pos,[]]));
    for(const p of Sim.all(s))if(!p.club&&p.age<36)free[p.pos].push(p);
    const order=teams.map(t=>[t,Sim.rand(s)*14+t.power]).sort((a,b)=>b[1]-a[1]);
    for(const [t] of order){
      const list=groups[t.id],m=account(s,t,list);
      let room=m.cap-wage(list);
      // Garder de quoi former un groupe professionnel complet.
      const max=Math.min(8,Math.max(0,size(t)+2-list.length));
      for(let n=0;n<max;n++){
        let best=null,top=-5;
        for(const role of priorities(t,list).slice(0,4)){
          for(const p of free[role.pos]){
            if(p.club||p.rating<t.power-16||!Business.interest(t,p))continue;
            const salary=Sim.pay(p);
            if(salary+Math.max(0,size(t)-1-list.length)*traineePay(t)>room)continue;
            const pts=score(t,p,role.list)+Math.min(role.need,26)*.4-salary/135;
            if(pts>top){top=pts;best=p}
          }
        }
        if(!best)break;
        best.club=t.id;best.wage=Sim.pay(best);best.contract=Math.min(best.retire-best.age,Sim.int(s,1,3));
        best.morale=70;best.worry=best.exit=false;delete best.discussion;delete best.promise;
        list.push(best);room-=best.wage;
      }
    }
  }
  function updatePower(s,groups){
    for(const t of Object.values(s.teams)){
      if(t.national)continue;
      const a=groups[t.id].map(p=>p.rating).sort((a,b)=>b-a).slice(0,23);
      if(a.length<15)continue;
      const strength=a.reduce((q,r)=>q+r,0)/a.length;
      const tier=[80,71,65,59][Business.lower(t)];
      const target=strength*.64+tier*.36+(Business.rep(t)-3)*.65;
      t.power=clamp(Math.round(t.power*.68+target*.32),tier-10,tier+12);
    }
  }
  function dossier(t,list){
    if(t.national||Business.managed(s,t.id))return '';
    const m=t.market;if(!m)return '';
    const targets=priorities(t,list).slice(0,2).map(p=>POS[p.pos].toLowerCase()).join(' et ');
    return `<section class="block"><div class="row wrap between"><h2>Politique sportive</h2>${tag(styles[m.style])}</div>
    <p>Priorités estimées · ${targets}</p><div class="cells">${cell('Transferts',cash(m.funds))}${cell('Achats',cash(m.purchases))}${cell('Ventes',cash(m.sales))}${cell('Marge salariale',cash(m.cap-wage(list)))}</div></section>`;
  }
  return {size,traineePay,init,buyer,canBuy,move,week,summer,updatePower,dossier};
})();
