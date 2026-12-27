'use strict';
const assert = require('node:assert/strict');
require('./setup');

const game = Sim.create('oyonnax');
const [junior, departure] = game.academy;
const initialCount = game.academy.length;
const wages = Sim.wages(game);
const budget = game.budget;

// Exercer le rendu qui bloquait la fiche de tout joueur généré.
const emptyMarkup = () => '';
Object.assign(global, {s: game, tag: emptyMarkup, bar: emptyMarkup, btn: emptyMarkup, opt: emptyMarkup});
assert.match(Sport.profile(junior), /Gabarit initial estimé/);

game.cap = wages + junior.wage - 1;
assert.match(Sim.promote(game, junior), /Plafond/);
assert.equal(game.academy.length, initialCount);
assert.equal(game.players[junior.id], undefined);
game.cap++;
assert.equal(Sim.promote(game, junior), '');
assert.equal(Sim.wages(game), game.cap);
assert.equal(game.players[junior.id].contract, 3);
assert.equal(game.players[junior.id].club, game.id);
assert.ok(Sim.release(game, junior));
assert.equal(Sim.release(game, departure), '');
assert.ok(Sim.release(game, departure));
assert.ok(Sim.promote(game, departure));
assert.equal(game.academy.length, initialCount - 2);
assert.equal(game.players[departure.id].club, '');
assert.equal(game.players[departure.id].contract, 0);
assert.equal(Sim.cost(departure), 0);
assert.equal(Sim.wages(game), game.cap);
assert.equal(game.budget, budget);
assert.match(Sport.profile(departure), /Gabarit initial estimé/);

// Une deuxième observation doit préserver les fourchettes du rapport précédent,
// même si le réseau progresse ou si l’on recharge entre les rapports.
const scout = game.scouts[0];
const job = {months: 6, nat: 'FRA', profile: 'foot'};
game.week = 4;
Youth.month(game, job, scout);
const prospect = game.prospects[0];
const firstDate = prospect.observedAt;
assert.equal(prospect.previous, undefined);
prospect.keep = true;
game.week = 8;
Youth.month(game, job, {...scout, precision: 8});
assert.equal(prospect.previous.when, firstDate);
assert.equal(prospect.samples, 3);
assert.equal(prospect.observedAt, firstDate + 4);
assert.ok(prospect.previous.level[0] <= prospect.p.rating && prospect.p.rating <= prospect.previous.level[1]);
assert.ok(prospect.previous.potential[0] <= prospect.p.pot && prospect.p.pot <= prospect.previous.potential[1]);
const reloaded = Sim.rebuild(JSON.parse(JSON.stringify(game)));
assert.deepEqual(reloaded.prospects[0].previous, prospect.previous);
const legacy = reloaded.prospects[0];
delete legacy.previous;
delete legacy.observedAt;
reloaded.week = 12;
Youth.month(reloaded, job, scout);
assert.equal(legacy.previous.when, undefined);
assert.equal(legacy.previous.level.length, 2);
assert.equal(legacy.previous.potential.length, 2);
assert.equal(Youth.accept(reloaded, legacy.p.id, true), '');
assert.ok(reloaded.academy.includes(legacy.p));
console.log('Centre de formation, profils générés et historique de détection validés.');
