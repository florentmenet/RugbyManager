# Rugby Manager · Version 3.1

Dirige un club ou une sélection de rugby à XV, construis ton effectif et dispute autant de saisons que tu veux. Tu peux aussi cumuler les deux fonctions en cours de carrière.

**[Télécharger le jeu en un fichier](https://github.com/florentmenet/RugbyManager/raw/refs/heads/main/RugbyManager.html)**

Ouvre `RugbyManager.html` dans un navigateur récent. Il contient les effectifs, les graphismes et le moteur du jeu. Tu peux jouer hors ligne. Si GitHub affiche la page du fichier, clique sur **Download raw file** en haut à droite. Pour poursuivre une ancienne partie, [exporte ta sauvegarde](#reprendre-une-carrière) avant de remplacer le fichier.

![L’accueil du Stade Toulousain avant la réception de Bordeaux Bègles](docs/tableau-de-bord.png)

[Équipe](docs/equipe.png) · [Composition](docs/composition.png) · [Entraînement](docs/entrainement.png) · [Profils remarqués](docs/generations.png)

## Choisir un profil technique

Ouvre **Équipe → Plans individuels** ou clique sur **Plan individuel** dans la fiche d’un joueur. Les réservistes, les jeunes du centre et les internationaux convoqués ont accès aux mêmes exercices. Choisis un joueur, puis l’un de ses postes maîtrisés. L’étoile signale son poste principal.

![Choix du profil et aperçu des gains du demi d’ouverture](docs/plans-individuels.png)

Chaque poste propose quatre orientations. Compare les aptitudes, le délai estimé et les éventuels points à réaffecter avant de cliquer sur **Appliquer le profil**. Le changement de charge, lui, prend effet dès sa sélection.

| Poste | Profils disponibles |
| --- | --- |
| Pilier | Pilier de mêlée, bélier, pilier mobile, premier relais |
| Talonneur | Lanceur de précision, talonneur gratteur, dynamiteur, patron du pack |
| Deuxième ligne | Tour de contrôle, pousseur, plaqueur de ligne, avant de liaison |
| Troisième ligne | Chasseur de ballons, n° 8 perforateur, coureur de couloir, contreur en touche |
| Demi de mêlée | Éjecteur, stratège, franc-tireur, spécialiste de la boîte |
| Demi d’ouverture | Chef d’orchestre, buteur de précision, ouvreur attaquant, gestionnaire |
| Centre | Premier centre puissant, deuxième ouvreur, verrou défensif, perceur de ligne |
| Ailier | Finisseur, ailier dézoné, ailier de puissance, chasseur de chandelles |
| Arrière | Relanceur, dernier rempart, arrière long jeu, arrière créateur |

Un **finisseur** travaille sa vitesse, ses appuis et son sang-froid. Les trois aptitudes visées peuvent gagner respectivement 4, 3 et 2 points, dans la limite de 99 par aptitude. Ces gains comptent en match, même si le général est stabilisé. Le plan ne relève pas le plafond du joueur.

- En charge **Standard**, il faut 2 semaines par point jusqu’à 22 ans, 3 semaines de 23 à 29 ans et 4 semaines à partir de 30 ans.
- **Progression intensive** accélère la spécialisation de 25 % et coûte 4 points de condition une semaine sur deux. Une blessure, la reprise progressive ou la charge **Récupération** mettent le profil en pause.
- Un changement de profil conserve les points acquis et remet à zéro le point en cours. À partir de neuf points acquis, chaque nouveau point remplace un point de l’ancienne spécialisation. L’aperçu indique les baisses attendues.

[Exemple de changement de profil](docs/reorientation.png)

## Utiliser un joueur polyvalent

Les postes secondaires sont simulés. Dans la partie de découverte, environ 82 % des joueurs sont monopostes. Certains profils sont définis individuellement et les autres sont attribués de façon stable selon le joueur et son poste. Les nouveaux espoirs peuvent aussi être polyvalents.

- Pour chercher un arrière qui couvre le 10, ouvre **Recrutement → Transferts**, choisis **Demi d’ouverture** puis **Polyvalents**. Les missions de recrutement tiennent aussi compte des postes secondaires. Pour les jeunes, le profil de détection **Polyvalent** cible directement ces joueurs.
- En **Composition**, un joueur peut porter tous les maillots qu’il maîtrise sans pénalité de placement. Par exemple, [Thomas Ramos couvre le 15 et le 10](docs/poste-secondaire.png). Les rotations et l’adjoint tiennent compte de ces possibilités. La première ligne requiert trois remplaçants distincts.
- Tu peux travailler un profil de n’importe quel poste maîtrisé. Pour changer le poste principal, utilise **Préparation physique et reconversion** dans la fiche. Une reconversion vers un poste déjà maîtrisé demande trois semaines. Les autres choix dépendent des postes proches.

Les sauvegardes 3.0 sont compatibles. Une rencontre déjà lancée conserve les postes connus au coup d’envoi. Tu peux reprendre la saison en cours et choisir tes premiers profils dès la mise à jour.

## Naviguer dans la carrière

Bascule entre **Accueil, Équipe, Recrutement, Compétitions, Club et Plus** avec les flèches gauche et droite ou les touches 1 à 6. Sur téléphone, balaie les tuiles. La touche **Échap** revient à la rubrique et **/** ouvre la recherche de joueurs.

### Préparer le prochain match

- Dans **Équipe → Composition**, clique sur deux joueurs pour les échanger entre le XV, le banc et les réservistes. Essaie un banc à 5 avants et 3 arrières ou à 6 avants et 2 arrières. **Couverture** permet de vérifier qui pourrait remplacer le 10 ou reprendre le but.
- **Duel** compare deux joueurs sur les quatre dernières semaines. **Rotations** te permet de préparer une feuille pour chacune des quatre prochaines rencontres. Tu peux modifier les choix de l’adjoint et les enregistrer.
- Dans **Équipe → Entraînement**, choisis attaque, défense, conquête ou récupération. Ajuste séparément l’intensité pour les titulaires, les remplaçants et les réservistes. Fais travailler tes 9 et 10 ensemble pour développer leurs automatismes. L’opposition du jeudi met tes réservistes à l’épreuve. Dans l’atelier de fin de match, entraîne tes joueurs à défendre une courte avance ou à chercher les derniers points.
- Dans **Composition → Coaching**, programme par exemple l’entrée d’un pilier à la 60ᵉ minute ou plus tôt après deux mêlées perdues. En direct, tu confirmes ou refuses la proposition. En simulation, l’adjoint applique la consigne si les deux joueurs sont disponibles.
- Dans **Équipe → Infirmerie**, ajuste la durée de jeu d’un joueur en reprise. Pendant trois semaines, sa charge diminue et sa récupération s’accélère. La limite initiale de 30 minutes peut être réglée de 20 à 80 minutes.

### Repérer un talent exceptionnel

Ouvre **Recrutement → Transferts**. Choisis l’année de naissance puis **Avis du staff → Profils remarqués**. Une icône en forme d’œil donne accès à un indice dans la fiche. Le même filtre existe dans ton effectif et ton centre de formation.

Un seul joueur par génération peut dépasser 99 de général. Chaque été, les recruteurs suivent jusqu’à dix joueurs du même âge. Le joueur capable d’atteindre 100 conserve cette chance en grandissant, même s’il change de club. Sa projection publique reste sur 99.

Au niveau 99, le dernier point demande au moins **600 minutes cette saison** et **6,9/10 de forme**. Ces conditions permettent de progresser, sans assurer la réussite. Un joueur à 100 renforce le collectif tant qu’il joue. Son influence cesse lors d’un remplacement ou d’une exclusion et ne se cumule pas avec celle d’un coéquipier à 100.

### Lire les nouveaux prix

Voici des exemples de simulation pour des joueurs de 26 ans sans marge de progression estimée. Les prix évoluent avec l’âge, la note et les perspectives du joueur.

| Général | Valeur sportive | Indemnité indicative pour une saison de contrat |
| --- | ---: | ---: |
| 70 | 25 000 € | 13 000 € après arrondi |
| 80 | 100 000 € | 50 000 € |
| 90 | 400 000 € | 200 000 € |

Un joueur libre ne coûte aucune indemnité. Les négociations tiennent aussi compte de la concurrence et des remplaçants disponibles chez le vendeur. Ton club peut réinvestir 80 % des ventes dans son enveloppe annuelle. Après une arrivée, il faut attendre 13 semaines pour revendre le joueur.

**Club → Finances** distingue l’enveloppe de recrutement, la trésorerie et la marge salariale annuelle. Les indemnités de transfert et de prêt consomment l’enveloppe et la trésorerie. La prime de signature est payée directement sur la trésorerie.

## Fonctions de la version 2.3

- Dans le **Centre de formation**, tu peux de nouveau ouvrir la fiche de chaque espoir, le promouvoir ou le libérer. Les deux actions sont aussi accessibles dans la liste. Avant de signer, vérifie le salaire et la marge qui te restera.
- Dans **Détection**, compare les deux derniers rapports sur un jeune. Tu vois les estimations de niveau et de potentiel à chaque date, ainsi que la date limite pour l’inviter.
- Dans **Transferts** et **Supervision**, filtre les joueurs selon leur intérêt pour un transfert définitif. La fiche précise le motif d’un refus et indique si un prêt reste possible.
- Sur le tableau de bord, ouvre **Dernier match** et déplie les touches perdues, les mêlées perdues ou les pénalités concédées. Le bilan indique la minute et l’équipe concernée pour chaque action enregistrée.
- La **Feuille de route** réunit les décisions, les rapports et les matchs du mois. Clique sur une échéance pour ouvrir le dossier. Avant de passer une date limite, tu peux traiter le dossier ou choisir de continuer quand même.

**Continuer** s’arrête à l’arrivée d’une offre sur laquelle tu peux agir ou d’un rapport de détection. Les simulations de quatre semaines ou jusqu’en juin délèguent les matchs au staff. Les dossiers déjà ouverts qui risquent d’expirer sont signalés avant le départ. Des offres reçues en cours de simulation peuvent rester sans réponse. Un barrage d’accession interrompt la simulation longue, y compris si tu reprends une partie le jour du barrage.

## Fonctions de la version 2.2

- **Direction**. Choisis un engagement sur quatre matchs. Pour miser sur la relève, donne par exemple 320 minutes cumulées aux joueurs de 23 ans ou moins. Le conseil évalue tes résultats chaque trimestre et reçoit une demande par semestre.
- **Offres et vestiaire**. Discute du rôle d’un joueur et retrouve les promesses à tenir dans Direction. Une blessure ou une mobilisation en sélection suspend le décompte des rencontres disponibles.
- **Transferts**. Ajuste l’indemnité, le salaire, la prime, le rôle et la durée du contrat. Les clubs peuvent faire une contre-offre et les joueurs peuvent mettre fin aux négociations. Chaque club concurrent dispose de sa propre enveloppe et de priorités par poste.
- **Staff**. Recrute un adjoint et des spécialistes des avants, des arrières et du jeu au pied. Choisis leurs ateliers. L’effet monte en puissance sur quatre semaines et s’applique pendant les matchs.
- **Entraînement et Composition**. Consulte le rapport sur le prochain adversaire et choisis ta causerie. L’adversaire peut modifier son plan de jeu selon le score, les exclusions et les conditions du match.
- **Finances**. Consulte les flux mensuels, la projection de juin et la réserve. La prévision tient compte des rencontres déjà programmées. Une avance sur les droits TV est remboursée en juillet avec 4 % de frais.

## Infrastructures et plafond salarial

Dans **Club → Infrastructures**, chaque ligne indique ce que le club obtient aujourd’hui et ce que les travaux apporteront. Les chiffres ci-dessous correspondent au niveau 5, par rapport au niveau 1.

| Installation | Effet maximal |
| --- | --- |
| Centre de formation | Progression accélérée de 8 %, capacité de 34 places au lieu de 28. Le bonus annuel de potentiel devient occasionnel. |
| Terrains | Progression des professionnels accélérée de 6 %. |
| Pôle médical | Chaque semaine, 5 % de chances de réduire d’une semaine une blessure qui en demande encore au moins deux. |
| Récupération | Un point de condition supplémentaire par semaine, dans la limite de 100. |
| Réseau international | Huit points de précision supplémentaires sur les rapports professionnels et des estimations plus resserrées pour les jeunes. Les talents observés gardent le même niveau. |
| Loges VIP | Jusqu’à 2,40 € supplémentaires par spectateur. |
| Pelouse | Demande de billets accrue de 3 %, dans la limite des places disponibles. |

Les nouvelles tribunes ajoutent environ 12,5 % de places, avec un minimum de 250. Un nouveau stade augmente la capacité de 30 %. Les travaux déjà réalisés restent acquis. Si ton centre dépasse la nouvelle capacité, tu conserves tous tes jeunes et tu dois libérer de la place avant une nouvelle invitation.

Le plafond salarial gagne chaque saison une marge égale à **6 % du plafond de référence de la division** en mode normal et **3 %** avec les contraintes renforcées. En 2026–2027, cela représente 660 000 € ou 330 000 € en Top 14, et 397 000 € ou 198 000 € en Pro D2. Cette marge est incluse dans l’enveloppe affichée. Changer de réglage, exporter ou recharger la partie ne la cumule pas. Les contrats signés restent garantis.

## Reprendre une carrière

**Tu viens de perdre la finale de Pro D2 dans la version 1 ?** Exporte ta sauvegarde avant de passer à la saison suivante. La version 2 rétablit le barrage manquant si la carrière est encore dans la saison de la finale. Elle ne modifie pas les saisons déjà archivées.

1. Dans l’ancien jeu, clique sur la disquette puis sur **Exporter la carrière (.json)**. Garde ce fichier comme copie de secours.
2. Ouvre la version 3.0, clique sur la disquette puis sur **Importer une carrière**. Choisis ton fichier et vérifie le club et la saison avant de confirmer.
3. Consulte **Calendrier** pour retrouver ton prochain match. La saison importée conserve son calendrier, avec le barrage éventuel. Les nouvelles divisions et coupes arrivent au changement de saison.

**Pour les sauvegardes 2.x**, les contrats signés, la trésorerie et les transactions passées sont conservés. Les offres de transfert en cours sont réévaluées. Les options d’achat déjà signées restent au prix convenu et peuvent être levées avec la trésorerie disponible, sous réserve de marge salariale. Les nouvelles charges de fonctionnement sont introduites sur trois saisons.

Les parties de la version 2.2 restent compatibles. Les anciens bilans conservent leurs totaux. Le détail des minutes est disponible pour les actions jouées en 2.3. Pour les dossiers de détection déjà ouverts, la comparaison apparaît à la prochaine observation.

Pour une partie importée de la version 2.1, le suivi des flux financiers commence à la date de reprise.

Le jeu enregistre automatiquement ta progression dans le navigateur. Dans **Plus → Sauvegardes**, tu disposes aussi de cinq emplacements. **Épingler** conserve une copie à une date précise. **Synchroniser** met à jour un emplacement à mesure que tu joues. Exporte régulièrement un fichier JSON, surtout avant de déplacer le jeu, de changer de navigateur ou d’effacer les données locales.

## Choisir ton équipe

À la première ouverture sans sauvegarde, tu diriges Toulouse avant la réception de Bordeaux Bègles. Pour commencer en juillet 2026, choisis **Plus → Nouvelle carrière**.

- **En club**, choisis parmi 117 équipes de Top 14, Pro D2, Nationale, Nationale 2, Premiership, United Rugby Championship, Super Rugby Pacific et Japan Rugby League One.
- **Pour créer ton club**, choisis la division, déplie **Créer mon club à la place d’une équipe**, saisis son nom et personnalise ses couleurs, son écusson, son stade et son budget. Clique ensuite sur le club à remplacer. Tu récupères son effectif, ses droits sportifs et son calendrier.
- **En sélection**, choisis l’une des 24 nations dans Six Nations, Rugby Championship ou Ligue internationale. Ouvre **Sélection** pour convoquer ou écarter des joueurs et composer un groupe de 23 à 36 internationaux.

**Pour cumuler les deux fonctions**, commence en club. Après au moins cinq rencontres de championnat, atteindre l’objectif de classement ou gagner au moins 55 % des matchs peut attirer une fédération. Consulte **Plus → Ma carrière** et accepte une offre de sélection. Le bouton **Passer à…** permet de changer de banc. Si les deux équipes jouent la même semaine, l’adjoint prend en charge celle que tu laisses inactive.

## Trouver des jeunes pour ton centre

1. Dans **Équipe → Staff**, choisis **Nouvelle mission** auprès d’un recruteur disponible. Deux recruteurs peuvent travailler en parallèle.
2. Sélectionne **Jeunes**, puis le pays et le profil recherché. Sans pays précisé, le recruteur travaille dans celui du club. Une mission de 3, 6 ou 9 mois coûte respectivement 240, 480 ou 720 k€, payés au départ.
3. Utilise **Continuer** pour consulter chaque rapport dans **Détection**, toutes les quatre semaines. La simulation jusqu’en juin peut laisser expirer des dossiers.
4. **Inviter au centre** intègre le jeune. **Observer** affine l’estimation de son potentiel et réduit le risque qu’il signe ailleurs. **Refuser** ferme son dossier. Les dossiers de mission expirent huit semaines après le dernier rapport.

Le club compte déjà six espoirs au début d’une nouvelle carrière. Dès juillet 2027, six jeunes locaux déposent aussi leur candidature chaque été. Tu as seize semaines pour les examiner dans **Détection**. Seuls ceux que tu invites entrent au centre.

Suis leurs matchs dans **Espoirs**. Dans **Centre de formation**, ouvre une fiche et choisis **Promouvoir** pour proposer un contrat professionnel de trois saisons. Les jeunes qui atteignent 22 ans sans promotion deviennent libres.

## Construire ton effectif

Dans **Transferts**, filtre les joueurs et ajoute tes cibles aux favoris avec l’étoile. Retrouve-les dans **Supervision**. Une observation individuelle prend une semaine. Un rapport ciblé sur plusieurs joueurs en prend trois.

Dans **Finances**, distingue le budget disponible pour les indemnités et les dépenses du club de la marge salariale annuelle. Les offres sont exprimées en milliers d’euros. Pour un salaire annuel de 180 000 €, saisis `180`. Un joueur peut refuser le projet sportif même si tu as les moyens de le payer. Pour un jeune en manque de temps de jeu, essaie un prêt avec option d’achat.

Le général mesure le niveau actuel du joueur. Le potentiel est la projection du staff. En juillet, le potentiel des jeunes professionnels évolue selon leur temps de jeu, leur forme et leur développement. Les joueurs prennent leur retraite entre 38 et 42 ans. Des générations fictives portant des noms adaptés à leur pays prennent la relève, sans limite fixe de saisons.

## Jouer une rencontre

Dans **Composition**, **Optimiser** propose 23 joueurs. Vérifie le banc, le capitaine et le buteur. Clique sur **Jouer le match** puis **Coup d’envoi**. En direct, adapte les consignes, effectue tes changements dans **Mon XV** ou délègue avec **Simuler la fin**. Clique sur **Retour à l’accueil** pour valider la journée.

Retrouve les scores dans **Compétitions → Résultats** et suis les compétitions européennes, les tournées et la Coupe du monde dans **Coupes et tournées**. La boîte de réception regroupe notamment les conseils de l’adjoint et les propositions à examiner.

## Monter en division supérieure

| Divisions | Montée et descente directes | Barrage d’accession |
| --- | --- | --- |
| Top 14 et Pro D2 | Le champion de Pro D2 remplace le 14ᵉ du Top 14. | Le finaliste battu de Pro D2 reçoit le 13ᵉ du Top 14. |
| Pro D2 et Nationale | Le champion de Nationale remplace le 16ᵉ de Pro D2. | Le finaliste battu de Nationale reçoit le 15ᵉ de Pro D2. |
| Nationale et Nationale 2 | Les deux finalistes de Nationale 2 montent. La Nationale passe de 14 à 16 clubs en 2027, puis les deux derniers descendent les saisons suivantes. | Aucun. |

Le vainqueur du barrage joue dans la division supérieure la saison suivante. La simulation longue s’arrête avant le barrage de ton club. Choisis **Jouer le match** pour le diriger ou **Simuler une semaine** dans le menu à côté de **Continuer** pour le déléguer.

Avant **Saison suivante**, vérifie les mouvements de division et les retraites dans **Palmarès**. Dans **Effectif → Fin de contrat**, utilise **Prolongations groupées** pour conserver tes joueurs.

## Données et limites

Les **5 594 fiches de joueurs réels** proviennent de listes publiques de 2026 et 2026–2027. Certaines informations sont estimées, notamment les âges et pays marqués d’un astérisque. Des renforts fictifs peuvent compléter les effectifs dès le départ. Les notes, potentiels, statuts JIFF, contrats, budgets, blessures et résultats relèvent de la simulation.

La Nationale 2 constitue le dernier niveau jouable. Son passage à 48 clubs en 2027 utilise une sélection simulée de 26 clubs de Fédérale 1. Les calendriers, certaines compétitions internationales et les règles des années futures sont adaptés au jeu. Les [sources des effectifs](docs/sources.md) et les [règles françaises et données des divisions fédérales](docs/france.md) détaillent ces choix.

## Reconstruire et tester

Depuis le dossier `RugbyManager`, avec Python 3 et une version récente de Node.js, exécute les commandes suivantes. Les données sont fournies.

```sh
python3 tools/build.py
node --test --test-concurrency=2 tests/*.test.js
```

Les blasons et l’illustration du stade sont des créations originales. Les icônes proviennent de [Lucide](assets/lucide-LICENSE.txt). Les polices [Inter](assets/inter-OFL.txt) et [Barlow Condensed](assets/barlowcondensed-OFL.txt) sont intégrées sous licence SIL Open Font License.
