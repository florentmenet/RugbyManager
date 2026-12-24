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
