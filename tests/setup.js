const fs=require('fs'),vm=require('vm');
const json=name=> JSON.parse(fs.readFileSync('data/'+name+'.json'));
global.DATA={players:json('players'),clubs:json('clubs')};
if(fs.existsSync('data/countries.json')){
 const extra=json('countries');
 for(const p of DATA.players)if(!p[4])p[4]=extra[p[0]]||'';
}
for(const f of ['calendar','match','names','engine','badges'])vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'));
