/* Saisons de juillet à juin. Les coupes utilisent leurs propres classements.
   Les affiches du Tournoi et les poules mondiales 2027 correspondent aux tirages publiés.
   https://en.wikipedia.org/wiki/2027_Six_Nations_Championship
   https://en.wikipedia.org/wiki/2027_Men%27s_Rugby_World_Cup
   Les fenêtres, tournées, qualifications et formats des autres années sont simulés. */
const Cups=(()=>{
  'use strict';
  const labels={SIX:'Six Nations',SOUTH:'Rugby Championship',OTHER:'Ligue internationale'};
  const titles={...labels,CHAMPIONS:'Champions Cup',CHALLENGE:'Challenge Cup',
    WORLD:'Coupe du monde',SUMMER:'Tournée d’été',AUTUMN:'Tournée d’automne',
    WARMUP:'Préparation du Mondial',LIONS:'British & Irish Lions'};
  const title=id=>titles[id]||id;
  const nationId=nat=>'select-'+nat;
  const nations=[
    ['SAM','Samoa','Apia Park','#124794','#fcfdfd',76],
    ['TON','Tonga','Teufaiva Sport Stadium','#c51c37','#f9f8f6',76],
    ['GEO','Géorgie','Stade Mikheïl Meskhi','#8a2544','#ffffff',80],
    ['ESP','Espagne','Estadio Nacional Complutense','#ca192c','#ffcc39',73],
    ['POR','Portugal','Estádio do Restelo','#a50020','#018352',74],
    ['URU','Uruguay','Estadio Charrúa','#5ab9e8','#21274f',74],
    ['CHI','Chili','Estadio Nacional Julio Martínez','#c5233d','#28539e',70],
    ['CAN','Canada','BC Place','#c32037','#ffffff',70],
    ['USA','États-Unis','SeatGeek Stadium','#1a3059','#c82335',74],
    ['ROU','Roumanie','Stade Arcul de Triumf','#fbce24','#1846a3',71],
    ['ZIM','Zimbabwe','Harare Sports Club','#168352','#ffeb43',68],
    ['HKG','Hong Kong','Hong Kong Stadium','#a5173a','#ffffff',67]
  ].map(([nat,name,stadium,color,second,power])=>({id:nationId(nat),nat,name,short:name,
    abbr:nat,stadium,color,second,power,league:'OTHER',national:true}));
  const LIO=nationId('LIO');
  const lions={id:LIO,nat:'LIO',abbr:'BIL',name:'British & Irish Lions',short:'Lions B&I',
    power:93,stadium:'Tournée',color:'#bf1837',second:'#fafffb',league:'SIX',national:true,temporary:true};
  const british=['ENG','WAL','SCO','IRL'].map(nationId);
  const six=['FRA','ENG','IRL','WAL','SCO','ITA'].map(nationId);
  const south=['RSA','NZL','AUS','ARG'].map(nationId);
  const europeanWeeks=[7,8,18,19], europeanKO=[26,32,35,39];
  const worldWeeks=[12,13,14], worldKO=[15,16,17,20];
  const earlyEdition=year=>(year-2027)%4===0;
  const letter=n=>String.fromCharCode(65+n);
  const regular='Saison régulière';
  const homecoming=['Huitième de finale','Quart de finale','Demi-finale','Finale'];
  const championStages=['CHAMPIONS','CHALLENGE','WORLD'];
  const includes=(f,id)=>f.home===id||f.away===id;
  const winner=f=>f.winner||(!f.score||f.score[0]===f.score[1]?null:f.score[0]>f.score[1]?f.home:f.away);
  const loser=f=>winner(f)===f.home?f.away:f.home;
  const comp=(id,teams,rounds,opts={})=>({id,name:title(id),teams,rounds,fixtures:[],champion:null,...opts});
  function add(c,week,round,pair,stage=regular,extras={}){
    const [home,away]=pair;
    c.fixtures.push({week,round,stage,home,away,score:null,tries:null,ko:false,
      ...(c.international?{}:{cup:c.id}),...extras});
  }
  function draw(ids,year,salt=0){
    // Générateur local pour conserver le tirage au rechargement, sans toucher au moteur.
    let x=(Math.imul(year,1543)+salt)>>>0;
    const a=ids.slice();
    for(let i=a.length-1;i>0;i--){
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      const j=Math.floor((x/4294967296)*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function rotation(ids){
    const ring=ids.slice();
    if(ring.length%2)ring.push(null);
    const pivot=ring.pop(),n=ring.length;
    return ring.map((team,i)=>{
      const pairs=pivot?[i%2?[team,pivot]:[pivot,team]]:[];
      for(let j=1;j<=Math.floor(n/2);j++){
        const a=ring[(i+j)%n],b=ring[(i+n-j)%n];
        pairs.push(j%2?[a,b]:[b,a]);
      }
      return pairs;
    });
  }
  function international(s,id,teams,weeks,rounds,reverse=false){
    const league=comp(id,teams,weeks.length,{international:true});
    weeks.forEach((week,i)=>{
      const back=i>=rounds.length;
      for(const pair of rounds[i%rounds.length]){
        add(league,week,i+1,back!==reverse?[pair[1],pair[0]]:pair);
      }
    });
    s.cal.leagues.push(league);
  }
  function buildNationLeagues(s,others){
    const six2027=[
      ['IRL ENG','SCO ITA','FRA WAL'],
      ['ITA IRL','SCO WAL','ENG FRA'],
      ['WAL IRL','ENG ITA','FRA SCO'],
      ['SCO IRL','ITA FRA','WAL ENG'],
      ['ITA WAL','ENG SCO','IRL FRA']
    ].map(round=>round.map(pair=>pair.split(' ').map(nationId)));
    const reverse=s.year%2===1;
    international(s,'SIX',six,[31,33,34,36,37],six2027,reverse);
    international(s,'SOUTH',south,earlyEdition(s.year)?[4,5,6]:[4,5,6,9,10,11],rotation(south),reverse);
    international(s,'OTHER',others,[4,5,6,23,24,25,31,33,34,36,37,38,40],rotation(others),reverse);
  }
  function index(s,by){
    if(s.teams[LIO])by[LIO]=british.flatMap(id=>by[id]||[]);
    return by;
  }
  function buildTours(s,ids){
    const tourYear=s.year>=2029&&(s.year-2029)%4===0;
    const host=tourYear&&['NZL','AUS','RSA'][(s.year-2029)/4%3];
    // Les Britanniques et les Irlandais font équipe pour trois tests tous les quatre ans.
    if(tourYear){
      s.teams[LIO]={...lions};
      const pair=[nationId(host),LIO];
      const series=comp('LIONS',pair,3);
      for(let r=1;r<=3;r++)add(series,r,r,pair,'Test '+r);
      s.cal.cups.push(series);
    }
    function friendly(id,entrants,weeks){
      const c=comp(id,entrants,weeks.length,{friendly:true});
      const rounds=rotation(draw(entrants,s.year,weeks[0]*59));
      weeks.forEach((week,r)=>{
        for(const [a,b] of rounds[r]){
          const north=six.concat(['ESP','GEO','POR','ROU'].map(nationId));
          const flip=north.includes(a)!==north.includes(b)&&north.includes(a)===(id==='SUMMER');
          add(c,week,r+1,flip?[b,a]:[a,b],'Test '+(r+1));
        }
      });
      s.cal.cups.push(c);
    }
    friendly('SUMMER',tourYear?ids.filter(k=>k!==nationId(host)&&!british.includes(k)):ids,[1,2,3]);
    if(earlyEdition(s.year))friendly('WARMUP',ids,[9,10]);
    else friendly('AUTUMN',ids,[20,21,22]);
  }
  function buildWorld(s,ids){
    if(!earlyEdition(s.year))return;
    const pools=s.year===2027?
      ['NZL AUS CHI HKG','RSA ITA GEO ROU','ARG FJI ESP CAN','IRL SCO URU POR','FRA JPN USA SAM','ENG WAL TON ZIM']
        .map(row=>row.split(' ').map(nationId)):Array.from({length:6},()=>[]);
    if(s.year!==2027){
      const seeded=ids.slice().sort((a,b)=>s.teams[b].power-s.teams[a].power);
      for(let i=0;i<4;i++)draw(seeded.slice(6*i,6*i+6),s.year,i*31).forEach((id,j)=>pools[j].push(id));
    }
    const host=nationId(['AUS','USA','RSA','ENG','FRA','JPN','NZL'][(s.year-2027)/4%7]);
    const venue=s.year===2027?'Stadium Australia':s.teams[host].stadium;
    const cup=comp('WORLD',ids,3,{pools,host,venue});
    pools.forEach((ids,g)=>rotation(ids).forEach((round,i)=>{
      for(const pair of round)add(cup,worldWeeks[i],i+1,pair,'Poule '+letter(g),{group:g,neutral:true,venue});
    }));
    s.cal.cups.push(cup);
  }
  function buildEurope(s,previous){
    const ids=['TOP14','PREM','URC'];
    const qualify=ids.map((league,j)=>{
      const incoming=s.cal.leagues.find(c=>c.id===league).teams.slice();
      const last=previous?.leagues.find(c=>c.id===league);
      // En première année, la hiérarchie des équipes remplace le classement précédent.
      const domestic=last?Calendar.table(last).map(r=>r.id):[];
      const holders=['CHAMPIONS','CHALLENGE'].map(id=>previous?.cups?.find(c=>c.id===id)?.champion);
      const ranked=[...new Set([last?.champion,...holders,...domestic,
        ...incoming.sort((a,b)=>s.teams[b].power-s.teams[a].power)])].filter(k=>incoming.includes(k));
      const seeds=ranked.slice(0,8);
      return {seeds:[...draw(seeds.slice(0,4),s.year,j*71),...draw(seeds.slice(4),s.year,j*137+9)],
        others:draw(ranked.slice(8),s.year,17*j)};
    });
    // 4 poules de 6, 2 représentants de chaque ligue. Quatre adversaires
    // d'autres ligues et deux réceptions pour chaque club.
    const pools=Array.from({length:4},(_,i)=>qualify.flatMap(q=>[q.seeds[i],q.seeds[i+4]]));
    const major=comp('CHAMPIONS',pools.flat(),4,{pools});
    pools.forEach((group,g)=>{
      // Décomposition de K(2,2,2) en quatre couplages parfaits.
      const [a,b,c,d,e,f]=group;
      const pairs=[[[a,c],[b,e],[d,f]],[[a,d],[b,f],[c,e]],[[b,c],[a,f],[d,e]],[[b,d],[a,e],[c,f]]];
      for(const [i,row] of pairs.entries())for(const [x,y] of row){
        const members=[x,y].map(k=>ids.indexOf(s.teams[k].league));
        const game=(members[0]+1)%3===members[1]?[x,y]:[y,x];
        add(major,europeanWeeks[i],i+1,game,'Poule '+letter(g),{group:g});
      }
    });
    // Les 16 autres clubs du jeu disputent une Challenge Cup aménagée.
    // Deux groupes de huit, chacun rencontre quatre clubs d’une autre ligue.
    const [fr,en,urc]=qualify.map(q=>q.others);
    const challengeGroups=[0,1].map(g=>[...fr.slice(3*g,3*g+3),en[g],...urc.slice(4*g,4*g+4)]);
    const minor=comp('CHALLENGE',challengeGroups.flat(),4,{pools:challengeGroups});
    challengeGroups.forEach((group,g)=>{
      europeanWeeks.forEach((week,r)=>{
        for(let i=0;i<4;i++){
          const a=group[i],b=group[4+(i+r)%4];
          add(minor,week,r+1,r%2?[b,a]:[a,b],'Poule '+letter(g),{group:g});
        }
      });
    });
    s.cal.cups.push(major,minor);
  }
  function startSeason(s,previous=null){
    delete s.teams[LIO];
    for(const nation of nations)if(!s.teams[nation.id])s.teams[nation.id]={...nation};
    const others=[nationId('FJI'),nationId('JPN'),...nations.map(t=>t.id)];
    const all=[...six,...south,...others];
    for(const k of others)s.teams[k].league='OTHER';
    s.cal.leagues=s.cal.leagues.filter(l=>!Object.hasOwn(labels,l.id));
    s.cal.cups=[];
    s.cupHistory??=[];
    buildNationLeagues(s,others);
    buildEurope(s,previous);
    buildWorld(s,all);
    buildTours(s,all);
    return s.cal;
  }
  function groups(c){
    return c.pools.map((teams,g)=>{
      const fixtures=c.fixtures.filter(f=>f.group===g).map(f=>({...f,stage:regular}));
      return Calendar.table({id:c.id,teams,fixtures}).map(r=>({...r,g}));
    });
  }
  const byPoints=(a,b)=>b.pts-a.pts||b.diff-a.diff||b.tries-a.tries||b.pf-a.pf;
  const tier=(rows,index)=>rows.map(g=>g[index]).sort(byPoints);
  function worldPairs(c){
    const standings=groups(c);
    // Chaque meilleur troisième rencontre l'un des vainqueurs A à D autorisés.
    const options=[[2,4,5],[3,4,5],[0,4,5],[1,4,5]];
    const best=tier(standings,2).slice(0,4);
    function allocate(left,i){
      if(!left.length)return [];
      for(const row of left)if(options[i].includes(row.g)){
        const rest=allocate(left.filter(t=>t!==row),i+1);
        if(rest)return [row.id,...rest];
      }
      return null;
    }
    const opponents=allocate(best,0);
    const first=standings.map(r=>r[0].id),second=standings.map(r=>r[1].id);
    return [[first[0],opponents[0]],[first[1],opponents[1]],[second[2],second[5]],[first[4],second[3]],
      [second[0],second[4]],[first[5],second[1]],[first[2],opponents[2]],[first[3],opponents[3]]];
  }
  function euroPairs(c,major){
    const tables=groups(c),mix=n=>tier(tables,n);
    let qualified;
    if(c.id==='CHAMPIONS')qualified=[...mix(0),...mix(1),...mix(2),...mix(3)];
    else {
      const rep=tier(groups(major),4);
      c.teams.push(...rep.map(t=>t.id));
      qualified=[...mix(0),...mix(1),...rep,...mix(2),...mix(3),...mix(4),...mix(5)];
    }
    c.seeds=qualified.map(v=>v.id);
    return [0,7,3,4,1,6,2,5].map(i=>[c.seeds[i],c.seeds[15-i]]);
  }
  function knockouts(s,c){
    const world=c.id==='WORLD';
    const phase=c.depth||0;
    const week=(world?worldKO:europeanKO)[phase];
    const previous=c.fixtures.filter(f=>f.round===c.rounds+phase&&f.stage!=='Petite finale');
    if(phase===4){
      c.champion=winner(previous[0]);
      if(world)c.bronze=winner(c.fixtures.find(f=>f.stage==='Petite finale'));
      c.runner=loser(previous[0]);
      c.done=true;
      return;
    }
    let pairs=[];
    if(!phase)pairs=world?worldPairs(c):euroPairs(c,s.cal.cups.find(x=>x.id==='CHAMPIONS'));
    else{
      for(let j=0;j<previous.length;j+=2){
        const pair=[winner(previous[j]),winner(previous[j+1])];
        if(!world)pair.sort((a,b)=>c.seeds.indexOf(a)-c.seeds.indexOf(b));
        pairs.push(pair);
      }
    }
    c.depth=phase+1;
    const round=c.rounds+c.depth;
    const neutral=world||phase===3;
    const venue=world?c.venue:['Aviva Stadium','Stade de France','Principality Stadium','Twickenham'][s.year%4];
    if(phase===3&&world)add(c,week,round,previous.map(loser),'Petite finale',{ko:true,neutral:true,venue});
    for(const pair of pairs)add(c,week,round,pair,homecoming[phase],{ko:true,neutral,...(neutral?{venue}:{})});
  }
  function distinctions(c){
    const ranks=Calendar.table(c);
    c.champion=ranks[0].id;
    if(c.id==='SIX'){
      const sweep=ranks.find(r=>r.w===5);
      const crown=british.find(id=>c.fixtures.filter(f=>british.includes(f.home)&&british.includes(f.away)&&winner(f)===id).length===3);
      if(sweep)c.sweep=sweep.id;
      if(crown)c.crown=crown;
      c.spoon=ranks.at(-1).id;
    }
    c.done=true;
  }
  function archive(s,c){
    const entry={season:s.year,id:c.id,winner:c.champion};
    for(const field of ['sweep','crown','spoon','runner','bronze'])if(c[field])entry[field]=c[field];
    const final=c.fixtures.find(f=>f.stage==='Finale');
    if(final)entry.result=[final.home,...final.score,final.away,...(final.shootout||[])];
    if(c.series)entry.series=c.series;
    (s.cupHistory??=[]).unshift(entry);
  }
  function update(s){
    // Migration : les calendriers déjà entamés sur V1 gardent leurs propres formats.
    for(const l of s.cal.leagues){
      if(l.international&&!l.done&&l.fixtures.every(f=>f.score)){
        distinctions(l);
        archive(s,l);
      }
    }
    for(const c of s.cal.cups||[]){
      if(c.done||!c.fixtures.every(f=>f.score))continue;
      if(championStages.includes(c.id))knockouts(s,c);
      else {
        c.done=true;
        if(c.id==='LIONS'){
          const [a,b]=c.series=c.teams.map(id=>c.fixtures.filter(f=>winner(f)===id).length);
          c.champion=a===b?null:c.teams[a>b?0:1];
        }
      }
      if(c.done&&!c.friendly)archive(s,c);
    }
  }
  // Le choix des onglets ne modifie ni le tirage ni la sauvegarde.
  let context,contextId,choice='',roundChoice='',groupChoice=0,archiveMode=false;
  const get=id=>id===LIO?lions:s.teams[id];
  const short=id=>esc(get(id)?.short||id);
  const mark=(id,n=24)=>get(id)?badge(get(id),n):'';
  const notice=id=>id===s.id?' cp-mine':'';
  const labelRound=f=>f.ko?(f.stage==='Petite finale'?'Finales':f.stage):
    f.stage===regular||f.group!==undefined?'Journée '+f.round:f.stage;
  const allCups=()=>[...s.cal.leagues.filter(l=>l.international),...(s.cal.cups||[]).filter(c=>titles[c.id])];
  function resetChoice(c){
    choice=c?.id||'';
    roundChoice='';
    groupChoice=Math.max(0,c?.pools?.findIndex(ids=>ids.includes(s.id))||0);
  }
  function rules(c){
    const rules={
      SIX:'Cinq journées, avec inversion des domiciles chaque saison. Quatre points par victoire, deux pour un nul, un pour quatre essais ou une défaite de sept points ou moins. Le Grand Chelem ajoute trois points. La Triple Couronne récompense la nation britannique ou irlandaise victorieuse des trois autres. La dernière place vaut la Cuillère de bois.',
      SOUTH:(c.rounds===3?'Trois journées en année de Coupe du monde.':'Six journées en matchs aller-retour.')+' Bonus offensif pour trois essais de plus que l’adversaire et défensif pour une défaite de sept points ou moins.',
      OTHER:'Championnat simulé à quatorze sélections. Chaque nation affronte une fois les treize autres. Les résultats des tournées et du Mondial sont indépendants de ce classement.',
      WORLD:'Six poules de quatre, puis huitièmes de finale pour les deux premiers de chaque poule et les quatre meilleurs troisièmes. Les perdants des demi-finales se disputent le bronze. Nouvelle édition tous les quatre ans.',
      CHAMPIONS:'Huit places par championnat entre Top 14, Premiership et URC. Le classement précédent départage les candidats, avec priorité aux champions encore en première division. La première année, la force des clubs sert de référence. Dans chaque poule de six, chaque club rencontre quatre adversaires hors de sa ligue. Les quatre premiers avancent en huitièmes. Le cinquième rejoint la Challenge Cup.',
      CHALLENGE:'Format adapté aux seize autres clubs du Top 14, de Premiership et de l’URC. Deux poules de huit et quatre matchs par club. Les six premiers de chaque poule et les quatre cinquièmes de Champions Cup accèdent aux huitièmes de finale.',
      LIONS:'Une sélection commune de joueurs anglais, écossais, gallois et irlandais effectue une tournée tous les quatre ans. Le plus grand nombre de victoires sur les trois tests décide de la série. Les équipes peuvent partager la série.',
      WARMUP:'Les vingt-quatre sélections disputent deux matchs de préparation. Les résultats n’entrent pas dans le calcul des points de poule au Mondial.',
      SUMMER:'Les sélections se retrouvent en juillet pour une tournée amicale. Les années où les Lions partent en tournée, leurs quatre nations et le pays hôte suivent un calendrier séparé.',
      AUTUMN:'Trois tests par équipe avant les rencontres de l’hiver. Les résultats servent à évaluer la forme du groupe et ne donnent aucun point de championnat.'
    };
    return rules[c.id]||'';
  }
  function cupHeader(c){
    const next=c.fixtures.find(f=>!f.score&&includes(f,s.id));
    const upcoming=next||c.fixtures.find(f=>!f.score);
    const played=c.fixtures.filter(f=>f.score).length;
    const teamsText=c.id==='LIONS'?'3 tests':(c.pools?c.pools.flat().length:c.teams.length)+' équipes';
    const details=c.pools?c.pools.length+' poules':c.rounds+' journées';
    const edition=c.id==='SIX'?s.year+1:c.id==='WORLD'?short(c.host)+' '+s.year:c.international&&c.id==='OTHER'||['CHAMPIONS','CHALLENGE'].includes(c.id)?season():s.year;
    let right='';
    if(c.champion)right=`<div class="cp-feature">${mark(c.champion,50)}<div><small>Vainqueur</small><strong>${short(c.champion)}</strong></div></div>`;
    else if(c.done)right=`<div class="cp-feature">${icon('circle-check',24)}<div><small>${c.series?'Série partagée':'Tournée terminée'}</small><strong>${c.series?c.series.join(' – '):played+' matchs'}</strong></div></div>`;
    else if(upcoming)right=`<div class="cp-feature">${mark(upcoming.home,37)}${mark(upcoming.away,37)}<div><small>${next?'Votre prochain match':'À suivre'} · ${when(upcoming.week,'date')}</small><strong>${short(upcoming.home)} – ${short(upcoming.away)}</strong></div></div>`;
    return `<section class="panel cp-paper">
      <div class="cp-cover">
        <div class="cp-head"><span class="cp-symbol">${icon(c.friendly?'globe':'trophy',29)}</span>
        <div><small>${edition} · ${teamsText}${c.id==='LIONS'?'':' · '+details}</small><h2>${esc(title(c.id))}</h2></div></div>
        ${right}
      </div>
      <details class="cp-rules"><summary>Format et qualification</summary><p>${rules(c)}</p></details>
    </section>`;
  }
  function games(c,matches,showDate){
    return matches.map(f=>{
      const active=includes(f,s.id),mine=active&&f.details;
      const name=mine?'button':'div';
      const score=f.score?f.score.join(' – '):'VS';
      const subtitle=[showDate?when(f.week,'date'):'',f.group!==undefined||f.ko?f.stage:'',
        f.shootout?'T.a.b. '+f.shootout.join('–'):'',mine?'Voir le bilan':''].filter(Boolean).join(' · ');
      return `<${name} class="cp-fixture${active?' cp-mine':''}" ${mine?'data-act="game" data-id="'+f.week+'"':''}>
      ${subtitle?'<small>'+esc(subtitle)+'</small>':''}
      <span class="cp-scoreboard"><span class="cp-name">${short(f.home)}</span>${mark(f.home)}
      <span class="cp-middle${f.score?' cp-finished':''}">${score}</span>${mark(f.away)}<span class="cp-name">${short(f.away)}</span></span>
      </${name}>`;
    }).join('');
  }
  function roundsPanel(c){
    const choices={};
    const round=c.fixtures.find(f=>!f.score)?.round||c.fixtures.at(-1)?.round;
    const active=roundChoice||String(round);
    for(const f of c.fixtures)if(!choices[f.round])choices[f.round]=labelRound(f)+' · '+when(f.week);
    if(c.teams.includes(s.id))choices.mine='Mon parcours';
    const rows=c.fixtures.filter(f=>active==='mine'?includes(f,s.id):f.round===Number(active));
    return `<section class="panel">
      ${headline('Rencontres',sel('cpRound',choices,active,'Journée à afficher'))}
      ${games(c,rows,active==='mine')}
    </section>`;
  }
  function distinctionsView(entry){
    const data=[['sweep','Grand Chelem'],['crown','Triple Couronne'],['spoon','Cuillère de bois'],['runner','Finaliste'],['bronze','Bronze']];
    return data.filter(([field])=>entry[field]).map(([field,label])=>
      `<span class="row">${label} ${mark(entry[field],20)} <b>${short(entry[field])}</b></span>`).join('');
  }
  function board(c){
    if(c.friendly)return '';
    if(c.id==='LIONS'){
      const scores=c.teams.map(t=>c.fixtures.filter(f=>winner(f)===t).length);
      return `<section class="panel">${headline('Victoires en série')}<div class="cp-series">
      ${mark(c.teams[0],42)}<b>${scores.join(' – ')}</b>${mark(c.teams[1],42)}</div><p class="padtext">Les Lions regroupent les internationaux d’Angleterre, d’Irlande, d’Écosse et du pays de Galles.</p></section>`;
    }
    const group=groupChoice;
    const rows=c.pools?groups(c)[group]:Calendar.table(c);
    const select=c.pools?sel('cpGroup',Object.fromEntries(c.pools.map((_,g)=>[g,'Poule '+letter(g)])),group,'Choix de la poule'):'';
    const lim={CHAMPIONS:4,CHALLENGE:6,WORLD:2}[c.id];
    const prize=distinctionsView(c);
    return `<section class="panel">${headline('Classement',select)}
      <div class="scroll"><table class="cp-board"><thead><tr><th>#</th><th>Équipe</th><th>J</th><th>V</th><th>N</th><th>D</th><th>Diff.</th><th title="Bonus">B</th><th>Pts</th></tr></thead><tbody>
      ${rows.map((r,i)=>{
        const state=i<lim?'cp-go':i===lim&&c.id!=='CHALLENGE'?'cp-next':'';
        return `<tr class="${state}${notice(r.id)}" data-act="team" data-id="${esc(r.id)}"><td>${i+1}</td>
        <td><div class="row">${mark(r.id,22)}${short(r.id)}</div></td><td>${r.played}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
        <td>${signed(r.diff)}</td><td>${r.bonus}</td><td><b>${r.pts}</b></td></tr>`;
      }).join('')}</tbody></table></div>
      ${lim?`<div class="cp-legend"><span>Huitièmes</span>${c.id==='CHALLENGE'?'':'<span>'+(c.id==='WORLD'?'Classement des troisièmes':'Repêchage en Challenge Cup')+'</span>'}</div>`:''}
      ${prize?'<div class="cp-palms">'+prize+'</div>':''}
    </section>`;
  }
  function qualifiers(c){
    if(!['CHAMPIONS','WORLD'].includes(c.id))return '';
    const world=c.id==='WORLD',rows=tier(groups(c),world?2:4);
    return `<section class="panel">${headline(world?'Troisièmes de poule':'Repêchage',tag('4 places'))}
    ${rows.map((r,i)=>`<div class="cp-qualifier row${notice(r.id)}"><span class="${i<4?'positive':'muted'}">${i+1}</span>${mark(r.id,22)}<b class="stretch">${short(r.id)}</b>
    <small>${letter(r.g)} · ${signed(r.diff)} diff.</small><b>${r.pts} pts</b></div>`).join('')}</section>`;
  }
  function historyView(){
    const archive=s.cupHistory||[];
    const filter=archiveMode===true?'':archiveMode;
    const menu=sel('cpHistory',{'':'Toutes les compétitions',...Object.fromEntries(
      Object.entries(titles).filter(([id])=>!['SUMMER','WARMUP','AUTUMN'].includes(id)))},filter,'Filtre du palmarès');
    const shown=archive.filter(entry=>!filter||entry.id===filter);
    return `<section class="panel">${headline('Palmarès',menu,'trophy')}
    ${shown.map(entry=>{
      const final=entry.result;
      const detail=final?`${short(final[0])} ${final[1]} – ${final[2]} ${short(final[3])}${final.length>4?' · T.a.b. '+final.slice(4).join('–'):''}`:entry.series?'Série · '+entry.series.join(' – '):'';
      const extras=distinctionsView(entry);
      return `<div class="cp-record${notice(entry.winner)}">
        <div class="row between wrap"><div><small>${season(entry.season)}</small><b>${esc(title(entry.id))}</b></div>
        <div class="row">${entry.winner?mark(entry.winner,32)+'<b>'+short(entry.winner)+'</b>':'Série partagée'}</div></div>
        ${detail?'<p>'+detail+'</p>':''}${extras?'<div class="cp-palms">'+extras+'</div>':''}
      </div>`;
    }).join('')||empty('Les titres apparaîtront ici à la fin de chaque compétition.')}</section>`;
  }
  function view(){
    const available=allCups();
    if(!available.length)return `<section class="panel pad"><h2>La saison est déjà engagée</h2><p>Les nouvelles compétitions débuteront en juillet. Les résultats du calendrier en cours restent inchangés.</p></section>`;
    if(context!==s.cal||contextId!==s.id||!available.some(c=>c.id===choice)){
      context=s.cal;contextId=s.id;archiveMode=false;
      const next=Sim.next(s);
      const initial=available.find(c=>c.id===next?.cup)||available.find(c=>c.id==='WORLD'&&c.teams.includes(s.id)&&!c.done)||
        available.find(c=>c.teams.includes(s.id))||available.find(c=>c.id==='CHAMPIONS')||available[0];
      resetChoice(initial);
    }
    const c=available.find(item=>item.id===choice);
    const sorted=available.slice().sort((a,b)=>Number(b.teams.includes(s.id))-Number(a.teams.includes(s.id)));
    const menu=sel('cpCurrent',Object.fromEntries(sorted.map(v=>[v.id,title(v.id)+(v.teams.includes(s.id)?' · '+get(s.id).abbr:'')])),c.id,'Compétition');
    const action=archiveMode?btn('cp-toggle','Retour à la saison','chevron-left'):btn('cp-toggle','Palmarès','medal');
    const score=typeof bestScorers==='function'?bestScorers(c):'';
    const gallery=archiveMode?historyView():`${cupHeader(c)}
      <div class="${c.friendly?'':'cp-columns'}">
      ${c.friendly?'':`<div class="stack">${board(c)}${qualifiers(c)}</div>`}
      ${roundsPanel(c)}</div>${score}`;
    return `<div class="cp-root stack">
    <div class="cp-picker">${menu}${action}</div>${gallery}</div>`;
  }
  function action(act,d){
    if(act!=='cp-toggle')return false;
    archiveMode=!archiveMode;
    render();
    return true;
  }
  function change(el){
    switch(el.id){
      case 'cpCurrent':resetChoice(allCups().find(c=>c.id===el.value));archiveMode=false;break;
      case 'cpRound':roundChoice=el.value;break;
      case 'cpGroup':groupChoice=Number(el.value);break;
      case 'cpHistory':archiveMode=el.value||true;break;
      default:return false;
    }
    render();
    return true;
  }
  return {labels,title,nations,season:startSeason,index,update,view,action,change};
})();
