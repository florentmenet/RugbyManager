# D’où viennent les joueurs de Rugby Manager ?

La version 2.1 rassemble **5 594 fiches réelles** au lancement, en comptant les 1 561 joueurs de [Nationale et Nationale 2](france.md). Le présent document décrit les six autres championnats et les joueurs libres.

La première base comprend **4 033 joueurs**, dont 4011 rattachés à 79 clubs. Le jeu place les 22 autres sur le marché libre parce que leurs sélections figurent dans le jeu et que les effectifs de clubs consultés ne les recensent pas. Cette convention ne décrit pas leurs contrats réels.

## Période et limites

Les clubs européens et japonais suivent la saison 2026–2027. Le Super Rugby Pacific se joue sur une année civile. Les listes de 2026 servent de point de départ. Le calendrier jouable couvre le printemps 2027. Les calendriers et les dates de mise à jour diffèrent. Les listes ne forment donc pas une photographie contractuelle prise le même jour. Les tableaux peuvent omettre des blessés, des internationaux ou des recrues récentes.

Les identifiants It’s Rugby permettent de rapprocher les listes. En cas de transfert entre le Super Rugby et l’Europe ou le Japon, le jeu privilégie le club de la saison 2026–2027. À période égale, il retient le plus grand temps de jeu disponible. Pour le Japon, le rapprochement utilise le nom complet normalisé, des variantes vérifiées et l’âge quand il est connu. Les deux Tevita Tatafu sont bien distincts. L’un est pilier à Bayonne et joue pour la France, l’autre est troisième ligne à Tokyo et joue pour le Japon.

Les âges sont exprimés en années autour de 2026 et peuvent varier d’un an selon la date anniversaire. Pour le Japon, le calcul utilise l’année de naissance. Le jeu écarte les joueurs de plus de 41 ans. Les 157 âges manquants sont estimés par la médiane des âges connus au même poste dans l’équipe, ou à 24 ans sans autre indication. Le dernier champ de chaque fiche signale ces estimations.

Les sélections nationales ont priorité sur les indications de nationalité des clubs. Le marqueur international concerne 745 joueurs recensés en sélection ou identifiés comme internationaux actuels ou anciens. Il ne garantit ni une cape officielle ni une éligibilité réglementaire actuelle. Les listes complémentaires de sélections aident à identifier les joueurs déjà dans les clubs. Quand le pays est inconnu, la fiche conserve un champ vide et le moteur applique sa convention de rattachement.

Les notes, le potentiel, les contrats, les salaires, les budgets, les résultats et les promotions du centre de formation sont simulés. Les minutes renseignées correspondent au relevé disponible dans les fiches de club. Une valeur nulle peut aussi indiquer une donnée indisponible, en particulier au Japon. Certains joueurs polyvalents ont un poste principal adapté aux besoins de la simulation.

## Internationaux rattachés à un club

Le fichier `data/assignments.json` rattache 38 internationaux absents des premiers extraits à un club. Il utilise les tableaux complémentaires de Wikipédia de la saison 2026–2027 dont les effectifs du Super Rugby 2027. Les liens par club figurent dans le supplément. Le rapprochement exige un seul club correspondant au nom complet normalisé et au pays sportif. Le répertoire des anciens de Moana Pasifika est exclu. Les indications de club restent des conventions de départ pour la simulation.

## Reproduire la fusion

Depuis la racine du projet, lancer `python3 tools/merge.py` avec Python 3. Le script utilise les fichiers locaux `clubs.json`, `squads.json`, `japan.json`, `nations.json` ainsi que `others.json` et `assignments.json` du répertoire `data`. Il régénère `data/players.json` et ce document sans accès réseau.

Chaque ligne du tableau de joueurs contient dans l’ordre le nom, l’identifiant du club, le poste, l’âge, le pays, les minutes, l’indicateur international et l’indicateur d’âge estimé.

## Effectifs et compétitions

Les liens de compétition renvoient à It’s Rugby. Les effectifs de première division japonaise proviennent des fiches officielles de la Japan Rugby League One. Les chiffres ci-dessous comptent les joueurs après rapprochement.

### [Top 14](https://itsrugby.fr/competitions/top-14/) · 14 clubs · 738 joueurs

- [Section Paloise](https://itsrugby.fr/equipes/pau/)
- [Stade Toulousain](https://itsrugby.fr/equipes/stade-toulousain/)
- [Lyon Olympique Universitaire](https://itsrugby.fr/equipes/lou/)
- [Montpellier Hérault Rugby](https://itsrugby.fr/equipes/montpellier/)
- [Union Bordeaux Bègles](https://itsrugby.fr/equipes/union-bordeaux-begles/)
- [Rugby Club Toulonnais](https://itsrugby.fr/equipes/toulon/)
- [Aviron Bayonnais](https://itsrugby.fr/equipes/bayonne/)
- [ASM Clermont Auvergne](https://itsrugby.fr/equipes/clermont/)
- [Stade Rochelais](https://itsrugby.fr/equipes/la-rochelle/)
- [Stade Français Paris](https://itsrugby.fr/equipes/stade-francais/)
- [Racing 92](https://itsrugby.fr/equipes/racing-92/)
- [Castres Olympique](https://itsrugby.fr/equipes/castres/)
- [USA Perpignan](https://itsrugby.fr/equipes/usap/)
- [Rugby Club Vannes](https://itsrugby.fr/equipes/vannes/)

### [Pro D2](https://itsrugby.fr/competitions/pro-d2/) · 16 clubs · 847 joueurs

- [Oyonnax Rugby](https://itsrugby.fr/equipes/oyonnax/)
- [Provence Rugby](https://itsrugby.fr/equipes/provence-rugby/)
- [FC Grenoble Rugby](https://itsrugby.fr/equipes/grenoble/)
- [Valence Romans Drôme Rugby](https://itsrugby.fr/equipes/valence-romans-drome-rugby/)
- [CA Brive Corrèze](https://itsrugby.fr/equipes/brive/)
- [Stade Aurillacois](https://itsrugby.fr/equipes/aurillac/)
- [Soyaux Angoulême XV](https://itsrugby.fr/equipes/soyaux-angouleme/)
- [SU Agen](https://itsrugby.fr/equipes/agen/)
- [Biarritz Olympique](https://itsrugby.fr/equipes/biarritz/)
- [US Montauban](https://itsrugby.fr/equipes/montauban/)
- [US Dax](https://itsrugby.fr/equipes/dax/)
- [Stade Niçois](https://itsrugby.fr/equipes/nice/)
- [Colomiers Rugby](https://itsrugby.fr/equipes/colomiers/)
- [Racing Club Narbonnais](https://itsrugby.fr/equipes/narbonne/)
- [USON Nevers Rugby](https://itsrugby.fr/equipes/nevers/)
- [AS Béziers Hérault](https://itsrugby.fr/equipes/beziers/)

### [Premiership](https://itsrugby.fr/competitions/premiership/) · 10 clubs · 570 joueurs

- [Leicester Tigers](https://itsrugby.fr/equipes/leicester/)
- [Saracens](https://itsrugby.fr/equipes/saracens/)
- [Bristol Bears](https://itsrugby.fr/equipes/bristol/)
- [Bath Rugby](https://itsrugby.fr/equipes/bath/)
- [Gloucester Rugby](https://itsrugby.fr/equipes/gloucester/)
- [Northampton Saints](https://itsrugby.fr/equipes/northampton/)
- [Sale Sharks](https://itsrugby.fr/equipes/sale/)
- [Exeter Chiefs](https://itsrugby.fr/equipes/exeter/)
- [Harlequins](https://itsrugby.fr/equipes/harlequins/)
- [Newcastle Red Bulls](https://itsrugby.fr/equipes/newcastle/)

### [United Rugby Championship](https://itsrugby.fr/competitions/united-rugby-championship/) · 16 clubs · 799 joueurs

- [Leinster Rugby](https://itsrugby.fr/equipes/leinster/)
- [Stormers](https://itsrugby.fr/equipes/stormers/)
- [Bulls](https://itsrugby.fr/equipes/bulls/)
- [Edinburgh Rugby](https://itsrugby.fr/equipes/edinburgh-rugby/)
- [Glasgow Warriors](https://itsrugby.fr/equipes/glasgow-warriors/)
- [Sharks](https://itsrugby.fr/equipes/sharks/)
- [Connacht Rugby](https://itsrugby.fr/equipes/connacht/)
- [Cardiff Rugby](https://itsrugby.fr/equipes/cardiff-rugby/)
- [Munster Rugby](https://itsrugby.fr/equipes/munster/)
- [Ulster Rugby](https://itsrugby.fr/equipes/ulster/)
- [Benetton Rugby](https://itsrugby.fr/equipes/benetton-rugby/)
- [Dragons RFC](https://itsrugby.fr/equipes/dragons-rfc/)
- [Lions](https://itsrugby.fr/equipes/lions/)
- [Ospreys](https://itsrugby.fr/equipes/ospreys/)
- [Scarlets](https://itsrugby.fr/equipes/scarlets/)
- [Zebre Parma](https://itsrugby.fr/equipes/zebre/)

### [Super Rugby Pacific](https://itsrugby.fr/competitions/super-rugby/) · 11 clubs · 402 joueurs

- [Hurricanes](https://itsrugby.fr/equipes/wellington-hurricanes/)
- [Chiefs](https://itsrugby.fr/equipes/waikato-chiefs/)
- [Crusaders](https://itsrugby.fr/equipes/canterbury-crusaders/)
- [Blues](https://itsrugby.fr/equipes/auckland-blues/)
- [Queensland Reds](https://itsrugby.fr/equipes/queensland-reds/)
- [ACT Brumbies](https://itsrugby.fr/equipes/act-brumbies/)
- [Western Force](https://itsrugby.fr/equipes/western-force/)
- [NSW Waratahs](https://itsrugby.fr/equipes/nsw-waratahs/)
- [Highlanders](https://itsrugby.fr/equipes/otago-highlanders/)
- [Fijian Drua](https://itsrugby.fr/equipes/fidjian-drua/)
- [Moana Pasifika](https://itsrugby.fr/equipes/moana-pasifika/)

### [Japan Rugby League One D1](https://itsrugby.fr/competitions/japan-rugby-league-one-division-1/) · 12 clubs · 655 joueurs

- [Saitama Wild Knights](https://league-one.jp/en/team/128) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Saitama_Wild_Knights)
- [Yamaha Shizuoka BlueRevs](https://league-one.jp/en/team/124) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Shizuoka_Blue_Revs)
- [Kubota Spears](https://league-one.jp/en/team/123) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Kubota_Spears)
- [Urayasu D-Rocks](https://league-one.jp/en/team/126) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Urayasu_D-Rocks)
- [Toyota Verblitz](https://league-one.jp/en/team/130) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Toyota_Verblitz)
- [Tokyo Sungoliath](https://league-one.jp/en/team/125) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Tokyo_Sungoliath)
- [BlackRams Tokyo](https://league-one.jp/en/team/134) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Black_Rams_Tokyo)
- [Kobelco Kobe Steelers](https://league-one.jp/en/team/127) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Kobelco_Kobe_Steelers)
- [Yokohama Canon Eagles](https://league-one.jp/en/team/133) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Yokohama_Canon_Eagles)
- [Toshiba Brave Lupus Musashi](https://league-one.jp/en/team/129) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Toshiba_Brave_Lupus_Musashi)
- [Tochigi Honda Heat](https://league-one.jp/en/team/131) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Tochigi_Honda_Heat)
- [Mitsubishi Sagamihara Dynaboars](https://league-one.jp/en/team/132) · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/Mitsubishi_Sagamihara_DynaBoars)

## Sélections jouables

Les effectifs correspondent aux listes de la saison 2026–2027. Le nombre inclut les internationaux supplémentaires identifiés dans les clubs.

- [ARG](https://itsrugby.fr/equipes/argentine/) · 50 joueurs dans le jeu
- [AUS](https://itsrugby.fr/equipes/australie/) · 45 joueurs dans le jeu
- [ENG](https://itsrugby.fr/equipes/angleterre/) · 55 joueurs dans le jeu
- [FJI](https://itsrugby.fr/equipes/fidji/) · 62 joueurs dans le jeu
- [FRA](https://itsrugby.fr/equipes/france/) · 64 joueurs dans le jeu
- [IRL](https://itsrugby.fr/equipes/irlande/) · 41 joueurs dans le jeu
- [ITA](https://itsrugby.fr/equipes/italie/) · 41 joueurs dans le jeu
- [JPN](https://itsrugby.fr/equipes/japon/) · 56 joueurs dans le jeu
- [NZL](https://itsrugby.fr/equipes/nouvelle-zelande/) · 62 joueurs dans le jeu
- [RSA](https://itsrugby.fr/equipes/afrique-du-sud/) · 54 joueurs dans le jeu
- [SCO](https://itsrugby.fr/equipes/ecosse/) · 40 joueurs dans le jeu
- [WAL](https://itsrugby.fr/equipes/pays-de-galles/) · 38 joueurs dans le jeu

## Sélections complémentaires

Pour les Pays-Bas, le Brésil et l’Allemagne, les extraits disponibles renvoient à 2025–2026. La liste de la Namibie est issue de Wikipédia.

- [BEL](https://itsrugby.fr/equipes/belgique/) · 2 joueurs dans le jeu
- [BRA](https://itsrugby.fr/equipes/bresil/) · 0 joueurs dans le jeu
- [CAN](https://itsrugby.fr/equipes/canada/) · 5 joueurs dans le jeu
- [CHI](https://itsrugby.fr/equipes/chili/) · 4 joueurs dans le jeu
- [ESP](https://itsrugby.fr/equipes/espagne/) · 11 joueurs dans le jeu
- [GEO](https://itsrugby.fr/equipes/georgie/) · 30 joueurs dans le jeu
- [GER](https://itsrugby.fr/equipes/allemagne/) · 0 joueurs dans le jeu
- [HKG](https://itsrugby.fr/equipes/hong-kong/) · 0 joueurs dans le jeu
- [NAM](https://en.wikipedia.org/wiki/Namibia_national_rugby_union_team#Current_squad) · 0 joueurs dans le jeu
- [NED](https://itsrugby.fr/equipes/pays-bas/) · 2 joueurs dans le jeu
- [POR](https://itsrugby.fr/equipes/portugal/) · 11 joueurs dans le jeu
- [ROU](https://itsrugby.fr/equipes/roumanie/) · 5 joueurs dans le jeu
- [SAM](https://itsrugby.fr/equipes/samoa/) · 25 joueurs dans le jeu
- [TON](https://itsrugby.fr/equipes/tonga/) · 25 joueurs dans le jeu
- [URU](https://itsrugby.fr/equipes/uruguay/) · 2 joueurs dans le jeu
- [USA](https://itsrugby.fr/equipes/etats-unis/) · 9 joueurs dans le jeu
- [ZIM](https://itsrugby.fr/equipes/zimbabwe/) · 6 joueurs dans le jeu

## Vérifications complémentaires

- [Blair Kinghorn](https://scottishrugby.org/teams/scotland-men/blair-kinghorn/) et [Ollie Smith](https://scottishrugby.org/teams/scotland-men/ollie-smith/) sont utilisables à l’arrière selon Scottish Rugby.
- [Caelan Doris](https://en.wikipedia.org/wiki/Caelan_Doris) a été ajouté au Leinster et à l’Irlande en complément des extraits de départ.
- [Calendrier et stades de la Japan Rugby League One](https://league-one.jp/en/schedule/). Les enceintes retenues pour les équipes itinérantes sont représentatives.

## Supplément de nationalités sportives

Le fichier facultatif `data/countries.json` complète **2408 des 2710 fiches** sans pays dans la base principale. Il reste 302 cas sans correspondance fiable. Les indications des équipes nationales restent prioritaires. Ce supplément ne modifie ni les clubs, ni les postes, ni le statut international.

Les tableaux d’effectifs de Wikipédia en anglais et en français apportent des indications de nationalité sportive. Certaines pages couvrent aussi les Espoirs, les réserves et les académies. Elles décrivent principalement la saison 2026–2027, parfois 2025–2026. Pour le Super Rugby, les effectifs 2026 ou 2027 et le répertoire des anciens joueurs de Moana Pasifika servent uniquement à identifier le pays. Un drapeau peut indiquer une origine ou une fédération représentée à une date donnée. Il ne prouve pas l’éligibilité.

Le rapprochement exige un prénom et un nom complets normalisés, ou une variante explicitement référencée pour le même club. Il vérifie l’appartenance au club, y compris les transferts signalés par le même identifiant dans les extraits. Les homonymes, les pays contradictoires et les dates de naissance incompatibles sont écartés. Le fichier est indexé par nom exact du jeu.

Après la fusion principale, exécuter `python3 tools/nationalities.py` avec `lxml` et `curl` pour reconstruire ce complément. La première exécution télécharge les pages d’effectifs par club. Les suivantes utilisent le cache local dans `build/countries`.

### Articles consultés par club

- Section Paloise · [EN](https://en.wikipedia.org/wiki/Section_Paloise)
- Stade Toulousain · [EN](https://en.wikipedia.org/wiki/Stade_Toulousain) · [FR](https://fr.wikipedia.org/wiki/Stade_toulousain)
- Lyon Olympique Universitaire · [EN](https://en.wikipedia.org/wiki/Lyon_OU) · [FR](https://fr.wikipedia.org/wiki/Lyon_olympique_universitaire_rugby)
- Montpellier Hérault Rugby · [EN](https://en.wikipedia.org/wiki/Montpellier_H%C3%A9rault_Rugby) · [FR](https://fr.wikipedia.org/wiki/Montpellier_H%C3%A9rault_Rugby)
- Union Bordeaux Bègles · [EN](https://en.wikipedia.org/wiki/Union_Bordeaux_B%C3%A8gles) · [FR](https://fr.wikipedia.org/wiki/Union_Bordeaux_B%C3%A8gles)
- Rugby Club Toulonnais · [EN](https://en.wikipedia.org/wiki/RC_Toulon) · [FR](https://fr.wikipedia.org/wiki/Rugby_club_toulonnais)
- Aviron Bayonnais · [EN](https://en.wikipedia.org/wiki/Aviron_Bayonnais) · [FR](https://fr.wikipedia.org/wiki/Aviron_bayonnais_rugby_pro)
- ASM Clermont Auvergne · [EN](https://en.wikipedia.org/wiki/ASM_Clermont_Auvergne) · [FR](https://fr.wikipedia.org/wiki/ASM_Clermont_Auvergne)
- Stade Rochelais · [EN](https://en.wikipedia.org/wiki/Stade_Rochelais) · [FR](https://fr.wikipedia.org/wiki/Stade_rochelais)
- Stade Français Paris · [EN](https://en.wikipedia.org/wiki/Stade_Fran%C3%A7ais_Paris) · [FR](https://fr.wikipedia.org/wiki/Stade_fran%C3%A7ais_Paris_rugby)
- Racing 92 · [EN](https://en.wikipedia.org/wiki/Racing_92) · [FR](https://fr.wikipedia.org/wiki/Racing_92)
- Castres Olympique · [EN](https://en.wikipedia.org/wiki/Castres_Olympique) · [FR](https://fr.wikipedia.org/wiki/Castres_olympique)
- USA Perpignan · [EN](https://en.wikipedia.org/wiki/USA_Perpignan) · [FR](https://fr.wikipedia.org/wiki/Union_sportive_Arlequins_perpignanais)
- Rugby Club Vannes · [EN](https://en.wikipedia.org/wiki/RC_Vannes) · [FR](https://fr.wikipedia.org/wiki/Rugby_club_vannetais)
- Oyonnax Rugby · [EN](https://en.wikipedia.org/wiki/Oyonnax_Rugby) · [FR](https://fr.wikipedia.org/wiki/Oyonnax_Rugby)
- Provence Rugby · [EN](https://en.wikipedia.org/wiki/Provence_Rugby) · [FR](https://fr.wikipedia.org/wiki/Provence_Rugby)
- FC Grenoble Rugby · [EN](https://en.wikipedia.org/wiki/FC_Grenoble_Rugby) · [FR](https://fr.wikipedia.org/wiki/Football_Club_de_Grenoble_rugby)
- Valence Romans Drôme Rugby · [EN](https://en.wikipedia.org/wiki/Valence_Romans_Dr%C3%B4me_Rugby) · [FR](https://fr.wikipedia.org/wiki/Valence_Romans_Dr%C3%B4me_Rugby)
- CA Brive Corrèze · [EN](https://en.wikipedia.org/wiki/CA_Brive) · [FR](https://fr.wikipedia.org/wiki/Club_athl%C3%A9tique_Brive_Corr%C3%A8ze_Limousin)
- Stade Aurillacois · [EN](https://en.wikipedia.org/wiki/Stade_Aurillacois) · [FR](https://fr.wikipedia.org/wiki/Stade_aurillacois_Cantal_Auvergne)
- Soyaux Angoulême XV · [EN](https://en.wikipedia.org/wiki/Soyaux_Angoul%C3%AAme_XV_Charente) · [FR](https://fr.wikipedia.org/wiki/Soyaux_Angoul%C3%AAme_XV_Charente)
- SU Agen · [EN](https://en.wikipedia.org/wiki/SU_Agen) · [FR](https://fr.wikipedia.org/wiki/Sporting_Union_Agen_Lot-et-Garonne)
- Biarritz Olympique · [EN](https://en.wikipedia.org/wiki/Biarritz_Olympique) · [FR](https://fr.wikipedia.org/wiki/Biarritz_olympique_Pays_basque)
- US Montauban · [EN](https://en.wikipedia.org/wiki/US_Montauban) · [FR](https://fr.wikipedia.org/wiki/Union_sportive_montalbanaise)
- US Dax · [EN](https://en.wikipedia.org/wiki/US_Dax) · [FR](https://fr.wikipedia.org/wiki/Union_sportive_dacquoise)
- Stade Niçois · [FR](https://fr.wikipedia.org/wiki/Stade_ni%C3%A7ois)
- Colomiers Rugby · [EN](https://en.wikipedia.org/wiki/Colomiers_Rugby) · [FR](https://fr.wikipedia.org/wiki/Colomiers_Rugby)
- Racing Club Narbonnais · [FR](https://fr.wikipedia.org/wiki/Racing_Club_narbonnais)
- USON Nevers Rugby · [EN](https://en.wikipedia.org/wiki/USON_Nevers) · [FR](https://fr.wikipedia.org/wiki/Union_sportive_olympique_nivernaise)
- AS Béziers Hérault · [EN](https://en.wikipedia.org/wiki/AS_B%C3%A9ziers_H%C3%A9rault) · [FR](https://fr.wikipedia.org/wiki/Association_sportive_de_B%C3%A9ziers_H%C3%A9rault)
- Leicester Tigers · [EN](https://en.wikipedia.org/wiki/Leicester_Tigers)
- Saracens · [EN](https://en.wikipedia.org/wiki/Saracens_F.C.)
- Bristol Bears · [EN](https://en.wikipedia.org/wiki/Bristol_Bears)
- Bath Rugby · [EN](https://en.wikipedia.org/wiki/Bath_Rugby)
- Gloucester Rugby · [EN](https://en.wikipedia.org/wiki/Gloucester_Rugby)
- Northampton Saints · [EN](https://en.wikipedia.org/wiki/Northampton_Saints)
- Sale Sharks · [EN](https://en.wikipedia.org/wiki/Sale_Sharks)
- Exeter Chiefs · [EN](https://en.wikipedia.org/wiki/Exeter_Chiefs)
- Harlequins · [EN](https://en.wikipedia.org/wiki/Harlequin_F.C.)
- Newcastle Red Bulls · [EN](https://en.wikipedia.org/wiki/Newcastle_Red_Bulls)
- Leinster Rugby · [EN](https://en.wikipedia.org/wiki/Leinster_Rugby)
- Stormers · [EN](https://en.wikipedia.org/wiki/Stormers)
- Bulls · [EN](https://en.wikipedia.org/wiki/Bulls_(rugby_union))
- Edinburgh Rugby · [EN](https://en.wikipedia.org/wiki/Edinburgh_Rugby)
- Glasgow Warriors · [EN](https://en.wikipedia.org/wiki/Glasgow_Warriors)
- Sharks · [EN](https://en.wikipedia.org/wiki/Sharks_(rugby_union))
- Connacht Rugby · [EN](https://en.wikipedia.org/wiki/Connacht_Rugby)
- Cardiff Rugby · [EN](https://en.wikipedia.org/wiki/Cardiff_Rugby)
- Munster Rugby · [EN](https://en.wikipedia.org/wiki/Munster_Rugby)
- Ulster Rugby · [EN](https://en.wikipedia.org/wiki/Ulster_Rugby)
- Benetton Rugby · [EN](https://en.wikipedia.org/wiki/Benetton_Rugby)
- Dragons RFC · [EN](https://en.wikipedia.org/wiki/Dragons_RFC)
- Lions · [EN](https://en.wikipedia.org/wiki/Lions_(United_Rugby_Championship))
- Ospreys · [EN](https://en.wikipedia.org/wiki/Ospreys_(rugby_union))
- Scarlets · [EN](https://en.wikipedia.org/wiki/Scarlets)
- Zebre Parma · [EN](https://en.wikipedia.org/wiki/Zebre_Parma)
- Hurricanes · [EN](https://en.wikipedia.org/wiki/Hurricanes_(rugby_union))
- Chiefs · [EN](https://en.wikipedia.org/wiki/Chiefs_(rugby_union))
- Crusaders · [EN](https://en.wikipedia.org/wiki/Crusaders_(rugby_union))
- Blues · [EN](https://en.wikipedia.org/wiki/Blues_(Super_Rugby))
- Queensland Reds · [EN](https://en.wikipedia.org/wiki/Queensland_Reds)
- ACT Brumbies · [EN](https://en.wikipedia.org/wiki/Brumbies_(rugby_union))
- Western Force · [EN](https://en.wikipedia.org/wiki/Western_Force)
- NSW Waratahs · [EN](https://en.wikipedia.org/wiki/New_South_Wales_Waratahs)
- Highlanders · [EN](https://en.wikipedia.org/wiki/Highlanders_(rugby_union))
- Fijian Drua · [EN](https://en.wikipedia.org/wiki/Fijian_Drua)
- Moana Pasifika · [EN](https://en.wikipedia.org/wiki/List_of_Moana_Pasifika_players)
