"""Supplément facultatif de nationalités. Requiert Python 3 et lxml.

Les pages sont téléchargées une fois par club et mises en cache. On peut
réutiliser les données extraites sans réseau en conservant ce répertoire.
"""
import json
from argparse import ArgumentParser
from collections import Counter, defaultdict
from pathlib import Path
import re
import subprocess
import time
from unicodedata import normalize
from urllib.parse import quote

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

PAGES = """
pau Section_Paloise -
stade-toulousain Stade_Toulousain Stade_toulousain
lou Lyon_OU Lyon_olympique_universitaire_rugby
montpellier Montpellier_Hérault_Rugby Montpellier_Hérault_Rugby
union-bordeaux-begles Union_Bordeaux_Bègles Union_Bordeaux_Bègles
toulon RC_Toulon Rugby_club_toulonnais
bayonne Aviron_Bayonnais Aviron_bayonnais_rugby_pro
clermont ASM_Clermont_Auvergne ASM_Clermont_Auvergne
la-rochelle Stade_Rochelais Stade_rochelais
stade-francais Stade_Français_Paris Stade_français_Paris_rugby
racing-92 Racing_92 Racing_92
castres Castres_Olympique Castres_olympique
usap USA_Perpignan Union_sportive_Arlequins_perpignanais
vannes RC_Vannes Rugby_club_vannetais
oyonnax Oyonnax_Rugby Oyonnax_Rugby
provence-rugby Provence_Rugby Provence_Rugby
grenoble FC_Grenoble_Rugby Football_Club_de_Grenoble_rugby
valence-romans-drome-rugby Valence_Romans_Drôme_Rugby Valence_Romans_Drôme_Rugby
brive CA_Brive Club_athlétique_Brive_Corrèze_Limousin
aurillac Stade_Aurillacois Stade_aurillacois_Cantal_Auvergne
soyaux-angouleme Soyaux_Angoulême_XV_Charente Soyaux_Angoulême_XV_Charente
agen SU_Agen Sporting_Union_Agen_Lot-et-Garonne
biarritz Biarritz_Olympique Biarritz_olympique_Pays_basque
montauban US_Montauban Union_sportive_montalbanaise
dax US_Dax Union_sportive_dacquoise
nice - Stade_niçois
colomiers Colomiers_Rugby Colomiers_Rugby
narbonne - Racing_Club_narbonnais
nevers USON_Nevers Union_sportive_olympique_nivernaise
beziers AS_Béziers_Hérault Association_sportive_de_Béziers_Hérault
leicester Leicester_Tigers
saracens Saracens_F.C.
bristol Bristol_Bears
bath Bath_Rugby
gloucester Gloucester_Rugby
northampton Northampton_Saints
sale Sale_Sharks
exeter Exeter_Chiefs
harlequins Harlequin_F.C.
newcastle Newcastle_Red_Bulls
leinster Leinster_Rugby
stormers Stormers
bulls Bulls_(rugby_union)
edinburgh-rugby Edinburgh_Rugby
glasgow-warriors Glasgow_Warriors
sharks Sharks_(rugby_union)
connacht Connacht_Rugby
cardiff-rugby Cardiff_Rugby
munster Munster_Rugby
ulster Ulster_Rugby
benetton-rugby Benetton_Rugby
dragons-rfc Dragons_RFC
lions Lions_(United_Rugby_Championship)
ospreys Ospreys_(rugby_union)
scarlets Scarlets
zebre Zebre_Parma
wellington-hurricanes Hurricanes_(rugby_union)
waikato-chiefs Chiefs_(rugby_union)
canterbury-crusaders Crusaders_(rugby_union)
auckland-blues Blues_(Super_Rugby)
queensland-reds Queensland_Reds
act-brumbies Brumbies_(rugby_union)
western-force Western_Force
nsw-waratahs New_South_Wales_Waratahs
otago-highlanders Highlanders_(rugby_union)
fidjian-drua Fijian_Drua
moana-pasifika List_of_Moana_Pasifika_players
"""

# Variantes vérifiées, recherchées exclusivement dans le même effectif.
SPELLINGS = """
Lesko Kaulashvili|Lekso Kaulashvili
Augusto Rimini|Augusto Ramini
Louan Courtie|Louan Coutie
Valentin Delpy|Valemntin Delpy
Bixintxo Daguerre|Binintxo Daguerre
Lukas Amati|Lukas Amatio
Fousseynou Cissokho|Fousseynou Cissohko
Alexandre Tchaptchet Noutcha|Alexandre Tchaptchet
Wilfried Hounkpatin|Wilfrid Hounkpatin
Thomas Banks|Tom Banks
Alexander Masibaka|Alex Masibaka
Amir Hattouma|Amir Hattouna
David George Ribbans|David Ribbans
Christian Mendes Tani|Christian Mendes
Ewen Tanguy|Ewan Tanguy
Giani Calleya|Gianni Calleya
Jose Junior Kpoku|Junior Kpoku
Setariki Tuicuvu|Seta Tuicuvu
Ignacio David Calles|Ignacio Calles
Ewan Thomas Johnson|Ewan Johnson
Bixente Lahitète|Baxine Lahitete
Gabriel Lapègue Lafaye|Gabriel Lapegue
Killian Geraci|Kilian Geraci
Robert James du Preez|Robert du Preez
Cedric Jonathan Atlan|Cedric Atlan
Thibault Lanen|Thibaud Lanen
Antoine Chalus|Antoine Chalus-Cercy
Robert Leota|Rob Leota
Léo Michaux Vargas|Léo Michaux
Upaleto Feao|Upaleto Feno
Quentin Lespiaucq-Brettes|Quentin Lesplaucq
William Skelton|Will Skelton
Nolhann Couillaud|Nolhann Couilloud
Charles Kante-Samba|Charles Kanta-Samba
Petero Taviraki Mailulu|Petero Mailulu
Yoan Tanga Mangene|Yoan Tanga
Alvereti Freddy Duguivalu|Alivereti Duguivalu
Jeremy Charles Ward|Jeremy Ward
Gia Kharaishvili|Giorgi Kharaishvili
Serupepeli Uru|Seru Uru
Shingi Manyarara|Shingirai Manyarara
Gaston Lagneau|Gaaton Lagneau
Veresa Tuqovu Ramototabua|Veresa Ramototabua
Santiago Arata Perrone|Santiago Arata
Davit Lagvilava|Davit Lagvlava
Jake McIntyre|Jack McIntyre
Braydon Maurice Ennor|Braydon Ennor
Riko Buliruarua|Eneriko Buliruarua
Elliott Roudil|Eliott Roudil
Iliesa Baravilala|Iliesia Baravilalava
Nic Schonert|Nick Schonert
Millenium Sanerivi|Mills Sanerivi
Inia Junior Tabuavou|Inia Tabuavou
Ratu Leone Rotuisolia|Leone Rotuisolia
Karim Qadiri|Karim Qadirii
Andres Zafra Tarazona|Andrés Zafra
Cyprien Kileztly|Cyprien Kileztky
Paul Cellio Zwiler|Paul Cellio
Kaveinga Finau|Inga Finau
Martin Gabriel Bogado|Martin Bogado
Brendon Nansen|Brandon Nansen
Maël Navizet|Maël Naivzety
Axel Bruchet|Axel Buchet
Calum Randle|Callum Randle
Mathieu Vachon|Matthieu Vachon
Maxence Biasotto|Maxence Bisaotto
Victor Rayeur|Victor Rayneur
Gymael Jean-Jacques|Gymaёl Jean-Jacques
Robert Rodgers|Robbie Rodgers
Yassin Boutemani|Yassin Boutemmani
Jean-Yves Liufau|Jean-Yves Biufau
Benjamin Botica|Ben Botica
Mathis Lafon|Mathis Lafou
Georgy Balakarev|George Balakarev
Arthur Proult|Arthur Poult
Florent Guion|Floren Guion
Ivan Farace|Ivan Farrance
Tomasi Fineanganofo|Tomaso Fineanganofo
Dylan Noudofinin Cazemajou|Dylan Cazemajou
Julien Lebian|Julien Debian
John Henry Heath Backhouse|Heath Backhouse
Aston Brad Fortuin|Aston Fortuin
Raphaël Dubois|Raphaёl Dubois
Andréa Sacco|André Sacco
Valentin Simutauga|Valentin Simutoga
Frédéric Quercy|Fred Quercy
Maël Castel|Maёl Castel
John Thomas Jackson|JT Jackson
Paul Arnaud Ausset|Paul Ausset
Mathys Pardies|Mathys Pardie
Mickaël Simutoga|Michael Simutoga
Farell Delourmel|Farell Delmourel
Martin Alonso Munoz|Martín Alonso
Atonio Ulutuipalelei|Atonio Ulutuipaleiei
Federico Ignacio Lavanini|Federico Lavanini
Aitor Kitutu|Aitou Kitutu
Bastien Pepin|Bastien Peppi
Philippus Kleynhans|Phillip Kleynhans
Johan Georg Wasserman|Johan Wasserman
Hugues Bastide|Hughes Bastide
Thomas Canaleta|Thomas Camaleta
Enslin Claasen|Ensin Claasen
Charles Clare|Charlie Clare
Emeka Remigius Ilione|Emeka Ilione
Joe Woodward|Joseph Woodward
Ollie Hartley|Olly Hartley
Alan McGinty|AJ MacGinty
Daniel du Preez|Dan du Preez
William Muir|Will Muir
Kealan Freeman Price|Keelan Freeman-Price
Delan Gwynne|Deian Gwynne
Luca Woodyatt|Lucas Woodyatt
Krystof Wood|Krystoff Wood
Tomos Evans|Tomoas Evans
Juan John (JJ) van der Mescht|JJ van der Mescht
Olly Sleightholme|Ollie Sleightholme
Cebolenkosi Dlamini|Cebo Dlamini
William Goodrick-Clarke|Will Goodrick-Clarke
Benjamin Coen|Ben Coen
Ollie Woodburn|Olly Woodburn
Stuart Townsend|Stu Townsend
William Hobson|Will Hobson
James Andrew Dun|James Dun
Mike Rewcastle|Micky Rewcastle
Zuriel Togiatamata|Zuriel Togiatama
Rusiate Tuima|Rus Tuima
Cameron Hamish Hutchison|Cammy Hutchison
Sam Arnold|Sammy Arnold
Brandon Jackson-Richards|Brandon Jackson
Pouri Gordon Rakete-Stones|Pouri Rakete-Stones
Josh Kenny|Joshua Kenny
Mbongeni Mbonambi|Bongi Mbonambi
Joshua Boulle|Josh Boulle
Mfundo Kevin Ndhlovu|Mfundo Ndhlovu
Warrick Wayne Gelant|Warrick Gelant
Johan Neethling Fouche|Neethling Fouché
John Dave Schickerling|JD Schickerling
Leolin Lucien Zas|Leolin Zas
Adriaan Ruhan Nel|Ruhan Nel
Dylan Thomas Smith|Dylan Smith
Sithembiso Sithole|Sti Sithole
Ruan Stefan Vermaak|Ruan Vermaak
Nicolaas Jacobus Janse van Rensburg|Nico Janse van Rensburg
Celimpilo Gumede|Mpilo Gumede
Izak Jacobus Burger|Zak Burger
Sango (Saida) Xamlashe|Sango Xamlashe
Devon Frank Williams|Devon Williams
Albertus Paul de Wet|Paul de Wet
Curwin Dominique Bosch|Curwin Bosch
Harold William Vorster|Harold Vorster
Stedman-Gee Rivett Gans|Stedman Gans
Willem Jacobus Le Roux|Willie le Roux
Finlay Richardson|Fin Richardson
Ottavio Tuipulotu|Tavi Tuipulotu
Vincent Philip Koch|Vincent Koch
Nemo Gunther Roelofse|Nemo Roelofse
Fezokuhle Mbatha|Fez Mbatha
Darrien-Lane Landsberg|Darrien Landsberg
Gianni Dean Lombard|Gianni Lombard
Donovan Don|Donavan Don
Siphosethu Mnebelele|Esethu Mnebelele
Jason Howell Jenkins|Jason Jenkins
Phendulani Buthelezi|Phepsi Buthelezi
Litelihle Bester|Lili Bester
David Heffernan|Dave Heffernan
Francois Daniel van Wyk|Francois van Wyk
Joshua Daniel Murphy|Josh Murphy
Daniel Thomas|Dan Thomas
Cam Winnett|Cameron Winnett
Thomas Farrell|Tom Farrell
Michael Haley|Mike Haley
Robert Herring|Rob Herring
Connor Magee|Conor Magee
Juarno Marc-quin Augustus|Juarno Augustus
Mike Lowry|Michael Lowry
Aitzol King|Aitzol Arenzana-King
Eli Colin Snyman|Eli Snyman
Dave McCann|David McCann
Gonzalo Ezequiel Hughes|Gonzalo Hughes
Sebastiano Negri Da Oleggio|Sebastian Negri
Alessandrio Izekor|Alessandro Izekor
Rhyno Christo Smith|Rhyno Smith
Jared Lee Rosser|Jared Rosser
Elliott Dee|Elliot Dee
Barny Langton|Barny Langton-Cryer
Harri Beddall|Harry Beddall
Harri Keddie|Harrison Keddie
Jacobus Conradus van Vuuren|Conraad van Vuuren
Jean-Pierre du Preez|JP du Preez
Reinhardt Paul Nothnagel|Reinhard Nothnagel
Johannes JC Pretorius|JC Pretorius
Daniel Kasende Kalepula|Daniel Kasende
Sibabalwe Mahashe|Siba Mahashe
Steff Thomas|Steffan Thomas
Osian J. Williams|Osian Williams
Juan Manuel Pitinari|Juan Pitinari
Sergio Pellicciolli|Sergio Pelliccioli
Bautista Stavile Bravin|Bautista Stavile
Leonardo Sodo|Leonardo Sodo Migliori
Ngatungane Punivai|Ngane Punivai
Naitoa Ah Kuoi|Seuseu Naitoa Ah Kuoi
Dom Gardiner|Dominic Gardiner
Malachi Wrampling-Alec|Malachi Wrampling
Zac Hough|Zach Hough
Sefanaia Naivalu|Sefa Naivalu
Lachlan Anderson|Lachie Anderson
Matthew Faessler|Matt Faessler
Kenneth Harris|Kenny Harris
Tu'ukalikali Vaipulu|Tu'ukalilkali Vaipulu
Daniel Nelson|Dan Nelson
David Falesa Feliuai|David Feliuai
Tomas Robertson|Tom Robertson
Jackson Owen Iose|Jackson Iose
Sidney Harvey|Sid Harvey
Thomas Lambert|Tom Lambert
Nicholas Chan|Nick Chan
Joseph Dillon|Joe Dillon
Angus Ta'avao-Matau|Angus Taʻavao
Te Kamaka Howden|TK Howden
Mesulame Vuwai Dolokoto|Mesu Dolokoto
"""
COUNTRIES = """
FRA|France
ENG|England|Angleterre
SCO|Scotland|Écosse
WAL|Wales|Pays de Galles
IRL|Ireland|Republic of Ireland|Irlande
ITA|Italy|Italie
RSA|South Africa|Afrique du Sud
NZL|New Zealand|Nouvelle-Zélande
AUS|Australia|Australie
ARG|Argentina|Argentine
FJI|Fiji|Fidji
JPN|Japan|Japon
SAM|Samoa
TON|Tonga
GEO|Georgia (country)|Georgia|Géorgie
ESP|Spain|Espagne
POR|Portugal
URU|Uruguay
CHI|Chile|Chili
CAN|Canada
USA|United States|États-Unis
ROU|Romania|Roumanie
NAM|Namibia|Namibie
ZIM|Zimbabwe
GER|Germany|Allemagne
BEL|Belgium|Belgique
HKG|Hong Kong
KEN|Kenya
NED|Netherlands|Pays-Bas
BRA|Brazil|Brésil
PNG|Papua New Guinea
RUS|Russia|Russie
KOR|South Korea|Corée du Sud
ALG|Algeria|Algérie
SUI|Switzerland|Suisse
MAR|Morocco|Maroc
COK|Cook Islands|Îles Cook
MDA|Moldova|Moldavie
POL|Poland|Pologne
COD|Democratic Republic of the Congo|RD Congo|République démocratique du Congo
FIN|Finland|Finlande
SWE|Sweden|Suède
AUT|Austria|Autriche
ASA|American Samoa
MLI|Mali
SEN|Senegal|Sénégal
CMR|Cameroon|Cameroun
COL|Colombia|Colombie
CIV|Côte d'Ivoire
TUN|Tunisia|Tunisie
"""
lookup = {}
for row in COUNTRIES.strip().splitlines():
    code, *names = row.split('|')
    lookup.update({name: code for name in names})


def key(name):
    """Les traits d'union, accents et apostrophes varient entre les deux bases."""
    s = normalize('NFKD', name.lower().replace("ё", "e").replace("œ", "oe"))
    return re.sub('[^a-z]', '', s)


def clean(text):
    return re.split(r'\[|\(|\*| ST$', text.strip())[0].strip(' →←')


def read_page(path, url):
    if not path.exists():
        time.sleep(1)
        tmp = path.with_suffix('.partial')
        subprocess.run(['curl', '-fsSL', '--retry', '2', '--max-time', '35',
                        '-o', str(tmp), url], check=True)
        tmp.replace(path)
    return html.parse(str(path), parser=html.HTMLParser(encoding='UTF-8'))


def english(page, moana=False):
    if moana:
        for cell in page.xpath('//table[contains(@class,"wikitable")]//tr[td[3]]/td[2]'):
            flags = cell.xpath('.//img/@alt')
            if len(flags) == 1:
                yield clean(cell.text_content()), lookup.get(flags[0]), None
        return
    for table in page.xpath('//table[contains(@class,"wikitable")][.//li//span[@class="flagicon"]]'):
        title = table.text_content().strip().splitlines()[0].lower()
        if 'women' in title or not re.search(r'202[567]', title):
            continue
        if 'squad' not in title and 'additional players' not in title:
            continue
        for li in table.xpath('.//li'):
            flags = li.xpath('.//span[@class="flagicon"]//img/@alt')
            if len(flags) == 1:
                yield clean(li.text_content()), lookup.get(flags[0]), None


def french(page):
    for table in page.xpath('//table[contains(@class,"wikitable")]'):
        titles = [cell.text_content().strip() for cell in table.xpath('.//tr[1]/th')]
        if len(titles) < 3 or titles[0] != 'Nom' or 'naissance' not in titles[1].lower():
            continue
        if not titles[2].startswith('Nationalité sportive'):
            continue
        for row in table.xpath('.//tr[td[3]]'):
            name, born, country = row.xpath('./td')[:3]
            dates = born.xpath('.//time/@datetime')
            year = dates[0][:4] if dates else ''
            yield clean(name.text_content()), lookup.get(clean(country.text_content())), int(year) if year.isdigit() else None


def extract(cache):
    cache.mkdir(parents=True, exist_ok=True)
    links = defaultdict(list)
    index = defaultdict(set)
    for line in PAGES.strip().splitlines():
        club, *pages = line.split()
        for lang, slug in zip(('en', 'fr'), pages):
            if slug == '-':
                continue
            slug = quote(slug, safe='_().')
            path = cache / (('fr-' if lang == 'fr' else '') + slug)
            url = f'https://{lang}.wikipedia.org/wiki/{slug}'
            page = read_page(path, url)
            rows = french(page) if lang == 'fr' else english(page, club == 'moana-pasifika')
            count = 0
            for name, country, year in rows:
                if country and len(name.split()) >= 2:
                    index[key(name)].add((club, country, year))
                    count += 1
            if count:
                links[club].append(f'[{lang.upper()}]({url})')
            else:
                print("Effectif non reconnu", url)
    return index, links


def supplement(players, squads, index):
    count = Counter(key(row[0]) for row in players)
    aliases = dict(row.split('|') for row in SPELLINGS.strip().splitlines())
    # Les joueurs d'une même fiche It’s Rugby peuvent apparaître dans deux
    # clubs, notamment à la suite d'un transfert entre deux championnats.
    teams = defaultdict(set)
    ids = defaultdict(set)
    for row in squads:
        ids[key(row['name'])].add(row['id'])
        teams[row['id']].add(row['club'])
    out = {}
    stats = Counter()
    for name, club, _, age, nat, _, _, estimated in players:
        if nat:
            continue
        n = key(name)
        if count[n] != 1 or len(ids[n]) > 1:
            stats['homonymes'] += 1
            continue
        clubs = {club}
        for pid in ids[n]:
            clubs.update(teams[pid])
        evidence = set(index.get(n, set()))
        if name in aliases:
            alias = key(aliases[name])
            if not count[alias]:
                evidence.update(r for r in index.get(alias, set()) if r[0] == club)
        # Exiger un club en commun et aucun conflit de pays. Un âge réel
        # incompatible avec l'année de naissance bloque la correspondance.
        found = [(c, country, year) for c, country, year in evidence if c in clubs]
        if not found:
            stats['sans correspondance'] += 1
            continue
        if not estimated and any(year and abs(2026 - year - age) > 1 for _, _, year in found):
            stats['âges incompatibles'] += 1
            continue
        codes = {r[1] for r in evidence}
        if len(codes) != 1:
            stats['pays contradictoires'] += 1
            continue
        out[name] = codes.pop()
        stats['identifiés'] += 1
    print(dict(stats))
    return out


def document(players, countries, links):
    path = ROOT / 'docs' / 'sources.md'
    heading = "## Supplément de nationalités sportives"
    base = path.read_text(encoding='utf8').split(heading)[0].rstrip()
    total = sum(not p[4] for p in players)
    lines = [base, "", heading, "", f"""Le fichier facultatif `data/countries.json` complète **{len(countries)} des {total} fiches** sans pays dans la base principale. Il reste {total-len(countries)} cas sans correspondance fiable. Les indications des équipes nationales restent prioritaires. Ce supplément ne modifie ni les clubs, ni les postes, ni le statut international.

Les tableaux d’effectifs de Wikipédia en anglais et en français apportent des indications de nationalité sportive. Certaines pages couvrent aussi les Espoirs, les réserves et les académies. Elles décrivent principalement la saison 2026–2027, parfois 2025–2026. Pour le Super Rugby, les effectifs 2026 ou 2027 et le répertoire des anciens joueurs de Moana Pasifika servent uniquement à identifier le pays. Un drapeau peut indiquer une origine ou une fédération représentée à une date donnée. Il ne prouve pas l’éligibilité.

Le rapprochement exige un prénom et un nom complets normalisés, ou une variante explicitement référencée pour le même club. Il vérifie l’appartenance au club, y compris les transferts signalés par le même identifiant dans les extraits. Les homonymes, les pays contradictoires et les dates de naissance incompatibles sont écartés. Le fichier est indexé par nom exact du jeu.

Après la fusion principale, exécuter `python3 tools/nationalities.py` avec `lxml` et `curl` pour reconstruire ce complément. La première exécution télécharge les pages d’effectifs par club. Les suivantes utilisent le cache local dans `build/countries`.

### Articles consultés par club
"""]
    for c in json.loads((DATA / 'clubs.json').read_text(encoding='utf8')):
        if c['id'] in links:
            lines.append(f"- {c['name']} · " + " · ".join(links[c['id']]))
    path.write_text('\n'.join(lines) + '\n', encoding='utf8')


def main():
    parser = ArgumentParser()
    parser.add_argument('--cache', type=Path, default=ROOT / 'build' / 'countries')
    args = parser.parse_args()
    players = json.loads((DATA / 'players.json').read_text(encoding='utf8'))
    squads = json.loads((DATA / 'squads.json').read_text(encoding='utf8'))
    index, links = extract(args.cache)
    countries = supplement(players, squads, index)
    assert not any(nat and name in countries for name, _, _, _, nat, *_ in players)
    assert len(countries) > 1800, "Extraction anormalement faible, vérifier les sources."
    (DATA / 'countries.json').write_text(json.dumps(countries, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    document(players, countries, links)


if __name__ == '__main__':
    main()
