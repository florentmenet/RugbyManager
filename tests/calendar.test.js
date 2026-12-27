/* node tests/calendar.test.js — aucun module externe. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const calendarPath = path.join(__dirname, '../src/calendar.js');
const cal = vm.runInThisContext(fs.readFileSync(calendarPath,'utf8') + '\nCalendar;');
const sizes = {TOP14:14,PROD2:16,PREM:10,URC:16,JPN:12,SR:11,SIX:6,SOUTH:6};
const matches = {TOP14:26,PROD2:30,PREM:18,URC:18,JPN:18,SR:14,SIX:10,SOUTH:10};
const teams = Object.entries(sizes).flatMap(([league,n]) =>
  Array.from({length:n}, (_,i) => ({id:league+'-'+i, league})));
const draw = cal.create(2026,teams,42);
assert.deepEqual(draw,cal.create(2026,teams,42));
assert.notDeepEqual(draw.leagues,cal.create(2027,teams,42).leagues);
assert.equal(draw.leagues.length,8);

for (const l of draw.leagues) {
  const size = sizes[l.id], games = matches[l.id];
  assert.equal(l.teams.length,size);
  assert.equal(l.fixtures.length,size*games/2);
  assert.equal(l.rounds,l.id === 'SR' ? 16 : games);
  for (const id of l.teams) {
    const mine = l.fixtures.filter(f => f.home === id || f.away === id);
    assert.equal(mine.length,games);
    assert.equal(mine.filter(f => f.home === id).length,games/2);
    const opp = mine.map(f => f.home === id ? f.away : f.home);
    assert.equal(new Set(opp).size,size-1);
    assert(opp.every((x,i) => x !== id && x !== opp[i-1]));
    assert.equal(new Set(mine.map(f => f.home+'|'+f.away)).size,games);
  }
  assert(cal.table(l).every(row => !row.pts && !row.played));
  const before = JSON.stringify(l);
  cal.update(l);
  assert.equal(JSON.stringify(l),before);
}

// Les scores nuls sont légaux en phase régulière, puis départagés aux tirs au but.
for (let year = 2026; year <= 2060; ++year) {
  const calendar = cal.create(year,teams,42);
  for (const l of calendar.leagues) {
    let ranking;
    for (let week=1;week<=52;week++) {
      const busy = new Set();
      for (const f of l.fixtures.filter(x=>x.week===week)) {
        assert.equal(f.score,null);
        assert.equal(f.tries,null);
        for (const id of [f.home,f.away]) {
          assert(l.teams.includes(id));
          assert(!busy.has(id));
          busy.add(id);
        }
        f.score = [15,15];
        f.tries = [3,3];
        if (f.stage !== 'Saison régulière') {
          assert.equal(cal.table(l).length,l.teams.length);
          assert.deepEqual(cal.table(l),ranking);
          const length = l.fixtures.length;
          cal.update(l);
          assert.equal(l.fixtures.length,length);
          assert.equal(l.champion,null);
          f.winner = year%2 ? f.home : f.away;
        }
      }
      const n = l.fixtures.length;
      cal.update(l);
      if (l.fixtures.length > n && !ranking) ranking = cal.table(l);
      const after = l.fixtures.length;
      cal.update(l);
      assert.equal(l.fixtures.length,after);
    }
    const final = l.fixtures.at(-1);
    assert.equal(final.stage,'Finale');
    assert.equal(l.champion,final.winner);
    assert.deepEqual(cal.table(l),ranking);
    assert(ranking.every(row => row.pts===2*matches[l.id]));
  }
}

function points(id,score,tries) {
  const f = {home:'a',away:'b',stage:'Saison régulière',score,tries};
  return cal.table({id,teams:['a','b'],fixtures:[f]}).map(t=>t.pts);
}
assert.deepEqual(points('TOP14',[25,20],[3,0]),[5,1]);
assert.deepEqual(points('PROD2',[26,20],[4,2]),[4,0]);
for(const id of ['NAT','NAT2A','NAT2B','NAT2C','NAT2D']){
  assert.deepEqual(points(id,[25,18],[3,0]),[5,1]);
  assert.deepEqual(points(id,[32,24],[4,3]),[4,0]);
}
assert.deepEqual(points('PREM',[27,20],[4,4]),[5,2]);
assert.deepEqual(points('URC',[24,24],[4,3]),[3,2]);
assert.deepEqual(points('SR',[27,20],[4,1]),[5,1]);
assert.deepEqual(points('JPN',[28,20],[4,2]),[4,0]);
console.log('Calendrier validé sur 35 saisons, huit compétitions et les bonus.');
