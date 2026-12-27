# Rugby Manager · Version 2.3

Dirige un club ou une sélection de rugby à XV, construis ton effectif et dispute autant de saisons que tu veux. Tu peux aussi cumuler les deux fonctions en cours de carrière.

**[Télécharger le jeu en un fichier](https://github.com/florentmenet/RugbyManager/raw/refs/heads/main/RugbyManager.html)**

Ouvre `RugbyManager.html` dans un navigateur récent. Il contient les effectifs, les graphismes et le moteur du jeu. Tu peux jouer hors ligne. Si GitHub affiche la page du fichier, clique sur **Download raw file** en haut à droite. Pour poursuivre une ancienne partie, [exporte ta sauvegarde](#reprendre-une-carrière) avant de remplacer le fichier.

![Le bureau du manager à Toulouse](docs/tableau-de-bord.png)

[Direction](docs/direction.png) · [Infrastructures](docs/infrastructures.png) · [Dossiers des jeunes](docs/detection.png) · [Barrage d’accession](docs/barrage.png)

## Ce qui change en 2.3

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

Dans **Finances → Infrastructures**, chaque ligne indique ce que le club obtient aujourd’hui et ce que les travaux apporteront. Les chiffres ci-dessous correspondent au niveau 5, par rapport au niveau 1.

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
2. Ouvre la version 2.3, clique sur la disquette puis sur **Importer une carrière**. Choisis ton fichier et vérifie le club et la saison avant de confirmer.
3. Consulte **Calendrier** pour retrouver ton prochain match. La saison importée conserve son calendrier, avec le barrage éventuel. Les nouvelles divisions et coupes arrivent au changement de saison.

Les parties de la version 2.2 restent compatibles. Les anciens bilans conservent leurs totaux. Le détail des minutes est disponible pour les actions jouées en 2.3. Pour les dossiers de détection déjà ouverts, la comparaison apparaît à la prochaine observation.

Pour une partie importée de la version 2.1, le suivi des flux financiers commence à la date de reprise.

Le jeu enregistre automatiquement ta progression dans le navigateur. Dans **Ma carrière**, tu disposes aussi de cinq emplacements. **Épingler** conserve une copie à une date précise. **Synchroniser** met à jour un emplacement à mesure que tu joues. Exporte régulièrement un fichier JSON, surtout avant de déplacer le jeu, de changer de navigateur ou d’effacer les données locales.

## Choisir ton équipe

À la première ouverture sans sauvegarde, tu diriges Toulouse avant la réception de Bordeaux Bègles. Pour commencer en juillet 2026, choisis **Nouvelle carrière** dans le menu latéral.

- **En club**, choisis parmi 117 équipes de Top 14, Pro D2, Nationale, Nationale 2, Premiership, United Rugby Championship, Super Rugby Pacific et Japan Rugby League One.
- **Pour créer ton club**, choisis la division, déplie **Créer mon club à la place d’une équipe**, saisis son nom et personnalise ses couleurs, son écusson, son stade et son budget. Clique ensuite sur le club à remplacer. Tu récupères son effectif, ses droits sportifs et son calendrier.
- **En sélection**, choisis l’une des 24 nations dans Six Nations, Rugby Championship ou Ligue internationale. Ouvre **Sélection** pour convoquer ou écarter des joueurs et composer un groupe de 23 à 36 internationaux.

**Pour cumuler les deux fonctions**, commence en club. Après au moins cinq rencontres de championnat, atteindre l’objectif de classement ou gagner au moins 55 % des matchs peut attirer une fédération. Consulte **Mon parcours** et accepte une offre de sélection. Le bouton **Passer à…** permet de changer de banc. Si les deux équipes jouent la même semaine, l’adjoint prend en charge celle que tu laisses inactive.

## Trouver des jeunes pour ton centre

1. Dans **Staff**, choisis **Nouvelle mission** auprès d’un recruteur disponible. Deux recruteurs peuvent travailler en parallèle.
2. Sélectionne **Jeunes**, puis le pays et le profil recherché. Sans pays précisé, le recruteur travaille dans celui du club. Une mission de 3, 6 ou 9 mois coûte respectivement 240, 480 ou 720 k€, payés au départ.
3. Utilise **Continuer** pour consulter chaque rapport dans **Détection**, toutes les quatre semaines. La simulation jusqu’en juin peut laisser expirer des dossiers.
4. **Inviter au centre** intègre le jeune. **Observer** affine l’estimation de son potentiel et réduit le risque qu’il signe ailleurs. **Refuser** ferme son dossier. Les dossiers de mission expirent huit semaines après le dernier rapport.

Le club compte déjà six espoirs au début d’une nouvelle carrière. Dès juillet 2027, six jeunes locaux déposent aussi leur candidature chaque été. Tu as seize semaines pour les examiner dans **Détection**. Seuls ceux que tu invites entrent au centre.

Suis leurs matchs dans **Espoirs**. Dans **Centre de formation**, ouvre une fiche et choisis **Promouvoir** pour proposer un contrat professionnel de trois saisons. Les jeunes qui atteignent 22 ans sans promotion deviennent libres.

## Construire ton effectif

Dans **Transferts**, filtre les joueurs et ajoute tes cibles aux favoris avec l’étoile. Retrouve-les dans **Supervision**. Une observation individuelle prend une semaine. Un rapport ciblé sur plusieurs joueurs en prend trois.

Dans **Finances**, distingue le budget disponible pour les indemnités et les dépenses du club de la marge salariale annuelle. Les offres sont exprimées en milliers d’euros. Pour un salaire annuel de 180 000 €, saisis `180`. Un joueur peut refuser le projet sportif même si tu as les moyens de le payer. Pour un jeune en manque de temps de jeu, essaie un prêt avec option d’achat.

Le général mesure le niveau actuel sur 99. Le potentiel indique la limite de progression estimée. En juillet, le potentiel des jeunes professionnels évolue selon leur temps de jeu, leur forme et leur développement. Les joueurs prennent leur retraite entre 38 et 42 ans. Des générations fictives portant des noms adaptés à leur pays prennent la relève, sans limite fixe de saisons.

## Jouer une rencontre

Dans **Composition**, **Optimiser** propose 23 joueurs. Vérifie le banc, le capitaine et le buteur. Clique sur **Jouer le match** puis **Coup d’envoi**. En direct, adapte les consignes, effectue tes changements dans **Mon XV** ou délègue avec **Simuler la fin**. Clique sur **Retour au bureau** pour valider la journée.

Retrouve les scores dans **Calendrier → Résultats** et suis les compétitions européennes, les tournées et la Coupe du monde dans **Coupes et tournées**. La boîte de réception regroupe notamment les conseils de l’adjoint et les propositions à examiner.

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
for file in tests/*.test.js; do node "$file" || exit 1; done
```

Les blasons et l’illustration du stade sont des créations originales. Les icônes proviennent de [Lucide](assets/lucide-LICENSE.txt). Les polices [Inter](assets/inter-OFL.txt) et [Barlow Condensed](assets/barlowcondensed-OFL.txt) sont intégrées sous licence SIL Open Font License.
