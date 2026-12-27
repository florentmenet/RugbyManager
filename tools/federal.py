"""Extraction reproductible des listes de la saison 2026–27. Python 3, lxml, curl."""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
from lxml import html
from argparse import ArgumentParser
import re, json, time, subprocess, unicodedata

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
# identifiant It’s Rugby, sigle du jeu, nom usuel, force initiale simulée
BASE = """chambery|SOC|Chambéry|68
massy|RCME|Massy|67
carcassonne|USC|Carcassonne|68
orleans|RCO|Orléans|63
rouen|RNR|Rouen|65
mont-de-marsan|SMR|Mont-de-Marsan|67
perigueux|CAP|Périgueux|65
albi|SCAI|Albi|66
suresnes|RCS|Suresnes|62
bourgoin|CSBJ|Bourgoin-Jallieu|64
marcq-en-baroeul|OMR|Marcq-en-Barœul|61
vienne|CSV|Vienne|60
rennes|REC|Rennes|60
us-bressane|USB|Bourg-en-Bresse|63
nantes|SNT|Nantes|62
langon|SL|Langon|62
annonay|CSA|Annonay|58
servette-geneve|SRC|Genève|59
floirac|CMF|Floirac|58
rumilly|RCSR|Rumilly|58
salles|USS|Salles|59
saint-medard|SMRC|Saint-Médard|57
stade-metropolitain|STM|Métropolitain|59
macon|ASMC|Mâcon|58
drancy|UDSD|Drancy|56
marmande|USMR|Marmande|56
aubenas|RCAV|Aubenas|62
auch|RCA|Auch|61
saint-jean-de-luz|SJLO|Saint-Jean-de-Luz|61
nimes|RCNG|Nîmes|60
graulhet|SCG|Graulhet|59
tyrosse|UST|Tyrosse|59
peyrehorade|PS|Peyrehorade|57
fleurance|ASF|Fleurance|58
valence-dagen|AV|Valence d’Agen|57
mauleon|SAM|Mauléon|57
la-seyne|USSE|La Seyne|57
tricastin|RCTRI|Tricastin|55"""
# Six clubs par poule et deux vainqueurs simulés des barrages des septièmes.
RESERVE = """tours|USTR|Tours|57
st-jean-en-royans|SCR|Saint-Jean-en-Royans|56
montmelian|USMM|Montmélian|55
beauvais|BXV|Beauvais|55
courbevoie|RCC|Courbevoie|54
nuits-saint-georges|CSN|Nuits-Saint-Georges|54
us-issoire|USI|Issoire|53
monaco|ASMR|Monaco|57
leucate-corbieres|SCL|Leucate|55
gruissan|AGR|Gruissan|54
mazamet|SCM|Mazamet|55
agde|ROA|Agde|54
palavas|RCMP|Palavas|54
blagnac|BSCR|Blagnac|57
cahors|CSC|Cahors|56
st-sulpice-sur-leze|USSL|Saint-Sulpice|55
l-isle-jourdain|USL|L’Isle-Jourdain|54
grenade|GS|Grenade|54
sarlat|CAS|Sarlat|54
limoges|USAL|Limoges|54
bagneres|SB|Bagnères|57
anglet|AORC|Anglet|56
gujan-mestras|UAGM|Gujan-Mestras|56
monflanquin|4C|4 Cantons|55
soustons|ASSO|Soustons|54
oloron|FCO|Oloron|54"""
NAMES = {'chambery':'SOC Rugby Savoie Mont Blanc','rennes':'Rennes Étudiants Club Rugby',
         'drancy':'Union Drancy Saint-Denis Rugby 93','rumilly':'Rugby Club Savoie Rumilly',
         'mauleon':'SA Mauléonais Rugby', 'us-issoire':'Union Sportive Issoirienne'}
STADIUMS = {'chambery':'Chambéry Savoie Stadium','carcassonne':'Stade Albert-Domec',
            'mont-de-marsan':'Stade André-et-Guy-Boniface','bourgoin':'Stade Pierre-Rajon',
            'rouen':'Stade Robert-Diochon','perigueux':'Stade Francis-Rongiéras',
            'orleans':'Stade de la Source','drancy':'Stade Guy-Môquet',
            'servette-geneve':'Stade de Genève','saint-jean-de-luz':'Stade du Pavillon bleu',
            'rennes':'Stade du Commandant Bougouin','us-bressane':'Stade Marcel-Verchère',
            'marcq-en-baroeul':'Stadium Lille Métropole','stade-metropolitain':'Stade Boiron-Granger',
            'valence-dagen':'Stade Évelyne-Jean-Baylet','bagneres':'Stade Marcel-Cazenave',
            'blagnac':'Stade Ernest-Argelès','tricastin':'Stade Georges-Perriod',
            'grenade':'Stade Jean-Marie-Fages','gujan-mestras':'Stade Louis-Bézian'}
POS = {'Centre':'CE','Talonneur':'HK','Ailier':'WG','Pilier':'PR','1/2 Melee':'SH',
       '1/2 Ouverture':'FH','2eme ligne':'LK','3eme ligne':'BR','Arrière':'FB','Arriere':'FB','3e ligne':'BR'}

def load(stem):
    return json.loads((DATA / (stem + '.json')).read_text(encoding='utf8'))

def dump(stem, value):
    (DATA / (stem + '.json')).write_text(json.dumps(value, ensure_ascii=False, separators=(',',':')),encoding='utf8')

def norm(name):
    return re.sub('[^a-z]', '', unicodedata.normalize('NFKD',name.lower().replace("œ","oe")))

def page(cache, slug, url=None):
    cache.mkdir(parents=True,exist_ok=True)
    file=cache/slug
    if not file.exists():
        target = url or f'https://itsrugby.fr/equipes/{slug}/'
        tmp=file.with_suffix('.partial')
        time.sleep(1)
        subprocess.run(['curl','-fsSL','--max-time','35','-o',str(tmp),target],check=True)
        tmp.replace(file)
    return html.parse(str(file),parser=html.HTMLParser(encoding='utf-8'))

def cards(tree):
    for node in tree.xpath('//div[contains(@class,"fd-eff-row")]'):
        name=node.xpath('.//*[@class="fd-tr-nom"]')[0].text_content().strip()
        match=re.search(r'-(\d+)/',node.xpath('.//a[@class="fd-tr-dos-lien"]/@href')[0])
        if match and len(name.split())>=2:
            yield node, name, match[1]

def team(tree, row, league, pool):
    slug, abbr, short, power=row.split('|')
    title=tree.xpath('//h1')[0].text_content().split(':')[0].strip()
    stadium=next((x.xpath('dd')[0].text_content().split(' - ')[0].strip()
                  for x in tree.xpath('//*[@class="fd-info"]') if x.xpath('dt')[0].text_content().startswith('Stade')),None)
    colors=tree.xpath('//*[local-name()="use" and starts-with(@fill,"#")]/@fill')
    assert all(re.match(r'^#[a-fA-F0-9]{6}$',c) for c in colors[:2]), slug
    club=dict(id=slug,name=NAMES.get(slug,title),short=short,abbr=abbr[:4],power=int(power),league=league,
              stadium=STADIUMS.get(slug,stadium),nat={'monaco':'MON','servette-geneve':'SUI'}.get(slug,'FRA'),
              color=colors[0].upper(),second=colors[1].upper())
    if pool: club['pool']=pool
    assert club['stadium'], slug
    return club

def main(cache):
    taken_ids={r['id'] for r in load('squads')+load('nations')}
    taken_names={norm(r[0]) for r in load('players')}
    existing={c['id'] for c in load('clubs')}
    nat={r['id']:r['nat'] for r in load('others') if r['id']}
    ages=defaultdict(list)
    candidates=[]
    data=dict(clubs=[],players=[],reserve=dict(clubs=[],players=[]))
    for reserve,rows in enumerate([BASE,RESERVE]):
        key=data['reserve'] if reserve else data
        for i,row in enumerate(rows.splitlines()):
            slug=row.split('|')[0]
            assert slug not in existing
            existing.add(slug)
            tree=page(cache,slug)
            pool=0 if reserve or i<14 else (1 if i<26 else 2)
            club=team(tree,row,'NAT' if not reserve and i<14 else 'NAT2',pool)
            key['clubs'].append(club)
            for node,name,pid in cards(tree):
                pos=POS.get(node.get('data-pos-detail'))
                if not pos or pid in taken_ids or norm(name) in taken_names: continue
                m=re.search(r'(\d+) ans',node.xpath('.//*[@class="fd-tr-poste"]')[0].text_content())
                age=int(m[1]) if m else None
                if age and not 17<=age<=41: continue
                if age: ages[slug,pos].append(age)
                vals=[re.sub(r'\D','',v.text_content()) for v in node.xpath('.//*[@class="fd-tr-dos-ch"]/span/b')]
                mins=int(vals[1] or 0) if len(vals)>=2 else 0
                candidates.append((reserve,slug,pid,name,pos,age,mins))
    for reserve,slug,pid,name,pos,age,mins in sorted(candidates,key=lambda row:(row[0],-row[-1])):
        if pid in taken_ids or norm(name) in taken_names: continue
        taken_ids.add(pid)
        taken_names.add(norm(name))
        age_est=age or round(median(ages[slug,pos] or [25]))
        key=data['reserve'] if reserve else data
        key['players'].append([name,slug,pos,age_est,nat.get(pid,''),mins,int(pid in nat),int(not age)])
    for batch in (data,data['reserve']):
        count=Counter(p[1] for p in batch['players'])
        print(len(count),'clubs,',sum(count.values()),'joueurs, dont',sum(p[7] for p in batch['players']),'âges estimés et',sum(bool(p[4]) for p in batch['players']),'sélections identifiées.')
        assert len(batch['clubs'])==len(count)
        print('Plus petits effectifs', count.most_common()[-4:])
        assert min(count.values())>=23
    dump('federal',data)

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--cache',type=Path,default=ROOT/'build'/'federal')
    main(parser.parse_args().cache)
