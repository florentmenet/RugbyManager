# RugbyManager — Cahier des charges consolidé

Les exigences de base B01 à B40 (numérotation originale dans la partie A) sont une reconstitution, non une liste originale vérifiée. Les améliorations A01 à A40 (numérotation originale dans la partie B) sont les propositions fournies par le commanditaire. En cas de conflit, privilégier les décisions explicites récentes et demander clarification si nécessaire. Les étoiles indiquent les priorités exprimées, non un état de réalisation. Auditer le dépôt, préserver les fonctionnalités, tester chaque modification, travailler sur une branche dédiée. Les exemples sont illustratifs.

## Partie A — Socle existant et exigences reconstituées

# RugbyManager --- Cahier des charges pour une IA de développement

**Version de référence :** archive RugbyManager(1).zip, 22 décembre
2026. **Statut :** 40 exigences reconstituées à partir du README, de la
structure du projet et des tests de calendrier et de carrière ; la liste
originale de Codex n'est pas disponible. Ce document ne constitue pas un
audit de conformité.

## Mission et contexte

Tu es chargé de reprendre ou de reconstruire RugbyManager, un jeu de
gestion de rugby à XV en français. Le joueur incarne un
entraîneur-manager de club ou un sélectionneur national. Il doit pouvoir
gérer une carrière durable, prendre des décisions sportives et
économiques, suivre les joueurs et observer les conséquences de ses
décisions. Il ne s'agit pas d'un jeu d'action où l'on contrôle
directement les rugbymen. Si le dépôt florentmenet/RugbyManager est
accessible, commence par examiner sa version actuelle ; sinon demande
l'archive de référence. Ne remplace pas les fonctionnalités existantes
par des maquettes. Les données réelles de départ et les valeurs simulées
doivent être distinguées. Les exigences ci-dessous décrivent le
périmètre à préserver ; toute évolution non spécifiée doit être signalée
avant d'être décidée.

## 40 exigences fonctionnelles et techniques

### A --- Expérience et architecture

**EX-01 --- Application autonome.** Fournir RugbyManager.html utilisable
dans un navigateur moderne, hors ligne, sans serveur ni dépendance
externe à l'exécution.

*Validation :* Ouvrir le fichier sans réseau et accéder au jeu.

**EX-02 --- Interface de gestion.** Présenter une interface française
avec tableau de bord, navigation latérale et accès aux rubriques
adaptées au rôle. Conserver les ressources visuelles locales.

*Validation :* Naviguer entre les écrans sans erreur ni écran factice.

**EX-03 --- Partie de découverte.** À la première ouverture, proposer le
Stade Toulousain après cinq journées de Top 14, avant la réception de
Bordeaux Bègles à Ernest-Wallon.

*Validation :* Vérifier équipe, adversaire et avancement initial.

**EX-04 --- Nouvelle carrière.** Permettre de saisir le nom du manager,
choisir une compétition et une équipe ; démarrer le premier samedi de
juillet 2026.

*Validation :* Créer une carrière de club puis une carrière nationale.

**EX-05 --- Deux rôles distincts.** En club : contrats, transferts,
staff, formation. En sélection : convocations et gestion sportive, sans
prolongation de contrats de club.

*Validation :* Vérifier que les actions réservées au club ne sont pas
proposées au sélectionneur.

### B --- Monde sportif et saisons

**EX-06 --- Six championnats de clubs.** Inclure Top 14 (14 clubs), Pro
D2 (16), Premiership (10), URC (16), Super Rugby Pacific (11), Japan
Rugby League One (12), soit 79 clubs.

*Validation :* Contrôler les effectifs de chaque compétition.

**EX-07 --- Deux compétitions nationales.** Tournoi européen : France,
Angleterre, Irlande, Galles, Écosse, Italie. Coupe intercontinentale :
Afrique du Sud, Nouvelle-Zélande, Australie, Argentine, Fidji, Japon.

*Validation :* Vérifier les 12 sélections et leur répartition.

**EX-08 --- Calendriers réguliers.** Matchs par club : 26, 30, 18, 18,
14, 18 respectivement ; 10 par sélection. Équilibrer domicile/extérieur
et éviter les doubles rencontres la même semaine.

*Validation :* Exécuter calendar.test.js et vérifier les volumes.

**EX-09 --- Phases finales.** Qualifiés : 6, 6, 4, 8, 6, 6 dans le même
ordre ; deux premiers de chaque compétition nationale en finale.
Départager les égalités en élimination directe.

*Validation :* Chaque compétition produit un champion sans modifier le
classement régulier.

**EX-10 --- Classements et bonus.** Appliquer les règles propres à
chaque compétition ; en France victoire 4, nul 2, bonus offensif à trois
essais de plus, défensif à cinq points ou moins.

*Validation :* Vérifier les cas de bonus du test calendrier.

**EX-11 --- Temps et simulation parallèle.** Saison de 52 semaines ;
continuer jusqu'au prochain match, simuler une semaine, quatre semaines
ou la fin de saison ; simuler aussi les autres équipes.

*Validation :* Vérifier que les journées avancent et que les résultats
sont enregistrés.

**EX-12 --- Intersaison et promotion.** Autoriser la saison suivante
uniquement après la fin de saison ; champion Pro D2 promu, dernier Top
14 relégué. Régénérer le calendrier.

*Validation :* Vérifier échanges de divisions et passage à la semaine 1.

**EX-13 --- Carrière durable et palmarès.** Permettre des saisons
successives sans limite fixe ; conserver champions et historique,
anticiper retraites et fins de contrat.

*Validation :* Tester au moins 20 saisons consécutives.

### C --- Joueurs et composition

**EX-14 --- Base initiale.** Conserver les 4 033 joueurs recensés et les
données de départ ; identifier les âges et pays estimés, et distinguer
les renforts fictifs.

*Validation :* Contrôler la présence des données et la traçabilité dans
docs/sources.md.

**EX-15 --- Convocations nationales.** Constituer un groupe de 23 à 36
joueurs admissibles, modifiable en saison. Un pays estimé ne suffit pas
à rendre un joueur admissible.

*Validation :* Refuser les joueurs non éligibles et les doublons.

**EX-16 --- Feuille de match.** Aligner 15 titulaires et 8 remplaçants
distincts, appartenant au groupe et non blessés.

*Validation :* Vérifier les 23 identifiants avant chaque rencontre.

**EX-17 --- Composition interactive.** Permettre les échanges de joueurs
et une optimisation tenant compte du poste, de la forme et de la
condition physique.

*Validation :* Tester un échange puis une optimisation valide.

**EX-18 --- Capitaine et buteur.** Permettre leur désignation ; tous
deux doivent appartenir au XV titulaire.

*Validation :* Contrôler leur présence après modification du XV.

**EX-19 --- Fiche joueur et recherche.** Afficher identité, poste, âge,
niveau, potentiel connu, performances et informations de carrière ;
rechercher par nom, club ou pays.

*Validation :* Ouvrir une fiche depuis une recherche et vérifier les
données.

### D --- Simulation des rencontres

**EX-20 --- Tactique.** Permettre le choix du plan de jeu et de
l'intensité ; distinguer jeu au près et grand large, et tenir compte de
la météo.

*Validation :* Vérifier que les consignes sont prises en compte par le
moteur.

**EX-21 --- Match interactif.** Proposer coup d'envoi, lecture à vitesse
variable, pause et avance de cinq minutes.

*Validation :* Vérifier que les contrôles agissent sur la progression du
match.

**EX-22 --- Mi-temps.** Permettre de revoir les consignes à la pause
avant de reprendre.

*Validation :* Modifier une tactique à la mi-temps puis poursuivre.

**EX-23 --- Remplacements.** Autoriser huit changements définitifs ;
sélectionner le joueur sortant et son remplaçant.

*Validation :* Refuser un neuvième changement ou une réentrée interdite.

**EX-24 --- Simulation de fin.** Permettre de confier la fin du match et
les rotations restantes à l'adjoint.

*Validation :* Obtenir un résultat final valide sans dépasser les
limites.

**EX-25 --- Validation et résultats.** Retour au bureau pour valider la
journée ; conserver score, statistiques et temps forts dans Calendrier →
Résultats.

*Validation :* Vérifier la cohérence entre résultat, calendrier et
classement.

### E --- Économie et recrutement

**EX-26 --- Budget et plafond salarial.** Séparer budget disponible et
marge salariale annuelle. Exprimer les offres en milliers d'euros. Un
joueur libre requiert un salaire.

*Validation :* Refuser les offres dépassant les enveloppes applicables.

**EX-27 --- Marché des transferts.** Filtrer par poste, âge, niveau,
compétition et pays ; permettre la consultation des fiches et les
négociations.

*Validation :* Combiner les filtres et ouvrir une négociation.

**EX-28 --- Offres et contrats.** Négocier indemnité, salaire et durée
de 1 à 5 ans sans dépasser la retraite. Refuser les offres insuffisantes
; mettre à jour budget et club après accord.

*Validation :* Tester offres refusées puis acceptées et vérifier les
mouvements.

**EX-29 --- Fins de contrat.** Afficher les contrats expirants,
permettre les prolongations individuelles et groupées avec sélection et
contrôle de la marge ; libérer les non-renouvelés.

*Validation :* Vérifier la décrémentation et le départ à échéance.

**EX-30 --- Favoris et supervision.** Ajouter ou retirer un joueur des
favoris depuis sa fiche ; retrouver la liste dans Supervision.

*Validation :* Vérifier la persistance des favoris et le nettoyage des
retraités.

**EX-31 --- Staff et missions.** Deux recruteurs en parallèle ;
observation 1 semaine/15 k€, profils 3 semaines/40 k€, jeunes 5
semaines/80 k€. Recruter du staff ; ne pas remplacer un recruteur
occupé.

*Validation :* Contrôler coûts, durées, occupation et qualité des
rapports.

**EX-32 --- Prospection internationale.** Permettre la recherche de
jeunes dans 33 pays ; sans pays choisi, prospecter dans celui du club.

*Validation :* Vérifier la nationalité des jeunes détectés.

**EX-33 --- Centre de formation.** Responsable de formation améliorant
connaissance et progression ; six espoirs chaque été ; promotion avec
contrat de trois saisons ; départ des jeunes encore au centre à 22 ans.

*Validation :* Vérifier arrivée, promotion et libération à l'âge limite.

### F --- Progression et suivi

**EX-34 --- Niveau et potentiel.** Niveau actuel sur 99 ; potentiel au
moins égal au niveau et au plus 99. Fourchette en cas d'incertitude,
valeur exacte pour le groupe.

*Validation :* Vérifier les bornes et le resserrement après observation.

**EX-35 --- Entraînement.** Progression hebdomadaire selon âge,
entraînement et minutes ; programme Développement U23 pour les 23 ans ou
moins ; progression intensive avec fatigue supplémentaire.

*Validation :* Comparer progression et fatigue selon les programmes.

**EX-36 --- Potentiel dynamique.** À l'intersaison, professionnels de
moins de 28 ans : au moins 750 minutes et forme ≥ 6,5 donnent +1 à +3
(max 99) ; sous 150 minutes, perte possible jusqu'à 3.

*Validation :* Tester les deux profils et préserver potentiel ≥ niveau.

**EX-37 --- Vieillissement et générations.** Déclin possible dès 31 ans
; retraite entre 38 et 42 ans ; nouvelles générations avec noms adaptés
au pays et année de génération.

*Validation :* Vérifier absence de réapparition des retraités et
cohérence des noms.

**EX-38 --- Historique et statistiques.** Conserver chaque fin de saison
niveau, potentiel connu, minutes, essais et points pour groupe, centre
et favoris. Classements de marqueurs propres à la compétition ; fiche
cumulant club et sélection.

*Validation :* Vérifier historique et séparation des périmètres
statistiques.

### G --- Persistance et livraison

**EX-39 --- Sauvegarde et ergonomie.** Sauvegarde automatique dans un
emplacement local ; export/import JSON pour changer de partie ou de
navigateur. Raccourcis / et Échap hors match et simulation, sans
interférer avec les champs.

*Validation :* Exporter puis réimporter une carrière et tester les
raccourcis.

**EX-40 --- Construction et tests.** Conserver sources, données, assets,
licences et documentation. Construire le HTML avec python3
tools/build.py ; exécuter node tests/calendar.test.js et node
tests/career.test.js.

*Validation :* Livrer le HTML reconstruit, les résultats des tests et
les éventuelles limites.

## Consignes de reprise pour l'IA

1.  Examiner README.md, docs/sources.md, src/ et tests/ avant toute
    modification. Le HTML autonome est généré : privilégier les
    modifications dans les sources, puis reconstruire.
2.  Cartographier les 40 exigences : satisfaite, partielle, absente ou
    non vérifiée. Justifier chaque statut par un chemin de fichier, un
    test ou une observation reproductible.
3.  Préserver les données existantes, les sauvegardes compatibles autant
    que possible, les licences et les fonctionnalités. Ne pas inventer
    des joueurs réels, des règles officielles ou des résultats vérifiés.
    Les formats adaptés au jeu doivent être signalés.
4.  Corriger les écarts par étapes, sans régression. Ne pas publier sur
    GitHub ni écraser une branche sans instruction explicite. Signaler
    les décisions non spécifiées.
5.  Livrer les sources complètes, RugbyManager.html, les commandes de
    lancement et de tests, une synthèse des changements et une matrice
    de conformité. Tester aussi visuellement l'interface dans un
    navigateur si possible ; sinon indiquer que cette vérification reste
    à faire.

## Repères techniques

-   src/app.js : interface principale ; src/engine.js : simulation de
    carrière ; src/calendar.js : calendrier et compétitions ;
    src/match.js : moteur de match ; src/live.js et src/lineup.js :
    match en direct et composition.
-   data/ : joueurs, clubs, nations, effectifs et compléments de
    nationalité ; assets/ : ressources locales et licences ; docs/ :
    sources et documentation.
-   tests/calendar.test.js et tests/career.test.js : contrôles
    automatisés existants ; tools/build.py : assemblage du HTML
    autonome.

**Limite documentaire :** les 40 identifiants EX-01 à EX-40 sont une
numérotation nouvelle. Les critères de validation sont des consignes
proposées pour la reprise, et non des résultats de tests attestés dans
ce document. Les exigences originales de Codex devront être rapprochées
de cette version si elles sont retrouvées.


## Partie B — 40 améliorations fournies par le commanditaire

💡 Mes propositions d'amélioration
🏉 1. Un mercato beaucoup plus réaliste
1 — Réputation des clubs ⭐
Chaque club posséderait une réputation sur cinq étoiles, évoluant selon ses résultats.

Par exemple, tu commences avec Aurillac.
Saison	Résultat	Réputation
2026	12ᵉ de Pro D2	⭐
2028	Champion de Pro D2	⭐⭐
2030	8ᵉ de Top 14	⭐⭐⭐
2032	Champion de France	⭐⭐⭐⭐
2035	Champion d'Europe	⭐⭐⭐⭐⭐
Progressivement, des joueurs qui refusaient de rejoindre ton club commenceraient à s'intéresser à ton projet.
2 — Négociations approfondies avec les joueurs
Les joueurs pourraient avoir différentes exigences :
- Être titulaire indiscutable.
- Devenir capitaine.
- Participer à la Champions Cup.
- Obtenir une prime à la signature.
- Disposer d'une clause de départ en cas de relégation.
- Rejoindre un club proche de leur pays d'origine.
- Obtenir une augmentation automatique en cas de montée.
Un joueur pourrait également rompre les négociations si tes propositions sont trop éloignées de ses attentes.
3 — Les prêts de joueurs ⭐
Particulièrement intéressant pour la Pro D2.

Tu pourrais demander à Toulouse de te prêter un jeune demi d'ouverture de 19 ans ayant :
- 72 de général.
- 91 de potentiel.
- Très peu de temps de jeu dans son club.
Tu pourrais négocier la répartition du salaire, la durée du prêt et une éventuelle option d'achat.
4 — Une véritable concurrence sur le marché
Les autres clubs pourraient également :
- Faire des offres pour tes joueurs.
- Recruter les joueurs que tu supervises.
- Surenchérir sur tes propositions.
- Approcher tes joueurs en fin de contrat.
- Recruter en fonction de leurs besoins sportifs.
Tu pourrais perdre une pépite au dernier moment parce que Bordeaux lui propose un meilleur projet.
5 — Les joueurs mécontents et les demandes de départ
Un joueur pourrait demander à te rencontrer pour différentes raisons.
Message de ton agent

« Mon client estime que son temps de jeu ne correspond pas aux engagements pris lors de sa signature. Il souhaite quitter le club si sa situation ne s'améliore pas. »

Tu aurais plusieurs réponses possibles, avec des conséquences sur son moral et sa confiance envers toi.
🌱 2. Un centre de formation exceptionnel
6 — Des profils de recherche spécifiques ⭐
En envoyant tes recruteurs, tu pourrais préciser le type de joueur recherché.
Profil recherché	Caractéristiques privilégiées
Monstre physique	Puissance, poids, percussion
Ailier explosif	Vitesse, accélération, appuis
Buteur	Précision, puissance au pied
Gratteur	Plaquage, défense, récupération
Meneur de jeu	Vision, passes, intelligence
Spécialiste de la touche	Taille, détente, placement
Pilier dominant	Force, mêlée, endurance
Joueur polyvalent	Adaptabilité à plusieurs postes
7 — Des rapports de recrutement progressifs
Un recruteur pourrait découvrir un jeune sans connaître immédiatement son véritable niveau.

Premier rapport — Septembre
🇳🇿 Liam Thompson, 16 ans
Poste : demi d'ouverture
Général estimé : 48–67
Potentiel estimé : 72–94

Troisième rapport — Novembre
Général estimé : 57–62
Potentiel estimé : 84–93

Sixième rapport — Février
Général estimé : 60–62
Potentiel estimé : 89–92

Tu pourrais à chaque instant décider de :
- 🟢 Recruter le joueur.
- 🟡 Continuer son observation.
- 🔴 Abandonner la piste.
Avec le risque qu'un autre club le recrute avant toi.
8 — Les générations dorées ⭐
Certaines années, ton centre pourrait sortir une génération exceptionnelle de trois ou quatre joueurs très prometteurs.

Une notification pourrait apparaître :
Une génération exceptionnelle se prépare !

Le responsable du centre estime que cette promotion pourrait être la meilleure de l'histoire du club.

À l'inverse, certaines promotions seraient beaucoup moins intéressantes.
9 — Le championnat Espoirs
Ton centre de formation disposerait de sa propre équipe, avec :
- Un classement.
- Des matchs simulés.
- Des statistiques individuelles.
- Un entraîneur des Espoirs.
- Des phases finales.
- Des performances influençant la progression.
Tu pourrais ainsi découvrir qu'un jeune ailier a marqué 24 essais en 18 matchs et mérite sa chance avec les professionnels.
10 — Les infrastructures du centre
Tu pourrais investir progressivement dans :
- Les terrains d'entraînement.
- La salle de musculation.
- Le centre médical.
- Les équipements de récupération.
- Le réseau international de recrutement.
- La qualité de l'encadrement.
Chaque infrastructure aurait cinq à dix niveaux d'amélioration.
📊 3. Des joueurs beaucoup plus détaillés
11 — De véritables caractéristiques individuelles ⭐⭐⭐
C'est probablement l'une des améliorations les plus importantes.

Aujourd'hui, le jeu repose principalement sur une note générale. J'aimerais ajouter une véritable fiche technique à chaque joueur.

Exemple fictif d'évaluation d'Antoine Dupont :
Caractéristique	Note
Vitesse	92
Accélération	96
Puissance	86
Endurance	94
Passe	98
Vision du jeu	98
Jeu au pied	90
Plaquage	91
Grattage	89
Appuis	96
Discipline	87
Leadership	95
Sang-froid	97
Mêlée	35
Touche	42
Ces caractéristiques influenceraient directement le moteur de match.

Un pilier noté 85 et un ailier noté 85 auraient donc des qualités complètement différentes.
12 — Les traits de personnalité et spécialités
Certains joueurs posséderaient des aptitudes particulières.
- ⚡ Fusée — accélération exceptionnelle.
- 🧱 Muraille — spécialiste des plaquages.
- 🎯 Sniper — précision au pied.
- 🧠 Maestro — vision du jeu supérieure.
- 🦍 Bulldozer — redoutable après contact.
- 🧊 Sang-froid — performant dans les grands matchs.
- 👑 Leader naturel — améliore le moral collectif.
- 🔥 Super-sub — particulièrement efficace lorsqu'il entre en cours de match.
- 🚑 Fragile — davantage exposé aux blessures.
- 🟨 Indiscipliné — risque accru de cartons.
- 💎 Prodige — progression précoce.
- 🐢 Éclosion tardive — progression importante après 25 ans.
13 — Un potentiel dynamique encore plus développé ⭐
Le potentiel pourrait évoluer davantage selon :
- Les performances individuelles.
- Le temps de jeu.
- La qualité des entraînements.
- Le moral.
- Les blessures.
- Les sélections internationales.
- La qualité des infrastructures.
- La personnalité du joueur.
Un jeune initialement projeté à 82 pourrait finalement atteindre 92 après plusieurs saisons exceptionnelles.

Inversement, un immense espoir pourrait ne jamais confirmer.
14 — La reconversion des joueurs
Tu pourrais entraîner certains joueurs à changer de poste.

Par exemple :
- Un ailier vieillissant devient arrière.
- Un centre puissant devient troisième ligne.
- Un demi d'ouverture devient centre.
- Un deuxième ligne devient troisième ligne aile.
La durée et la réussite dépendraient des caractéristiques physiques et techniques.
15 — Taille, poids et évolution physique
Chaque joueur posséderait sa taille et son poids.

Un jeune de 17 ans pourrait encore grandir et prendre de la masse musculaire jusqu'à ses 22 ans.

Tu pourrais également choisir un programme de préparation physique particulier.
🏆 4. De nouvelles compétitions
16 — Champions Cup et Challenge Cup ⭐⭐⭐
Pour moi, c'est indispensable.

Les clubs européens se qualifieraient selon leurs résultats en championnat.

Tu pourrais ainsi réaliser :
- Le doublé Top 14 – Champions Cup.
- Une épopée européenne avec un petit club.
- Une victoire en Challenge Cup.
- Une qualification européenne dès ta première saison après une montée.
Avec des calendriers qui t'obligeraient à faire tourner ton effectif.
17 — Le véritable Tournoi des Six Nations
Avec notamment :
- Cinq journées.
- Alternance domicile et extérieur.
- Grand Chelem.
- Triple Couronne.
- Cuillère de bois.
- Bonus offensifs et défensifs.
18 — La Coupe du monde de rugby ⭐⭐⭐
Organisée tous les quatre ans, à partir de 2027.

Avec :
- 24 nations.
- Phases de poules.
- Huitièmes de finale.
- Quarts de finale.
- Demi-finales.
- Petite finale.
- Finale.
Tu pourrais préparer ta sélection plusieurs années à l'avance et essayer de remporter la Coupe du monde 2031 avec une génération que tu as toi-même formée en club.
19 — Les tournées internationales
- Tournée d'été.
- Tournée d'automne.
- Rugby Championship.
- British & Irish Lions.
- Matchs de préparation à la Coupe du monde.
20 — Ajout de la Nationale et de la Nationale 2
Pour permettre des carrières encore plus longues.

Imagine commencer avec un petit club de Nationale 2 et remporter la Champions Cup quinze saisons plus tard.
💼 5. Une véritable carrière d'entraîneur
21 — Les propositions d'emploi ⭐⭐⭐
Tu ne serais plus obligé de rester toute ta carrière dans le même club.

Tu pourrais recevoir des propositions comme :
Le RC Toulon souhaite vous rencontrer

Après votre excellente saison à la tête de Colomiers, le président du RCT souhaite vous confier son projet sportif.

Durée proposée : 3 ans
Budget de recrutement : 8,5 M€
Objectif : qualification en demi-finale du Top 14.

Tu pourrais accepter, négocier ou refuser.
22 — Le licenciement
Le président fixerait des objectifs en fonction du niveau de ton équipe.
- Assurer le maintien.
- Terminer dans les six premiers.
- Remporter le championnat.
- Développer trois jeunes du centre.
- Respecter la masse salariale.
Une mauvaise série pourrait entraîner une réunion avec la direction, puis éventuellement ton licenciement.

Tu pourrais ensuite chercher un nouvel emploi.

Cette fonctionnalité pourrait être désactivable.
23 — Ta réputation personnelle d'entraîneur
Tu aurais ta propre fiche de manager avec :
- Ton âge.
- Ta nationalité.
- Ton expérience.
- Tes anciens clubs.
- Ton pourcentage de victoires.
- Tes trophées.
- Tes records.
- Ta réputation mondiale.
Cette réputation déterminerait les clubs et sélections qui souhaitent te recruter.
24 — Une double carrière club et sélection ⭐⭐⭐
Pour approfondir ta demande, je proposerais un véritable système d'offres internationales.

Par exemple :
Réputation	Sélections susceptibles de te contacter
★☆☆☆☆	Petites nations émergentes
★★☆☆☆	Espagne, Portugal, Uruguay
★★★☆☆	Géorgie, Fidji, Japon
★★★★☆	Italie, Écosse, Argentine
★★★★★	France, Nouvelle-Zélande, Afrique du Sud
Tu pourrais passer de ton espace club à ton espace sélection grâce à un bouton en haut de l'écran.

Il faudrait également gérer les conflits de calendrier et les doublons internationaux.
🧠 6. Un moteur de match plus immersif
25 — Un match animé en 2D ⭐⭐⭐
C'est l'une des fonctionnalités que j'aimerais le plus ajouter.

Un terrain vu du dessus avec :
- Les 30 joueurs représentés par des maillots ou des marqueurs.
- Le ballon qui circule.
- Les déplacements offensifs et défensifs.
- Les mêlées.
- Les touches.
- Les rucks.
- Les percées.
- Les essais.
- Les transformations.
Avec différentes vitesses de simulation et un mode temps forts.

Je développerais cette fonctionnalité progressivement pour conserver une simulation cohérente.
26 — Des décisions tactiques pendant les matchs
À certains moments importants, le jeu pourrait se mettre en pause.

Par exemple :
78ᵉ minute — Toulouse 23-25 Bordeaux

Pénalité obtenue à 38 mètres des poteaux.

Que souhaitez-vous faire ?

- 🎯 Tenter les trois points.
- 🏉 Chercher la pénaltouche.
- 💪 Demander une mêlée.
- ⚡ Jouer rapidement à la main.
Ta décision pourrait complètement changer l'issue de la rencontre.
27 — Des tactiques beaucoup plus approfondies
En attaque
- Jeu au près.
- Jeu au large.
- Occupation territoriale.
- Pick and go.
- Mauls portés.
- Jeu après contact.
En défense
- Défense inversée.
- Défense glissée.
- Montée agressive.
- Défense resserrée.
- Pression sur le demi d'ouverture.
En conquête
- Priorité à la mêlée.
- Contestation en touche.
- Choix des sauteurs.
- Organisation des mauls.
- Banc en 5-3, 6-2 ou 7-1.
28 — Une météo réellement déterminante
Un match sous une pluie battante à Bayonne favoriserait davantage le jeu au pied et la conquête.

Un match sur terrain sec favoriserait les équipes rapides et techniques.

Le vent influencerait également les tentatives de pénalité et les transformations.
💰 7. La gestion financière et les infrastructures
29 — Le Salary Cap et les JIFF ⭐
Pour rendre le championnat français beaucoup plus réaliste :
- Plafond salarial différencié selon la division.
- Gestion du nombre de joueurs JIFF.
- Statut JIFF distinct de la nationalité.
- Avantages liés à la formation.
- Contrôles de conformité de l'effectif.
Le système pourrait être activé ou désactivé au début de la carrière.
30 — La gestion du stade
Tu pourrais :
- Agrandir ton stade.
- Construire de nouvelles tribunes.
- Améliorer les loges VIP.
- Modifier le prix des billets.
- Améliorer la pelouse.
- Construire un nouveau stade.
L'affluence dépendrait des résultats, de l'adversaire et de la popularité du club.
31 — Les sponsors et les finances détaillées
Avec des revenus et dépenses mensuels :
- Billetterie.
- Droits télévisés.
- Sponsors.
- Vente de maillots.
- Primes de compétition.
- Salaires.
- Entretien des infrastructures.
- Transferts.
Tu pourrais négocier différents contrats de sponsoring selon tes ambitions.
📰 8. Un univers vivant
32 — Un véritable journal du rugby ⭐
Une nouvelle rubrique avec des actualités générées en fonction de ce qui se passe dans ta partie.
RUGBY ACTU — 14 juin 2032

📰 Le Stade Toulousain sacré champion de France pour la troisième année consécutive.

📰 Antoine Dupont annonce que la saison prochaine sera sa dernière.

📰 Une pépite de 19 ans affole les compteurs en Pro D2.

📰 La Rochelle officialise le recrutement du capitaine des All Blacks.

Les actualités seraient liées aux véritables événements de ta sauvegarde.
33 — Les récompenses individuelles
À la fin de chaque saison :
- Meilleur joueur du monde.
- Meilleur joueur du Top 14.
- Meilleur joueur de Pro D2.
- Meilleur espoir.
- Meilleur entraîneur.
- Meilleur marqueur d'essais.
- Meilleur réalisateur.
- XV type de chaque championnat.
- XV mondial de l'année.
34 — Les légendes et le musée du club ⭐
Chaque club posséderait une rubrique historique comprenant :
- Les anciens champions.
- Les meilleurs marqueurs de son histoire.
- Les joueurs les plus capés.
- Les plus grandes victoires.
- Les plus grosses défaites.
- Les transferts les plus coûteux.
- Les joueurs formés au club devenus internationaux.
- Les maillots retirés en hommage aux légendes.
Imagine retrouver en 2045 un joueur que tu avais recruté à 16 ans en 2027 et découvrir qu'il est devenu le meilleur marqueur de l'histoire de ton club.
35 — Les rivalités et les derbys
Certains matchs auraient une importance particulière :
- Toulouse – Bordeaux.
- Bayonne – Biarritz.
- Toulouse – Castres.
- Racing 92 – Stade Français.
- Clermont – Brive.
- Toulon – Montpellier.
Avec une affluence supérieure, davantage de pression et des conséquences plus importantes sur le moral des supporters.
36 — Les anciens joueurs deviennent entraîneurs
Lorsqu'un joueur prend sa retraite, il pourrait devenir :
- Entraîneur adjoint.
- Recruteur.
- Responsable du centre de formation.
- Entraîneur des avants.
- Entraîneur des trois-quarts.
- Spécialiste du jeu au pied.
- Entraîneur principal d'un autre club.
Tu pourrais par exemple engager Antoine Dupont comme entraîneur des trois-quarts après sa retraite.
🎮 9. Les petits détails qui changeraient tout
37 — Un comparateur de joueurs
Sélectionner deux joueurs et comparer leurs caractéristiques sur un graphique radar, leurs statistiques, leur potentiel et leur coût salarial.
38 — Plusieurs emplacements de sauvegarde
Pour pouvoir mener simultanément :
- Une carrière avec Toulouse.
- Une carrière de reconstruction avec Béziers.
- Une carrière de sélectionneur.
- Une partie avec un club créé.
39 — Créer son propre club
Choisir son nom, sa ville, ses couleurs, son blason, son stade, sa division de départ et son budget initial.
40 — Un mode défi
Des scénarios particuliers avec des objectifs précis.
- La remontada — sauver un club dernier du championnat à dix journées de la fin.
- Made in France — remporter le Top 14 uniquement avec des joueurs français.
- La Masia du rugby — gagner la Champions Cup uniquement avec des joueurs formés au club.
- Du village à l'Europe — partir de Nationale et devenir champion d'Europe.
- Le Graal français — remporter la Coupe du monde avec la France.
- Moneyball — gagner le championnat avec la plus petite masse salariale.
