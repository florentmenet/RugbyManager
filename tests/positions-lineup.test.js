'use strict';
const assert=require('node:assert/strict');
require('./setup');

const s=Sim.create();
const players=Sim.squad(s);
const original=s.line.slice();
const at=i=>s.players[original[i]];
// Construire une feuille contrôlée, sans dépendre des postes secondaires
// naturels des joueurs de la base ni des résultats du premier match.
for(const p of players)p.secondary=[];
original.forEach((id,i)=>{s.players[id].pos=KIT[i]});
const reserve=players.filter(p=>!original.includes(p.id));

// Un même joueur peut figurer sur plusieurs lignes de couverture. Il faut
// pourtant trois personnes différentes pour remplacer toute la première ligne.
assert.equal(Rotations.coverage(s).safe,true);
at(15).secondary=['PR'];
at(17).pos='BR';
let report=Rotations.coverage(s);
assert.equal(report.roles.PR.length,2);
assert.equal(report.roles.HK.length,1);
assert.equal(report.safe,false);
at(17).pos='PR';
assert.equal(Rotations.coverage(s).safe,true);

// En cas de sortie du 10, un arrière qui maîtrise l'ouverture peut prendre
// sa place et le but. Le buteur désigné est conservé s'il reste sur le terrain.
at(21).pos='FB';
s.kicker=at(9).id;
assert.equal(Rotations.coverage(s).covered,false);
at(21).secondary=['FH','WG'];
report=Rotations.coverage(s);
assert.ok(report.covered);
assert.equal(report.opener.id,at(21).id);
assert.equal(report.kicker.id,at(21).id);
assert.equal(report.roles.WG[0].id,at(21).id);
s.kicker=at(14).id;
assert.equal(Rotations.coverage(s).kicker.id,s.kicker);

// Lors d’une réparation de la feuille, l’unique polyvalent assure le n° 10
// même si le banc demande également un centre. Le reste des choix est conservé.
for(const p of reserve)p.pos='WG';
reserve[0].pos='CE';
reserve[0].secondary=['FH'];
at(9).injury=1;
at(22).injury=1;
const fixed=Rotations.repair(s,original);
assert.equal(new Set(fixed).size,23);
assert.equal(fixed[9],reserve[0].id);
assert.equal(s.players[fixed[22]].pos,'WG');
original.forEach((id,i)=>{ if(i!==9&&i!==22)assert.equal(fixed[i],id) });
assert.deepEqual(s.line,original);

// La suggestion peut répartir les titulaires et réservistes sur tous les
// postes compatibles. Elle ne modifie pas le XV avant validation.
reserve[1].pos='CE';
reserve[2].pos='CE';
const proposed=Rotations.suggestion(s,[original]);
assert.equal(new Set(proposed).size,23);
assert.ok(proposed.every((id,i)=>Positions.canPlay(s.players[id],KIT[i])));
assert.deepEqual(s.line,original);
console.log('Polyvalence, couverture du banc et priorité aux titulaires vérifiées.');
