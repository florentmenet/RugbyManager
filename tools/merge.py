"""Construit la base de départ et sa fiche de provenance, hors ligne, sous Python 3."""
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'


def load(stem):
    return json.loads((DATA / (stem + '.json')).read_text(encoding='utf8'))


def key(name):
    return re.sub('[^a-z]', '', unicodedata.normalize('NFD', name.lower()))


clubs = {c['id']: c for c in load('clubs')}
squads, japan, national, others = map(load, ('squads', 'japan', 'nations', 'others'))
aliases = {
    'Louis Bielle Biarrey': 'Louis Bielle-Biarrey',
    'Pieter Stephanus du Toit': 'Pieter-Steph du Toit',
    'Handre Pollard': 'Handré Pollard',
    'Will Thomas Jordan': 'Will Jordan',
    'Jordie Matthew Barrett': 'Jordie Barrett',
    'Immanuel Libbok': 'Manie Libbok',
    'Jasper van der Westhuizen Wiese': 'Jasper Wiese',
    'Jesse Andre Kriel': 'Jesse Kriel',
    'Lodewyk de Jager': 'Lood de Jager',
    'Francois John Mostert': 'Franco Mostert',
    'Malcolm Justin Marx': 'Malcolm Marx',
    'Aphelele Onke Okuhle Fassi': 'Aphelele Fassi',
    'Rudolph Gerhardus Snyman': 'RG Snyman',
    'Thomas Joubert du Toit': 'Thomas du Toit',
    'Hunter Oikoumeme Paisami': 'Hunter Paisami',
    'Esi Sword': 'Izi Sword',
    'Shunshuke Uenobo': 'Shunsuke Uenobo',
    'Samisoni Ahokovi Tua': 'Samisoni Tua',
    'Lukhan Salakaia-Loto (Lealaiauloto-Tui)': 'Lukhan Salakaia-Loto',
    'Robert Valetini': 'Rob Valetini',
}
positions = {
    'Blair Kinghorn': 'FB', 'Ollie Smith': 'FB', 'Hugo Keenan': 'FB',
    'Will Jordan': 'FB', 'Beauden Barrett': 'FH', 'Tom Wright': 'FB',
    'Joseph Sua\'ali\'i': 'CE', 'Josh Nasser': 'HK', 'Charlie Cale': 'BR',
    'Santiago Carreras': 'FH', 'Samipeni Finau': 'BR',
}
known = {
    'FRA': ['Cyril Baille', 'Thibaud Flament', 'Dorian Aldegheri', 'Georges-Henri Colombe',
            'Romain Buros', 'Pierre-Louis Barassi', 'Teddy Thomas', 'Matthis Lebel',
            'Joshua Brennan', 'Gaël Fickou', 'Uini Atonio', 'Jonathan Danty', 'Paul Willemse',
            'Arthur Vincent', 'Teddy Iribaren', 'Camille Chat', 'Virimi Vakatawa'],
    'ENG': ['Jack Willis', 'Tom Willis', 'Owen Farrell', 'Courtney Lawes', 'Kyle Sinckler',
            'Manu Tuilagi', 'Billy Vunipola', 'Mako Vunipola', 'Henry Arundell', 'Jack Nowell',
            'Sam Simmonds', 'Zach Mercer', 'Joe Marchant', 'David Ribbans', 'Elliot Daly'],
    'RSA': ['RG Snyman', 'Siya Kolisi', 'Faf de Klerk', 'Kurt-Lee Arendse', 'Makazole Mapimpi',
            'Andre Esterhuizen', 'Duane Vermeulen', 'Willie le Roux', 'Steven Kitshoff'],
    'NZL': ['Aaron Smith', 'Mark Telea', 'Sam Cane', 'Julian Savea', 'Brodie Retallick',
            'Shannon Frizell', 'Stephen Perofeta', 'Leicester Fainga’anuku', 'Samipeni Finau'],
    'AUS': ['James O’Connor', 'Kurtley Beale', 'Pete Samu', 'Michael Hooper', 'Noah Lolesio'],
    'JPN': ['Kazuki Himeno', 'Rikiya Matsuda', 'Siosaia Fifita', 'William Tupou'],
    'WAL': ['George North', 'Dan Biggar', 'Louis Rees-Zammit'],
    'SCO': ['Stuart Hogg', 'Jonny Gray', 'Finn Russell'],
    'ITA': ['Sergio Parisse', 'Paolo Garbisi'],
    'BEL': ['Matias Remue'],
}
former = {key(n): nat for nat, names in known.items() for n in names}
for p in squads + japan + national + others:
    p['name'] = aliases.get(p['name'], p['name'])

# Les homonymes identifiés par des numéros distincts restent séparés.
people = {}
caps = {}
for p in squads:
    def rank(row):
        return clubs[row['club']]['league'] != 'SR', row['mins']
    pid = p['id']
    assert pid
    if pid not in people or rank(p) > rank(people[pid]):
        people[pid] = p

for p in national:
    people.setdefault(p['id'], p)
    caps[p['id']] = p['nat']
for p in others:
    if p['id']:
        caps.setdefault(p['id'], p['nat'])

by_name = defaultdict(list)
for pid, p in people.items():
    by_name[key(p['name'])].append(pid)


def match(row):
    # Le pilier français et le troisième ligne japonais Tevita Tatafu
    # ont six ans d'écart. On ne fusionne jamais sur le seul patronyme.
    candidates = [i for i in by_name[key(row['name'])]
                  if not row['age'] or not people[i]['age'] or abs(row['age'] - people[i]['age']) <= 1]
    return candidates[0] if len(candidates) == 1 else None


for p in japan:
    pid = match(p) or ('jp-' + key(p['name']))
    people[pid] = p
    if pid.startswith('jp-'):
        by_name[key(p['name'])].append(pid)

for p in others:
    if not p['id'] or p['id'] not in people:
        pid = match(p)
        if pid and (not p['id'] or pid.startswith('jp-')):
            caps.setdefault(pid, p['nat'])

# Fiche complémentaire pour le capitaine irlandais absent de l'extrait.
if not by_name['caelandoris']:
    people['doris'] = dict(name='Caelan Doris', age=28, club='leinster', pos='BR')
    caps['doris'] = 'IRL'

assignments = load('assignments')
ages = defaultdict(list)
for p in people.values():
    if p['age']:
        ages[p.get('club'), p['pos']].append(p['age'])
players = []
for pid, p in people.items():
    name, club = p['name'], p.get('club') or assignments.get(p['name'], '')
    pos = positions.get(name, p['pos'])
    age = p['age'] or round(median(ages.get((club, pos), [24])))
    if age > 41:
        continue
    nat = caps.get(pid, former.get(key(name)))
    if name == 'Tevita Tatafu' and pos == 'BR':
        nat = 'JPN'
    players.append([name, club, pos, age, nat or p.get('nat') or '', p.get('mins', 0),
                    int(bool(nat)), int(not p['age'])])

assert {row[1] for row in players if row[1]} == set(clubs)
assert {row[4] for row in players if row[0] == 'Tevita Tatafu'} == {'JPN', 'FRA'}
for name, pos, nat in [('Antoine Dupont', 'SH', 'FRA'), ('Thomas Ramos', 'FB', 'FRA'),
                       ('Romain Ntamack', 'FH', 'FRA'), ('Finn Russell', 'FH', 'SCO'),
                       ('Handré Pollard', 'FH', 'RSA'), ('Caelan Doris', 'BR', 'IRL')]:
    assert [(p[2], p[4], p[6]) for p in players if p[0] == name] == [(pos, nat, 1)]
(DATA / 'players.json').write_text(json.dumps(players, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(len(players), 'joueurs, dont', sum(not a[1] for a in players), 'libres,',
      sum(a[6] for a in players), 'internationaux,', sum(a[7] for a in players), 'âges estimés')
print(Counter(a[1] for a in players).most_common()[-10:])

# Chaque version embarque la liste des sources réellement utilisées pour la construire.
competitions = {
    'TOP14': ('Top 14', 'top-14'), 'PROD2': ('Pro D2', 'pro-d2'),
    'PREM': ('Premiership', 'premiership'), 'URC': ('United Rugby Championship', 'united-rugby-championship'),
    'SR': ('Super Rugby Pacific', 'super-rugby'), 'JPN': ('Japan Rugby League One D1', 'japan-rugby-league-one-division-1'),
}
wiki = """Kubota_Spears Shizuoka_Blue_Revs Tokyo_Sungoliath Urayasu_D-Rocks
Kobelco_Kobe_Steelers Saitama_Wild_Knights Toshiba_Brave_Lupus_Musashi
Toyota_Verblitz Tochigi_Honda_Heat Mitsubishi_Sagamihara_DynaBoars
Yokohama_Canon_Eagles Black_Rams_Tokyo""".split()
jp_urls = {p['club']: p['url'] for p in japan}
free = sum(not p[1] for p in players)
lines = [f"""# D’où viennent les joueurs de Rugby Manager ?

La base de départ comprend **{len(players)} joueurs**, dont {len(players)-free} rattachés à {len(clubs)} clubs. Le jeu place les {free} autres sur le marché libre parce que leurs sélections figurent dans le jeu et que les effectifs de clubs consultés ne les recensent pas. Cette convention ne décrit pas leurs contrats réels.

## Période et limites

Les clubs européens et japonais suivent la saison 2026–2027. Le Super Rugby Pacific se joue sur une année civile. Les listes de 2026 servent de point de départ. Le calendrier jouable couvre le printemps 2027. Les calendriers et les dates de mise à jour diffèrent. Les listes ne forment donc pas une photographie contractuelle prise le même jour. Les tableaux peuvent omettre des blessés, des internationaux ou des recrues récentes.

Les identifiants It’s Rugby permettent de rapprocher les listes. En cas de transfert entre le Super Rugby et l’Europe ou le Japon, le jeu privilégie le club de la saison 2026–2027. À période égale, il retient le plus grand temps de jeu disponible. Pour le Japon, le rapprochement utilise le nom complet normalisé, des variantes vérifiées et l’âge quand il est connu. Les deux Tevita Tatafu sont bien distincts. L’un est pilier à Bayonne et joue pour la France, l’autre est troisième ligne à Tokyo et joue pour le Japon.

Les âges sont exprimés en années autour de 2026 et peuvent varier d’un an selon la date anniversaire. Pour le Japon, le calcul utilise l’année de naissance. Le jeu écarte les joueurs de plus de 41 ans. Les {sum(p[7] for p in players)} âges manquants sont estimés par la médiane des âges connus au même poste dans l’équipe, ou à 24 ans sans autre indication. Le dernier champ de chaque fiche signale ces estimations.

Les sélections nationales ont priorité sur les indications de nationalité des clubs. Le marqueur international concerne {sum(p[6] for p in players)} joueurs recensés en sélection ou identifiés comme internationaux actuels ou anciens. Il ne garantit ni une cape officielle ni une éligibilité réglementaire actuelle. Les listes complémentaires de sélections aident à identifier les joueurs déjà dans les clubs. Quand le pays est inconnu, la fiche conserve un champ vide et le moteur applique sa convention de rattachement.

Les notes, le potentiel, les contrats, les salaires, les budgets, les résultats et les promotions du centre de formation sont simulés. Les minutes renseignées correspondent au relevé disponible dans les fiches de club. Une valeur nulle peut aussi indiquer une donnée indisponible, en particulier au Japon. Certains joueurs polyvalents ont un poste principal adapté aux besoins de la simulation.

## Internationaux rattachés à un club

Le fichier `data/assignments.json` rattache {len(assignments)} internationaux absents des premiers extraits à un club. Il utilise les tableaux complémentaires de Wikipédia de la saison 2026–2027 dont les effectifs du Super Rugby 2027. Les liens par club figurent dans le supplément. Le rapprochement exige un seul club correspondant au nom complet normalisé et au pays sportif. Le répertoire des anciens de Moana Pasifika est exclu. Les indications de club restent des conventions de départ pour la simulation.

## Reproduire la fusion

Depuis la racine du projet, lancer `python3 tools/merge.py` avec Python 3. Le script utilise les fichiers locaux `clubs.json`, `squads.json`, `japan.json`, `nations.json` ainsi que `others.json` et `assignments.json` du répertoire `data`. Il régénère `data/players.json` et ce document sans accès réseau.

Chaque ligne du tableau de joueurs contient dans l’ordre le nom, l’identifiant du club, le poste, l’âge, le pays, les minutes, l’indicateur international et l’indicateur d’âge estimé.

## Effectifs et compétitions

Les liens de compétition renvoient à It’s Rugby. Les effectifs de première division japonaise proviennent des fiches officielles de la Japan Rugby League One. Les chiffres ci-dessous comptent les joueurs après rapprochement.
"""]
for code, (label, slug) in competitions.items():
    teams = [c for c in clubs.values() if c['league'] == code]
    count = sum(1 for p in players if p[1] and clubs[p[1]]['league'] == code)
    lines.append(f"### [{label}](https://itsrugby.fr/competitions/{slug}/) · {len(teams)} clubs · {count} joueurs\n")
    for team in teams:
        url = jp_urls.get(team['id'], f"https://itsrugby.fr/equipes/{team['id']}/")
        line = f"- [{team['name']}]({url})"
        if team['id'] in jp_urls:
            article = wiki[int(url.split('/')[-1]) - 123]
            line += f" · [Indications de pays sur Wikipédia](https://en.wikipedia.org/wiki/{article})"
        lines.append(line)
    lines.append("")
lines.extend(["## Sélections jouables", "", "Les effectifs correspondent aux listes de la saison 2026–2027. Le nombre inclut les internationaux supplémentaires identifiés dans les clubs.", ""])
for source in (national, others):
    for nat, url in sorted({(p['nat'], p['url']) for p in source}):
        count = sum(1 for p in players if p[6] and p[4] == nat)
        lines.append(f"- [{nat}]({url}) · {count} joueur{'s' if count != 1 else ''} dans le jeu")
    if source is national:
        lines.extend(["", "## Sélections complémentaires", "", "Pour les Pays-Bas, le Brésil et l’Allemagne, les extraits disponibles renvoient à 2025–2026. La liste de la Namibie est issue de Wikipédia.", ""])
lines.extend(["", "## Vérifications complémentaires", "",
              "- [Blair Kinghorn](https://scottishrugby.org/teams/scotland-men/blair-kinghorn/) et [Ollie Smith](https://scottishrugby.org/teams/scotland-men/ollie-smith/) sont utilisables à l’arrière selon Scottish Rugby.",
              "- [Caelan Doris](https://en.wikipedia.org/wiki/Caelan_Doris) a été ajouté au Leinster et à l’Irlande en complément des extraits de départ.",
              "- [Calendrier et stades de la Japan Rugby League One](https://league-one.jp/en/schedule/). Les enceintes retenues pour les équipes itinérantes sont représentatives.", ""])
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'sources.md').write_text('\n'.join(lines), encoding='utf8')
