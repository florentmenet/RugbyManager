const fs=require('fs'),vm=require('vm');
const json=name=> JSON.parse(fs.readFileSync('data/'+name+'.json'));
global.DATA={players:json('players'),clubs:json('clubs')};
if(fs.existsSync('data/countries.json')){
 const extra=json('countries');
 for(const p of DATA.players)if(!p[4])p[4]=extra[p[0]]||'';
}
if(fs.existsSync('data/federal.json'))DATA.federal=json('federal')
for(const [k,f] of [['body','gabarits'],['jiff','jiff']])DATA[k]=fs.existsSync('data/'+f+'.json')?json(f):{};
for(const f of ['calendar','match','names','engine','badges','sport','positions','development','cups','rules','youth','office','business','finance','economy','relations','coaching','rival','agenda','pricing','generations','matchplan','rotations','training','direct','releve','renforts','heritage','briefing','duo','effectif'])if(fs.existsSync('src/'+f+'.js'))vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'));
