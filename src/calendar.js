/* Calendrier de jeu. La semaine 1 commence le premier samedi de juillet.
   Les fenêtres sont simulées, indépendantes du calendrier officiel. */
const Calendar = (() => {
  'use strict';
  const regular = 'Saison régulière';
  const range = (first, last) => Array.from({length: last - first + 1}, (_, i) => first + i);
  const formats = {
    TOP14: {
      weeks: [10,11,12,13,14,16,17,21,22,23,24,25,27,28,29,30,31,34,38,40,41,43,44,45,47,48],
      finals: [49,50,52], size: 14, qualify: 6
    },
    PROD2: {
      weeks: [...range(7,17), ...range(21,25), ...range(27,31), 34,38, ...range(40,46)],
      finals: [47,48,50], size: 16, qualify: 6
    },
    NAT:{weeks:[...range(6,17),...range(21,27),...range(30,40)], finals:[42,44,46],size:16,qualify:6},
    NAT2C:{weeks:[...range(7,17),...range(21,31)],finals:[],size:12,qualify:0},
    NAT2D:{weeks:[...range(7,17),...range(21,31)],finals:[],size:12,qualify:0},
    NAT2A:{weeks:[...range(7,17),...range(21,31)],finals:[],size:12,qualify:0},
    NAT2B:{weeks:[...range(7,17),...range(21,31)],finals:[],size:12,qualify:0},
    PREM: {
      weeks: [13,14,15,16,17,21,23,24,25,28,29,30,31,38,40,43,46,48],
      finals: [50,52], size: 10, qualify: 4
    },
    URC: {
      weeks: [13,14,15,16,17,21,22,23,24,27,29,30,31,38,40,42,44,46],
      finals: [47,49,51], size: 16, qualify: 8
    },
    SR: {weeks: range(33,48), finals: [49,50,51], size: 11, qualify: 6},
    JPN: {
      weeks: [24,25,27,28,29,30,31,33,34,35,36,37,39,40,41,42,43,44],
      finals: [45,46,48], size: 12, qualify: 6
    },
    SIX: {weeks: [2,3,18,19,20,32,33,35,36,37], finals: [39], size: 6, qualify: 2},
    SOUTH: {weeks: [1,2,3,5,6,8,9,18,19,20], finals: [22], size: 6, qualify: 2}
  };

  function draw(ids, key) {
    // Un tirage par championnat, reproductible même en l'absence des autres.
    let x = 0x811c9dc5;
    for (const c of key) x = Math.imul(x ^ c.charCodeAt(0), 0x01000193);
    const copy = ids.slice();
    for (let i = copy.length - 1; i; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((i + 1) * x / 4294967296);
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }

  // Méthode du cercle. Le pivot fictif donne un exempt si l'effectif est impair.
  function roundRobin(ids) {
    const ring = ids.slice();
    const pivot = ring.length % 2 ? null : ring.pop();
    const n = ring.length;
    return ring.map((team, r) => {
      const pairs = [];
      if (pivot !== null) pairs.push(r % 2 ? [team,pivot] : [pivot,team]);
      for (let i = 1; i <= (n-1)/2; ++i) {
        const a = ring[(r+i)%n], b = ring[(n+r-i)%n];
        pairs.push(i%2 ? [a,b] : [b,a]);
      }
      return pairs;
    });
  }

  // Onze franchises, 10 rencontres uniques + 4 retours par équipe. Deux
  // cycles sur les indices donnent exactement deux réceptions supplémentaires.
  function pacificReturns(ids, firstLeg) {
    const hosts = new Map();
    for (const round of firstLeg) for (const [a,b] of round) {
      if (!hosts.has(a)) hosts.set(a,new Set());
      hosts.get(a).add(b);
    }
    const rounds = [[],[],[],[],[]];
    for (const [start,stride,index] of [[0,1,0],[3,2,2]]) {
      for (let i = 0; i < ids.length; ++i) {
        const a = ids[(start+i*stride)%ids.length];
        const b = ids[(start+(i+1)*stride)%ids.length];
        const week = i === ids.length-1 ? 4 : index + i%2;
        rounds[week].push(hosts.get(a).has(b) ? [b,a] : [a,b]);
      }
    }
    // Répartir les onze repos sur cinq dates sans programmer deux fois une équipe.
    for (const index of [2,0]) {
      const busy = new Set(rounds[4].flat());
      const i = rounds[index].findIndex(([a,b]) => !busy.has(a) && !busy.has(b));
      if (i >= 0) rounds[4].push(rounds[index].splice(i,1)[0]);
    }
    return [rounds[1],rounds[0],rounds[4],rounds[3],rounds[2]];
  }

  function fixture(week, round, stage, [home,away]) {
    return {week, round, stage, home, away, score:null, tries:null};
  }

  function create(year, teams, seed = 0) {
    const leagues = [];
    for (const [id, spec] of Object.entries(formats)) {
      const members = teams.filter(t => t.league === id).map(t => t.id);
      if (!members.length) continue;
      if (new Set(members).size !== members.length) throw Error('Équipe en double dans '+id);
      const ids = draw(members, year+'-'+id+'-'+seed);
      const firstLeg = roundRobin(ids);
      const returns = id === 'SR' && members.length === spec.size
        ? pacificReturns(ids, firstLeg)
        : firstLeg.slice(0, Math.max(0,spec.weeks.length-firstLeg.length))
          .map(pairs => pairs.map(([a,b]) => [b,a]));
      const schedule = firstLeg.concat(returns);
      if (schedule.length > spec.weeks.length) throw Error('Trop d’équipes dans '+id);
      const fixtures = schedule.flatMap((pairs, i) =>
        pairs.map(pair => fixture(spec.weeks[i],i+1,regular,pair)));
      leagues.push({id, teams:members, rounds:schedule.length, fixtures, champion:null});
    }
    return {year,leagues};
  }

  // Les phases finales ne modifient jamais le classement de la saison régulière.
  function table(league) {
    const rows = new Map(league.teams.map(id => [id, {
      id, played:0, w:0, d:0, l:0, pf:0, pa:0, diff:0, tries:0, bonus:0, pts:0
    }]));
    const french = ['TOP14','PROD2','NAT','NAT2A','NAT2B','NAT2C','NAT2D'].includes(league.id);
    const defensiveGap=['TOP14','PROD2'].includes(league.id)?5:7;
    const marginBonus = french || league.id==='SOUTH' || league.id === 'SR' || league.id === 'JPN';
    for (const f of league.fixtures) {
      if (!f.score || f.stage !== regular) continue;
      for (let s = 0; s < 2; ++s) {
        const t = rows.get(s ? f.away : f.home);
        const scored = f.score[s], allowed = f.score[1-s], gap = scored-allowed;
        const tries = f.tries || [0,0];
        const attack = marginBonus ? tries[s]-tries[1-s] >= 3 : tries[s] >= 4;
        const defence = gap < 0 && gap >= -defensiveGap;
        const bonus = Number(attack) + Number(defence);
        ++t.played;
        ++t[gap > 0 ? 'w' : gap < 0 ? 'l' : 'd'];
        t.pf += scored;
        t.pa += allowed;
        t.diff += gap;
        t.tries += tries[s]; if(french)t.tryDiff=(t.tryDiff||0)+tries[s]-tries[1-s];
        t.bonus += bonus;
        t.pts += (gap > 0 ? 4 : gap === 0 ? 2 : 0) + bonus;
      }
    }
    if(league.id==='SIX'&&league.international)for(const r of rows.values())if(r.w===5){r.pts+=3;r.bonus+=3}
    for(const t of rows.values())t.pts-=league.deductions?.[t.id]||0;
    const tie=new Map();
    if(french)for(const f of league.fixtures){
      if(f.stage!==regular||!f.score||rows.get(f.home).pts!==rows.get(f.away).pts)continue;
      for(const [i,id] of [f.home,f.away].entries()){
        const gap=f.score[i]-f.score[1-i],tries=f.tries||[0,0],td=tries[i]-tries[1-i];
        const d=tie.get(id)||[0,0,0];
        d[0]+=(gap>0?4:gap===0?2:gap>=-defensiveGap?1:0)+Number(td>=3);
        d[1]+=gap;d[2]+=td;tie.set(id,d);
      }
    }
    const compare=(a,b)=>{
      if(b.pts!==a.pts)return b.pts-a.pts;
      if(french){
        const x=tie.get(a.id)||[0,0,0],y=tie.get(b.id)||[0,0,0];
        const direct=y[1]-x[1]||y[2]-x[2];
        return y[0]-x[0]||(defensiveGap===7?direct:0)||b.diff-a.diff||direct||b.tryDiff-a.tryDiff||b.pf-a.pf||b.tries-a.tries;
      }
      return b.diff-a.diff||b.w-a.w||b.tries-a.tries||b.pf-a.pf;
    };
    return Array.from(rows.values()).sort(compare);
  }

  function winner(f) {
    if (!f.score) return null;
    if (f.score[0] !== f.score[1]) return f.score[0] > f.score[1] ? f.home : f.away;
    // Un résultat à égalité attend le vainqueur des tirs au but.
    return f.winner === f.home || f.winner === f.away ? f.winner : null;
  }

  function update(league) {
    if (league.international||league.id.startsWith('NAT2')||league.champion != null) return league;
    if (league.teams.length === 1) {
      league.champion = league.teams[0];
      return league;
    }
    const last = league.fixtures[league.fixtures.length-1];
    if (!last || !last.score || league.fixtures.some(f => !f.score)) return league;
    const spec = formats[league.id];
    const rank = table(league).map(t => t.id);
    const seeding = (a,b) => rank.indexOf(a)-rank.indexOf(b);
    function add(stage,pairs) {
      const offset = stage === 'Finale' ? 1 : stage === 'Demi-finale' ? 2 : 3;
      const week = spec.finals[spec.finals.length-offset];
      for (const pair of pairs) {
        const f=fixture(week,last.round+1,stage,pair.slice().sort(seeding));
        if((stage==='Finale'&&['TOP14','PROD2','NAT'].includes(league.id))||(league.id==='TOP14'&&stage==='Demi-finale')){
          f.neutral=true;f.venue=league.id==='TOP14'&&stage==='Finale'?'Stade de France':'Terrain neutre';
        }
        league.fixtures.push(f);
      }
    }
    if (last.stage === regular) {
      const n = Math.min(spec.qualify, rank.length);
      const [a,b,c,d,e,f,g,h] = rank;
      if (n === 8) add('Quart de finale', [[a,h],[d,e],[b,g],[c,f]]);
      else if (n >= 6) add('Barrage', league.id === 'SR'
        ? [[a,f],[b,e],[c,d]] : [[d,e],[c,f]]);
      else if (n >= 4) add('Demi-finale', [[a,d],[b,c]]);
      else add('Finale',[[a,b]]);
      return league;
    }
    const matches = league.fixtures.filter(f => f.round === last.round);
    const qualified = matches.map(winner);
    if (qualified.includes(null)) return league;
    const [a,b,c,d] = qualified;
    if (last.stage === 'Finale') league.champion = a;
    else if (last.stage === 'Demi-finale') add('Finale',[[a,b]]);
    else if (last.stage === 'Quart de finale') add('Demi-finale',[[a,b],[c,d]]);
    else if (league.id === 'SR') {
      // Repêchage du perdant le mieux classé des trois barrages.
      const saved = rank.slice(0,6).find(id => !qualified.includes(id));
      qualified.sort(seeding);
      add('Demi-finale',[[qualified[0],saved],[qualified[1],qualified[2]]]);
    } else add('Demi-finale',[[rank[0],a],[rank[1],b]]);
    return league;
  }

  return {create, table, update};
})();
