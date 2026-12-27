"""Associe au nom du jeu un gabarit public (cm, kg) quand l'identité est unique."""
from collections import Counter
import ast
import re
from argparse import ArgumentParser
from pathlib import Path
from federal import ROOT, page, load, cards, norm, dump

def aliases():
    # Même orthographe que la fusion initiale sans réexécuter la fusion.
    file=(ROOT/'tools'/'merge.py').read_text(encoding='utf8')
    for line in ast.parse(file).body:
        if isinstance(line,ast.Assign) and getattr(line.targets[0],'id',None)=='aliases':
            return ast.literal_eval(line.value)
    return {}

def dimensions(cache, federal, japan, nations):
    add=load('federal')
    players=load('players')+add['players']+add['reserve']['players']
    counts=Counter(norm(p[0]) for p in players)
    unique={norm(p[0]):p for p in players if counts[norm(p[0])]==1}
    names=aliases()
    def assign(name,slug,age,h,w):
        player=unique.get(norm(names.get(name,name)))
        if not player or not (151<=h<=220 and 56<=w<=165 and 18<=w/(h/100)**2<=43):
            return
        if slug and slug!=player[1]:return
        if age and not player[7] and abs(age-player[3])>1:return
        out.setdefault(player[0],[h,w])
    out={}
    def collect(tree,club):
        for node,name,pid in cards(tree):
            values=node.xpath('.//*[@class="fd-tr-dos-gab"]')
            if not values:continue
            match=re.fullmatch(r'(\d+)\s*cm,\s*(\d+)\s*kg',values[0].text_content().strip())
            if not match:continue
            birth=re.search(r'(\d+) ans',node.xpath('.//*[@class="fd-tr-poste"]')[0].text_content())
            assign(name,club,int(birth[1]) if birth else None,int(match[1]),int(match[2]))
    for c in load('clubs'):
        if c['league']!='JPN': collect(page(cache,c['id']),c['id'])
    for c in add['clubs']+add['reserve']['clubs']:
        collect(page(federal,c['id']),c['id'])
    for url,club in sorted(set((r['url'],r['club']) for r in load('japan'))):
        soup=page(japan,'team'+url.split('/')[-1],url)
        for link in soup.xpath('//a[contains(@href,"/player/")]'):
            cols=[td.text_content().strip() for td in link.xpath('../../td')]
            if len(cols)!=6: continue
            name,pos,h,w,born,cat=cols
            if re.fullmatch(r'\d+cm',h) and re.fullmatch(r'\d+kg',w) and born[-4:].isdigit():
                assign(name,club,2026-int(born[-4:]),int(h[:-2]),int(w[:-2]))
    for url in sorted({p['url'] for p in load('nations')}):
        collect(page(nations,url.split('/')[-2],url),'')
    print(len(out),'gabarits. Couverture par lot :')
    for rows in [load('players'),add['players'],add['reserve']['players']]:
        print(sum(p[0] in out for p in rows),'sur',len(rows))
    dump('gabarits',out)

if __name__=='__main__':
    parser=ArgumentParser()
    for arg,folder in [('cache','club'),('federal','federal'),('japan','japan'),('nations','nations')]:
        parser.add_argument('--'+arg,type=Path,default=ROOT/'build'/folder)
    dimensions(**vars(parser.parse_args()))
