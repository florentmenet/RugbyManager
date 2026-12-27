# Les divisions françaises en 2026–2027

Les documents officiels ci-dessous expliquent les règles sportives de départ. Le calendrier du jeu utilise des semaines simulées. Les décisions administratives, contrôles financiers et refus d’accession réels ne sont pas reproduits.

## Montées et descentes

| Échelon | Champion | Finaliste battu | Bas du classement de la saison régulière |
| --- | --- | --- | --- |
| Top 14 | Champion de France | Vice-champion | Le 14ᵉ descend. Le 13ᵉ joue chez le finaliste battu de Pro D2. |
| Pro D2 | Monte en Top 14 | Reçoit le 13ᵉ du Top 14 | Le 16ᵉ descend. Le 15ᵉ joue chez le finaliste battu de Nationale. |
| Nationale | Monte en Pro D2 | Reçoit le 15ᵉ de Pro D2 | Aucune descente en 2027, passage de 14 à 16 clubs. |
| Nationale 2 | Monte en Nationale | Monte également en Nationale | Le format passe de 24 à 48 clubs en 2027. |

Le vainqueur de chaque match d’accession joue dans la division supérieure la saison suivante. Le perdant évolue dans la division inférieure. Les deux finalistes de Nationale 2 accèdent tous les deux à la Nationale. La finale décide du titre.

- [LNR, Livre 2, Sportif et compétitions, version consolidée au 1er juillet 2026](https://assets.lnr.fr/3/0/4/6/9/8/LIVRE-2_Sportif-et-Comp%C3%A9titions_2627_V2_703069b00e686885076f1b627c8c5441.pdf), articles 2007, 2008, 2013 à 2015, 2031 et 2034.
- [FFR, livret 2026–2027 de Nationale](https://api.www.ffr.fr/wp-content/uploads/2026/08/2026-2027_nationale_livret-de-la-competition-1.pdf), sections 3 à 5.
- [FFR, livret 2026–2027 de Nationale 2](https://api.www.ffr.fr/wp-content/uploads/2026/08/2026-2027_nationale-2_livret-de-la-competition-2.pdf), pages 4 à 7.
- [FFR, livret 2026–2027 de Fédérale 1](https://api.www.ffr.fr/wp-content/uploads/2026/08/2026-2027_federale-1_livret-de-la-competition.pdf), pages 6 à 8.
- [FFR, Règlements généraux, titre III](https://api.www.ffr.fr/wp-content/uploads/2026/04/rg-2026-27-titre-iii.pdf), articles 341 et 343.

En Top 14, Pro D2 et Nationale, les deux premiers attendent les vainqueurs des rencontres 4ᵉ contre 5ᵉ et 3ᵉ contre 6ᵉ. En Nationale 2, les deux premiers de chaque poule entrent en quarts. Les clubs classés du 3ᵉ au 6ᵉ rang disputent des barrages croisés. Les quarts se jouent sur un match, les demies en aller-retour et la finale en terrain neutre. Le barème fédéral retient les points terrain pour l’aller-retour, bonus inclus.

La victoire vaut quatre points, le nul deux. L’écart de trois essais donne le bonus offensif. Le bonus défensif s’applique jusqu’à cinq points de retard dans les deux divisions professionnelles et sept points dans les deux divisions fédérales. En cas d’égalité, les confrontations directes priment. Les critères fédéraux privilégient ensuite la différence de marque et d’essais des confrontations directes avant la différence de marque générale. La LNR place la différence de marque générale avant les deux différences particulières.

## Ce qui relève de la simulation

La FFR prévoit la montée de vingt-six équipes de Fédérale 1 pour constituer la Nationale 2 à quarante-huit clubs. La règle associe les six premiers de chaque poule et les deux vainqueurs de barrages aller-retour entre septièmes. Le jeu ne simule pas toute la Fédérale 1. Les vingt-six clubs intégrés sont tirés des classements intermédiaires de la saison 2026–2027 sur [It’s Rugby](https://itsrugby.fr/competitions/federale-1/), avec Issoire et Limoges comme vainqueurs fictifs des deux barrages. Ce choix ne préjuge pas du classement officiel de fin de saison. À partir de 2027–2028, les poules, les phases finales et la récurrence de deux échanges entre Nationale et Nationale 2 relèvent des règles du jeu.

## Effectifs et gabarits

Les listes [Nationale](https://itsrugby.fr/competitions/nationale/) et [Nationale 2](https://itsrugby.fr/competitions/nationale-2/) comprennent 1 561 joueurs distincts sur 38 clubs. Les 26 clubs de réserve disposent de 942 fiches supplémentaires. Les pages des clubs français sont indiquées ci-dessous. Les identifiants It’s Rugby et les noms complets normalisés permettent de retirer les doublons avec la base de départ. Les fiches sans poste exploitable sont écartées. Les 200 âges manquants de Nationale et Nationale 2 et les 297 de la réserve utilisent la médiane de leur poste dans le club, ou 25 ans si elle est indisponible. Les pays non documentés sont signalés comme estimés.

Le fichier `data/gabarits.json` associe 5 425 noms de joueurs aux tailles en centimètres et masses en kilogrammes de leurs fiches publiques It’s Rugby ou Japan Rugby League One. Parmi eux, 3 677 figurent dans les six premières divisions jouables, 1 167 en Nationale ou Nationale 2 et 581 en réserve. Les homonymes ambigus sont écartés. Les gabarits non documentés sont modélisés. Les autres sources figurent dans [le dossier de provenance](sources.md).

Les fichiers sont livrés avec le jeu. Pour les reconstruire à partir des pages publiques avec Python 3, lxml et curl, lancer `python3 tools/federal.py`, puis `python3 tools/gabarits.py` depuis la racine du jeu. Les publications peuvent évoluer après le relevé.

## JIFF et plafond salarial

Le [Livre 4 de la LNR](https://www.lnr.fr/documentation/regulation-administrative-economique-livre-4regulation-administrative-economique-livre-4), articles 4016 à 4018, distingue le parcours de formation de la nationalité. Dans le règlement réel, trois saisons de formation homologuées ou cinq saisons de licence française avant la limite d’âge prévue peuvent ouvrir le statut JIFF. Les listes consultées ne précisent pas ce parcours. Les statuts individuels sont donc simulés et ne constituent pas une indication réglementaire sur les joueurs réels.

La moyenne cible de JIFF en championnat est de 16, avec un maximum de 13 non-JIFF inscrits. Ces valeurs sont de 13 et 15 pour les promus, puis de 14,5 et 14 en deuxième saison après maintien. La grille de retrait de points va de six à douze points au démarrage de la saison suivante. Les dérogations liées aux sélections et aux indisponibilités, la liste automatique et le coût de dérogation en simulation sont simplifiés. Le plafond de référence du Top 14 passe de 11 M€ en 2026–2027 à 11,3 M€ en 2029–2030 par paliers de 100 k€. Les autres enveloppes sont des paramètres d’équilibrage. Le jeu garantit les contrats en cours. La [version 2.1](../README.md) ajoute une marge de jouabilité de 6 % de la référence, ou 3 % en mode renforcé. Cette marge relève de la simulation.

## Sources par club

### Nationale

- [SOC Rugby Savoie Mont Blanc](https://itsrugby.fr/equipes/chambery/)
- [Rugby Club Massy Essonne](https://itsrugby.fr/equipes/massy/)
- [US Carcassonne](https://itsrugby.fr/equipes/carcassonne/)
- [Rugby Club Orléans](https://itsrugby.fr/equipes/orleans/)
- [Rouen Normandie Rugby](https://itsrugby.fr/equipes/rouen/)
- [Stade Montois Rugby](https://itsrugby.fr/equipes/mont-de-marsan/)
- [Club Athlétique Périgueux Dordogne](https://itsrugby.fr/equipes/perigueux/)
- [Sporting Club Albigeois](https://itsrugby.fr/equipes/albi/)
- [RC Suresnes](https://itsrugby.fr/equipes/suresnes/)
- [Club Sportif Bourgoin-Jallieu](https://itsrugby.fr/equipes/bourgoin/)
- [Olympique Marcquois Rugby](https://itsrugby.fr/equipes/marcq-en-baroeul/)
- [Club Sportif de Vienne Rugby](https://itsrugby.fr/equipes/vienne/)
- [Rennes Étudiants Club Rugby](https://itsrugby.fr/equipes/rennes/)
- [US Bressane Pays de L’Ain](https://itsrugby.fr/equipes/us-bressane/)

### Nationale 2

- [Stade Nantais](https://itsrugby.fr/equipes/nantes/)
- [Stade Langonnais](https://itsrugby.fr/equipes/langon/)
- [Club Sportif Annonay](https://itsrugby.fr/equipes/annonay/)
- [Servette Rugby Club de Genève](https://itsrugby.fr/equipes/servette-geneve/)
- [Floirac Rive Droite Rugby](https://itsrugby.fr/equipes/floirac/)
- [Rugby Club Savoie Rumilly](https://itsrugby.fr/equipes/rumilly/)
- [U.S. Salles](https://itsrugby.fr/equipes/salles/)
- [Saint-Médard-en-Jalles rugby club](https://itsrugby.fr/equipes/saint-medard/)
- [Stade Métropolitain](https://itsrugby.fr/equipes/stade-metropolitain/)
- [Association Sportive Mâconnaise](https://itsrugby.fr/equipes/macon/)
- [Union Drancy Saint-Denis Rugby 93](https://itsrugby.fr/equipes/drancy/)
- [Union Sportive Marmandaise](https://itsrugby.fr/equipes/marmande/)
- [Rugby Club Aubenas Vals](https://itsrugby.fr/equipes/aubenas/)
- [Rugby Club Auch](https://itsrugby.fr/equipes/auch/)
- [Saint Jean de Luz Olympique Pays Basque](https://itsrugby.fr/equipes/saint-jean-de-luz/)
- [Rugby Club Nîmes Gard](https://itsrugby.fr/equipes/nimes/)
- [Sporting Club Graulhetois](https://itsrugby.fr/equipes/graulhet/)
- [Union Sportive Tyrossaise](https://itsrugby.fr/equipes/tyrosse/)
- [Peyrehorade Sports](https://itsrugby.fr/equipes/peyrehorade/)
- [Association Sportive Fleurantine Rugby](https://itsrugby.fr/equipes/fleurance/)
- [Avenir Valencien](https://itsrugby.fr/equipes/valence-dagen/)
- [SA Mauléonais Rugby](https://itsrugby.fr/equipes/mauleon/)
- [Union Sportive Seynoise](https://itsrugby.fr/equipes/la-seyne/)
- [Rugby Club Tricastin](https://itsrugby.fr/equipes/tricastin/)

### Réserve de Fédérale 1

- [Union Sportive Tours Rugby](https://itsrugby.fr/equipes/tours/)
- [Sporting Club Royannais](https://itsrugby.fr/equipes/st-jean-en-royans/)
- [Union Sportive Montmélianaise](https://itsrugby.fr/equipes/montmelian/)
- [Beauvais XV RC](https://itsrugby.fr/equipes/beauvais/)
- [Rugby Club de Courbevoie](https://itsrugby.fr/equipes/courbevoie/)
- [CS Nuiton](https://itsrugby.fr/equipes/nuits-saint-georges/)
- [Union Sportive Issoirienne](https://itsrugby.fr/equipes/us-issoire/)
- [AS Monaco Rugby](https://itsrugby.fr/equipes/monaco/)
- [Sporting Club Leucate-Corbières](https://itsrugby.fr/equipes/leucate-corbieres/)
- [Aviron Gruissanais](https://itsrugby.fr/equipes/gruissan/)
- [Sporting Club Mazametain](https://itsrugby.fr/equipes/mazamet/)
- [Rugby Olympique Agathois](https://itsrugby.fr/equipes/agde/)
- [Rugby Club Méditerranée Palavas](https://itsrugby.fr/equipes/palavas/)
- [Blagnac Sporting Club Rugby](https://itsrugby.fr/equipes/blagnac/)
- [Cahors Rugby Stade Cadurcien](https://itsrugby.fr/equipes/cahors/)
- [US Saint-Sulpicienne](https://itsrugby.fr/equipes/st-sulpice-sur-leze/)
- [Union Sportive L’Isloise Rugby](https://itsrugby.fr/equipes/l-isle-jourdain/)
- [Grenade Sports](https://itsrugby.fr/equipes/grenade/)
- [CA Sarladais Périgord Noir](https://itsrugby.fr/equipes/sarlat/)
- [Union Sportive et Athlétique de Limoges](https://itsrugby.fr/equipes/limoges/)
- [Stade Bagnérais](https://itsrugby.fr/equipes/bagneres/)
- [Anglet Olympique Rugby Club](https://itsrugby.fr/equipes/anglet/)
- [Union Athlétique Gujan-Mestras](https://itsrugby.fr/equipes/gujan-mestras/)
- [4 Cantons Bastides Haut-Agenais Périgord](https://itsrugby.fr/equipes/monflanquin/)
- [A.S. Soustons](https://itsrugby.fr/equipes/soustons/)
- [Football Club Oloronais](https://itsrugby.fr/equipes/oloron/)
