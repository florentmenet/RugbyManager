'use strict';
const assert = require('node:assert/strict');
require('./setup');

const game = Sim.create('oyonnax');
const start = Business.day(game);
assert.equal(Agenda.date(1, game.year).getMonth(), 6);
assert.equal(Agenda.monthEnd(game), 4);
assert.equal(Agenda.monthEnd({...game, week: 5}), 9);

const p = Sim.squad(game)[0];
const bid = {type: 'bid', id: p.id, from: game.id, to: 'stade-toulousain', fee: 100, end: start + 4};
game.deals.push(bid);
game.prospects.push({p: game.academy[0], until: start + 4});
const expiring = until => Agenda.expiring(game, until).map(a => a.type);
// Une offre expire le samedi indiqué. Un candidat est encore disponible ce jour-là.
assert.deepEqual(expiring(4), []);
assert.deepEqual(expiring(5), ['offer']);
assert.deepEqual(expiring(6), ['offer', 'prospect']);
p.neg = {club: game.id, source: p.club, year: game.year, end: start + 2, counter: {pay: 100}};
assert.deepEqual(expiring(5), ['negotiation', 'offer']);

const star = Sim.all(game).find(player => player.name === 'Marcus Smith');
const race = {...bid, type: 'race', id: star.id, from: star.club};
game.deals.push(race);
assert.equal(Agenda.actionable(game, race), false);
assert.deepEqual(expiring(6), ['negotiation', 'offer', 'prospect']);
assert.equal(Agenda.actionable(game, {...bid, from: 'stade-toulousain'}), false);

// Le rapport de la quatrième semaine appartient à juillet, même si on
// retourne au bureau le premier samedi d'août.
const scout = game.scouts[0];
game.jobs.push({youth: true, remaining: 4, staff: scout.id});
const reports = () => Agenda.expectedReports(game, Agenda.monthEnd(game));
const july = reports();
assert.deepEqual(july.map(r => [r.due, r.type, r.detail]), [[4, 'youth', scout.name]]);
assert.deepEqual(expiring(0), ['negotiation', 'offer']);
game.coach.offers.push({id: 'select-FRA', budget: 1200});
Office.take(game, 'select-FRA');
Office.swap(game);
assert.equal(game.id, 'select-FRA');
assert.deepEqual(reports(), july);
// La France joue dès le premier samedi. Le retour précède les deux échéances.
assert.equal(Sim.next(game).week, 1);
assert.deepEqual(expiring(0), []);
assert.deepEqual(expiring(5), ['negotiation', 'offer']);
assert.equal(Agenda.actionable(game, race), false);
assert.equal(Agenda.actionable(game, bid), true);
game.alt.jobs[0].remaining = 2;
assert.equal(reports()[0].due, 2);
assert.deepEqual(expiring(3), ['negotiation']);
assert.deepEqual(expiring(6), ['negotiation', 'offer', 'prospect']);
game.week = 5;
assert.deepEqual(expiring(6), ['prospect']);
assert.equal(Agenda.actionable(game, bid), false);
game.week = 52;
game.academy[0].age = 21;
assert.ok(Agenda.decisions(game).some(a => a.type === 'academy' && a.due === 53));
assert.ok(!expiring(53).includes('academy'));
console.log('Feuille de route, délais de réponse et double mandat validés.');
