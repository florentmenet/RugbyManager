"""Assemble le jeu en un fichier local, sans dépendance d’exécution."""
from pathlib import Path
import json, base64, os
os.chdir(Path(__file__).resolve().parents[1])
def read(p): return Path(p).read_text(encoding="utf-8")
def data(p): return json.loads(read('data/'+p+'.json'))
def b64(p): return base64.b64encode(Path("assets/"+p).read_bytes()).decode()
players=data('players')
if Path('data/countries.json').exists():
    extra=data('countries')
    for p in players:
        if not p[4]: p[4]=extra.get(p[0],'')
fed=data('federal') if Path('data/federal.json').exists() else {}
body=data('gabarits') if Path('data/gabarits.json').exists() else {}
jiff=data('jiff') if Path('data/jiff.json').exists() else {}
payload=json.dumps(dict(body=body,jiff=jiff,players=players,clubs=data('clubs'),federal=fed),separators=(',',':'),ensure_ascii=False).replace('</','<\\/')
fonts=''
for family,file,weight,style in [('Inter','Inter','100 900','normal'),('Barlow','barlowcondensed-BarlowCondensed-Bold','700','normal'),('Barlow','barlowcondensed-BarlowCondensed-SemiBoldItalic','600','italic')]:
    fonts+=f'@font-face{{font-family:{family};src:url(data:font/ttf;base64,{b64(file+".ttf")});font-weight:{weight};font-style:{style};font-display:swap}}'
css=fonts
css+='\n'.join(read('src/'+f+'.css') for f in ('style','lineup','live','cups','sport','finance','v2','career','rival','coaching','mercato','agenda','matchplan','training','rotations','vestiaire','development','direct','releve','renforts','briefing','welcome','effectif') if Path('src/'+f+'.css').exists())
css+='\n.hero,.lv-root .lv-hero,.vm .sky,.wc-stadium{isolation:isolate;background-image:var(--stadium)}.hero::before,.lv-root .lv-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--tint);pointer-events:none}'
css=css.replace('var(--stadium)','url(data:image/png;base64,'+b64('stadium.png')+')')
js='const DATA='+payload+';\nconst ICONS='+read('assets/icons.json')+';\n'
js+='\n'.join(read('src/'+f+'.js') for f in ('calendar','match','names','badges','engine','sport','positions','development','cups','rules','youth','office','business','finance','economy','relations','coaching','rival','mercato','vault','lineup','live','desk','agenda','pricing','generations','matchplan','rotations','training','vestiaire','positions-panel','direct','releve','renforts','heritage','briefing','duo','welcome','effectif','app') if Path('src/'+f+'.js').exists())
credits='\n'.join(read('assets/'+name) for name in ('inter-OFL.txt','barlowcondensed-OFL.txt','lucide-LICENSE.txt'))
page='''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#11111e"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">
<title>Rugby Manager 3.3 · Carrière</title><style>'''+css+'''</style></head>
<body><div id="app"></div><div id="overlay"></div><div id="toast" role="status"></div>
<input type="file" id="import" accept=".json,application/json" hidden>
<script type="text/plain" id="licenses">'''+credits+'''</script>
<script>'''+js+'''</script></body></html>'''
Path('RugbyManager.html').write_text(page,encoding='utf-8')
print("RugbyManager.html",len(page),"caractères")
