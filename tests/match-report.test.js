'use strict';
const assert = require('node:assert/strict');
require('./setup');

const world = Sim.create();
const fixture = Sim.next(world);
while (world.week < fixture.week) assert(Sim.tick(world));
assert(Sim.start(world));

// Les touches et mêlées volées apparaissent au crédit de l'adversaire
// dans le fil du match, mais au débit du lanceur dans le bilan.
function checkReport(match) {
  for (const kind of ['lineouts', 'scrums', 'penalties']) {
    const incidents = match.incidents[kind];
    for (const side of [0, 1]) {
      const count = match.stats[kind][side];
      const won = kind === 'penalties' ? 0 : match.stats[kind + 'Won'][side];
      assert.equal(incidents.filter(e => e.side === side).length, count - won);
    }
    for (const entry of incidents) {
      assert(entry.minute >= 1 && entry.minute <= match.minute);
      if (kind === 'penalties') continue;
      assert(match.events.some(event =>
        event.minute === entry.minute && event.side !== entry.side && event.type === kind.slice(0, -1)
      ));
    }
  }
}

for (const choice of ['touch', 'scrum']) {
  const game = JSON.parse(JSON.stringify(world.live));
  // Forcer une perte sur le choix de pénalité pour couvrir la seconde
  // voie de comptage, même si ce premier match ne propose aucune décision.
  game.minute = 10;
  game.decision = {s: 0, minute: 10, chances: {[choice]: 0}, [choice]: 0};
  assert(Match.decide(game, choice));
  const kind = choice === 'touch' ? 'lineouts' : 'scrums';
  assert.deepEqual(game.incidents[kind], [{minute: 10, side: 0, fromPenalty: true}]);
  checkReport(Match.finish(game));
}

Match.finish(world.live);
checkReport(world.live);
const expected = world.live.incidents;
assert(Sim.tick(world));
const restored = Sim.rebuild(JSON.parse(JSON.stringify(world)));
const replay = Sim.fixtures(restored).find(match => match.week === fixture.week);
assert.deepEqual(replay.details.incidents, expected);
console.log('Minutes des fautes et pertes en conquête vérifiées avant et après sauvegarde.');
