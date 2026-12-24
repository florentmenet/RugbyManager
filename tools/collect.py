"""Extraction des seuls faits sportifs publics des effectifs It's Rugby.
Utilisation facultative pour actualiser les données de départ."""
import json,re,sys,time,subprocess
from pathlib import Path
from bs4 import BeautifulSoup
DIR=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else DIR/'build'/'club'
src.mkdir(parents=True,exist_ok=True)
clubs=json.load(open(DIR/'data'/'clubs.json' if (DIR/'data'/'clubs.json').is_file() else src.parent/'clubs.json'))
if isinstance(clubs,dict):clubs=list(clubs.values())
out=[]
posmap={'Centre':'CE','Talonneur':'HK','Ailier':'WG','Pilier':'PR','1/2 Melee':'SH','1/2 Ouverture':'FH','2eme ligne':'LK','3eme ligne':'BR','Arrière':'FB'}
for c in clubs:
    key = c['id']
    if c['league']=='JPN':continue
    dest=src/key
    if not dest.exists():
        time.sleep(1)
        subprocess.run(['curl','-fLsS','-o',str(dest),'https://itsrugby.fr/equipes/'+key+'/'],check=True)
    s=BeautifulSoup(dest.read_bytes(),'lxml')
    for card in s.select('.fd-eff-row'):
        pos=posmap.get(card.get('data-pos-detail'))
        if not pos:continue
        name=card.select_one('.fd-tr-nom').get_text(' ',strip=True)
        age=re.search(r'(\d+) ans',card.select_one('.fd-tr-poste').text)
        age=int(age[1]) if age else None
        stats=[int(i.text.strip().replace(' ','').replace('\xa0','')) if i.text.strip().replace(' ','').replace('\xa0','').isdigit() else 0 for i in card.select('.fd-tr-dos-ch b')]
        linked=card.select_one('.fd-tr-dos-lien')
        pid=re.search(r'-(\d+)/',linked['href'])[1] if linked else ''
        out.append(dict(id=pid,name=name,pos=pos,age=age if age and 16<=age<=45 else None,club=key,mins=stats[1] if len(stats)>1 else 0))
json.dump(out,open(DIR/'data'/'squads.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(out),len(set(p['id'] for p in out)),Counter(p['club'] for p in out).most_common()[-7:],Counter(p['age'] for p in out))
print([(p['name'],p['age'],p['pos']) for p in out if p['club']=='stade-toulousain'])
