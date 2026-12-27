/* Cinq sauvegardes locales indépendantes du dernier état conservé par l'app.
   Les métadonnées et le JSON sont enregistrés dans la même transaction.
   Une révision identifie l'emplacement pour éviter un écrasement entre deux onglets. */
const Vault=(()=>{
  'use strict';
  const binding='rm-vault-binding-1';
  const warning='Emplacements indisponibles. Exportez votre carrière en fichier JSON.';
  let connection,active=null,metadata=[],queue=Promise.resolve(),pendingAction=null;
  try{
    const a=JSON.parse(sessionStorage.getItem(binding));
    if(a?.id>=1&&a.id<=5&&a.token)active=a;
  }catch{}
  function bind(value){
    active=value;
    try{if(value)sessionStorage.setItem(binding,JSON.stringify(value));else sessionStorage.removeItem(binding)}catch{}
  }
  function reset(){bind(null);pendingAction=null}
  window.addEventListener('storage',e=>{if(!e.key||e.key===KEY)reset()});
  function database(){
    if(!connection)connection=new Promise((resolve,reject)=>{
      const req=indexedDB.open('RugbyManager-vault',1);
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('cards',{keyPath:'id'});
        req.result.createObjectStore('files');
      };
      req.onsuccess=()=>resolve(req.result);
      req.onblocked=req.onerror=()=>reject(Error(warning));
    });
    return connection;
  }
  async function access(id,expected,write){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['cards','files'],write?'readwrite':'readonly');
      const cards=tx.objectStore('cards'),files=tx.objectStore('files');
      let result,reason=warning;
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(Error(reason));
      if(!id){
        const req=cards.getAll();
        req.onsuccess=()=>{result=req.result};
        return;
      }
      const req=cards.get(id);
      req.onsuccess=()=>{
        if(req.result?.token!==expected){
          reason='Cet emplacement a changé. Rouvrez les sauvegardes pour vérifier son contenu.';
          tx.abort();return;
        }
        if(write){cards.put(write.card);files.put(write.raw,id);result=write.card}
        else {
          const file=files.get(id);
          file.onsuccess=()=>{result=file.result};
        }
      };
    });
  }
  function packet(world,raw,id,token,frozen){
    const {manager,year,week}=world;
    return {raw,card:{id,token,frozen,manager,year,week,club:world.teams[world.id].short,time:Date.now()}};
  }
  function backup(world,raw){
    if(!active)return;
    const {id,token}=active;
    const entry=packet(world,raw||JSON.stringify(world),id,token,false);
    queue=queue.then(()=>access(id,token,entry)).catch(err=>{
      if(active?.token===token){reset();toast(err.message||warning)}
    });
  }
  function view(){
    return `<details open class="vault"><summary>Sauvegardes · 5 emplacements</summary>
      <p>« Épingler » conserve un instantané fixe. « Synchroniser » suit votre progression dans cet onglet, même après actualisation. Un seul emplacement peut être synchronisé à la fois.</p>
      <div id="vaultList" aria-live="polite"><small>Ouverture des sauvegardes…</small></div></details>`;
  }
  function description(row){
    return `<b>${esc(row.club)} · ${season(row.year)}</b><small>${esc(row.manager)} · ${row.week===53?'Fin de saison':'Semaine '+row.week} · ${new Date(row.time).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</small>`;
  }
  function slot(id){
    const old=metadata.find(r=>r.id===id),live=old&&active?.token===old.token;
    return `<div class="block" style="padding-top:12px;margin-top:12px">
        <div class="row"><span class="avatar">${id}</span>
          <div class="stretch">${old?description(old):'Emplacement libre'}</div>
          ${live?tag('Synchronisé','mint'):old&&old.frozen?tag('Épinglé'):''}
        </div><div class="row wrap" style="margin-top:8px;gap:6px">
        ${old?btn('vault-load','Reprendre','folder-open','',id):''}
        ${btn('vault-pin','Épingler','bookmark','',id)}
        ${live?btn('vault-off','Détacher','x','',id):btn('vault-sync','Synchroniser','refresh-cw','',id)}
      </div></div>`;
  }
  async function refresh(){
    const area=document.getElementById('vaultList');
    if(!area)return;
    try{
      await queue;
      metadata=await access();
      if(active&&!metadata.some(row=>row.token===active.token))reset();
      area.innerHTML=[1,2,3,4,5].map(slot).join('');
    }catch{area.textContent=warning}
  }
  function opened(){void refresh()}
  function ask(mode,id){
    const old=metadata.find(r=>r.id===id);
    const load=mode==='load';
    if(load&&!old)return;
    const target=load?'Reprendre':mode==='pin'?'Épingler':'Synchroniser';
    const prompt=load?'Cette sauvegarde remplacera la partie en cours. Exportez votre partie actuelle ou épinglez-la avant de charger si vous souhaitez la conserver.':
      (old?'Le contenu précédent de cet emplacement sera remplacé. ':'')+
      (mode==='pin'?'La partie sera conservée telle quelle.':'Cet emplacement suivra votre partie à chaque sauvegarde. Toute autre synchronisation sera détachée.');
    pendingAction={mode,id,old};
    openModal(target+' · Emplacement '+id,`${old?description(old):''}<p>${prompt}</p>
      <div class="modalfoot row wrap">${btn('settings','Retour') + (load?btn('export','Exporter','download'):'') +btn('vault-confirm',target,'check','primary')}</div>`);
  }
  async function commit(task){
    const {mode,id,old}=task;
    const world=s;
    try{
      await queue;
      if(mode==='load'){
        const raw=await access(id,old.token);
        if(task!==pendingAction||s!==world||!document.querySelector('[data-act="vault-confirm"]'))return;
        const next=restore(raw);
        bind(old.frozen?null:{id,token:old.token});
        s=next;save();go('home');toast('Carrière chargée depuis l’emplacement '+id+'.');
      }else{
        const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
        const entry=packet(world,JSON.stringify(world),id,token,mode==='pin');
        await access(id,old?.token,entry);
        if(task!==pendingAction||s!==world)return;
        if(mode==='sync')bind({id,token});
        else if(id===active?.id)reset();
        if(document.querySelector('[data-act="vault-confirm"]'))settings();
        toast('Emplacement '+id+' enregistré.');
      }
    }catch(err){
      toast(err.message||'Cette sauvegarde ne peut pas être chargée.');
      if(document.querySelector('[data-act="vault-confirm"]'))settings();
    }finally{if(pendingAction===task)pendingAction=null}
  }
  function action(act,d){
    if(!act.startsWith('vault-'))return false;
    const mode=act.slice(6);
    if(mode==='off'){reset();opened();toast('Synchronisation arrêtée. Votre sauvegarde est conservée.')}
    else if(mode==='confirm'){
      if(pendingAction&&!pendingAction.busy){
        pendingAction.busy=true;
        void commit(pendingAction);
      }
    }else if(['load','pin','sync'].includes(mode))ask(mode,+d.id);
    return true;
  }
  return {view,opened,action,reset,backup};
})();
