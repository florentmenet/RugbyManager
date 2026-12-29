/* L'accueil fonctionne sans monde simulé. La partie en cours reste intacte
   jusqu'à la confirmation de la nouvelle carrière ou d'un import. */
const Welcome=(()=>{
 const active=()=>!!$('#welcome');
 const sides=[...DATA.clubs,...NATIONAL];
 const divisions=list=>Object.fromEntries([...new Set(list.map(t=>t.league))].map(k=>[k,LEAGUES[k]]));
 const byId=id=>sides.find(t=>t.id===id);
 let previousFocus;
 function lock(){
   previousFocus=document.activeElement;
   $('#app').inert=true;
   const focusName=$('#manager')&&matchMedia('(pointer:fine)').matches;
   (focusName?$('#manager'):$('#overlay button')).focus({preventScroll:true});
   if(focusName)$('#manager').select();
 }
 function unlock(){
   $('#app').inert=false;
   previousFocus?.focus({preventScroll:true});
   previousFocus=null;
 }
 function screen(title,content,mode='menu'){
   closeModal();
   menu=false;
   document.title=title+' · Rugby Manager 3.2';
   const nav=mode==='menu'?(s?btn('wc-resume','Retour à ma carrière','arrow-left'):btn('import','Importer une carrière','upload')):btn('wc-back','Retour','arrow-left');
   $('#app').innerHTML=`<main id="welcome" class="wc-${mode}">
     <div class="wc-top row between">
       <div class="row vm-logo">${Vestiaire.mark}<span>RUGBY <b>MANAGER</b></span></div>
       ${nav}
     </div>
     <div class="wc-body">
       <div class="wc-heading row between"><h1 tabindex="-1">${title}</h1>
         <span class="row">${icon('calendar-days',17)} Saison 2026/27</span>
       </div>
       ${content}
     </div>
   </main>`;
   window.scrollTo(0,0);
   $('#welcome h1').focus({preventScroll:true});
 }
 function open(){
   const badges=['clermont','stade-toulousain','pau'].map(id=>badge(byId(id),152)).join('');
   const kit=Vestiaire.shirt({short:'XV',abbr:'XV',crest:'4m3',custom:true,color:'#aa78ff',second:'#ffe498'});
   screen('Nouvelle carrière',`<div class="wc-choices">
     <button class="wc-card wc-existing" data-act="wc-existing">
       <span class="wc-stadium" aria-hidden="true"></span>
       <span class="wc-illustration" aria-hidden="true">${badges}</span>
       <span class="wc-label">Prendre une équipe <strong>déjà existante</strong></span>
       <span class="wc-end row between">${DATA.clubs.length} clubs et ${NATIONAL.length} sélections ${icon('arrow-right',24)}</span>
     </button>
     <button class="wc-card wc-custom" data-act="wc-custom">
       <span class="wc-illustration" aria-hidden="true">
         ${kit}<span class="wc-tools">${icon('pen-line',26)}<i></i><i></i><i></i></span>
       </span>
       <span class="wc-label">Créer sa <strong>propre équipe</strong></span>
       <span class="wc-end row between">Nom, couleurs, écusson et stade ${icon('arrow-right',24)}</span>
     </button>
   </div>
   <div class="wc-hints row" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> Choisir <kbd>Entrée</kbd> Ouvrir</div>`);
 }
 function existing(){
   screen('Choisir son équipe',`<div class="wc-search row">
     <label>${icon('search',19)}<input id="wc-query" type="search" aria-label="Rechercher une équipe" placeholder="Rechercher un club, une ville, un pays…"></label>
     ${sel('pickleague',{'':'Tous les championnats',clubs:'Tous les clubs',nations:'Toutes les sélections',...divisions(sides)},'','Filtrer par compétition')}
   </div>
   <div id="clubgrid"></div>`,'picker');
   filterClubs();
 }
 function filterClubs(){
   if($('.wc-search').getBoundingClientRect().top<=0)window.scrollTo(0,0);
   const q=norm($('#wc-query').value).trim().split(/[\s-]+/),key=$('#pickleague').value;
   const list=sides.filter(t=>{
     if(key==='clubs'&&t.national||key==='nations'&&!t.national)return false;
     if(key&&!['clubs','nations'].includes(key)&&t.league!==key)return false;
     const terms=norm([t.name,t.short,t.abbr,t.stadium,COUNTRY[t.nat],LEAGUES[t.league]].join(' '));
     return q.every(w=>terms.includes(w));
   });
   $('#clubgrid').innerHTML=Object.entries(divisions(list)).map(([k,label])=>`<section>
     <h2>${esc(label)}</h2><div class="wc-teams">
     ${list.filter(t=>t.league===k).map(t=>`<button class="row" data-act="choose" data-id="${esc(t.id)}">
       ${badge(t,48)}<span class="stretch"><b>${esc(t.name)}</b><small>${esc(t.stadium)}</small></span>${icon('chevron-right',18)}
     </button>`).join('')}</div>
   </section>`).join('')||`<div class="wc-empty"><p>Aucune équipe ne correspond à cette recherche.</p>${btn('wc-reset','Effacer les filtres','rotate-ccw')}</div>`;
 }
 function create(){
   screen('Créer son équipe',`<div class="wc-designer">
     <div id="preview"></div>
     <div class="wc-fields">
       ${Desk.custom()}
       <div class="gridtwo wc-replace">
         ${field('Championnat',sel('pickleague',divisions(DATA.clubs),'TOP14'))}
         ${field('Club à remplacer','<select id="wc-replace"></select>')}
       </div>
       <p>Votre club reprend l’effectif et le calendrier de l’équipe remplacée.</p>
       ${btn('wc-ready','Continuer','arrow-right','primary')}
     </div>
   </div>`,'editor');
   replacements();
   preview();
 }
 function replacements(){
   const list=DATA.clubs.filter(t=>t.league===$('#pickleague').value);
   $('#wc-replace').innerHTML=opt({'':'Choisir un club',...Object.fromEntries(list.map(t=>[t.id,t.name]))},'');
 }
 function preview(){
   const t=Desk.customTeam();
   const display={...t,short:t.short||t.abbr};
   $('#preview').innerHTML=`${Vestiaire.shirt(display)}<div class="row">${badge(t,56)}<div>
     <h2>${esc(t.name||'Votre club')}</h2><small>${esc(t.short||'Votre ville')}</small></div></div>`;
 }
 function ready(){
   const name=$('#customName'),replacement=$('#wc-replace');
   if(!Desk.customTeam().name){name.focus();return toast('Donnez un nom à votre club.')}
   if(!$('#customBudget').reportValidity())return;
   if(!replacement.value){replacement.focus();return toast('Choisissez le club à remplacer.')}
   manager(byId(replacement.value),Desk.customTeam());
 }
 function manager(t,custom=null){
   openModal('Début de carrière',`<div class="wc-manager">
     <div class="row wc-chosen">${badge(custom||t,60)}<div>
       <h2>${esc((custom||t).name)}</h2>
       <small>${t.national?'Sélectionneur':'Entraîneur'} · ${esc(LEAGUES[t.league])} · Juillet 2026</small>
       ${custom?`<small>Remplace ${esc(t.name)} · ${cash($('#customBudget').valueAsNumber)}</small>`:''}
     </div></div>
     ${field('Nom du manager',`<input id="manager" maxlength="28" value="${esc(s?.manager||'Alex Martin')}">`)}
     <div class="gridtwo">${field('Âge',moneyInput('managerAge',36,18))}${field('Nationalité',sel('managerNat',COUNTRY,'FRA'))}</div>
     <label class="row" ${t.national?'hidden':''}><input type="checkbox" class="renew" id="strict">Règles JIFF et plafond salarial renforcé</label>
     <label class="row"><input type="checkbox" class="renew" id="dismiss">Licenciement possible</label>
     ${t.national?'':Duo.settings()}
     ${s?`<div class="wc-warning">Commencer remplacera la sauvegarde automatique de ${esc(team().name)}.
       ${btn('export','Exporter la partie actuelle','download')}</div>`:''}
   </div>
   <div class="modalfoot row wrap">${btn('close','Retour')}${btn('startnew','Commencer','play','primary',t.id)}</div>`);
 }
 function start(id){
   const t=byId(id),partner=t.national?null:Duo.options(t);
   if(partner===false){
     $('.duo-config').open=true;$('#duo-club').focus();
     return toast('Choisissez deux clubs différents pour jouer à deux.');
   }
   const next=Desk.start({id,partner,...Desk.options()});
   Vault.reset();s=next;save();go('home');
 }
 function input(el){
   if(el.id==='wc-query')filterClubs();
   if(el.id.startsWith('custom')&&el.id!=='customBudget')preview();
 }
 function change(el){
   if(el.id==='pickleague')return $('#clubgrid')?filterClubs():replacements();
   if(el.id==='duo-enable'){
     $('#dismiss').disabled=el.checked;
     if(el.checked)$('#dismiss').checked=false;
   }
 }
 function action(act,d){
   switch(act){
     case 'wc-resume':return go(page);
     case 'wc-back':return open();
     case 'wc-existing':return existing();
     case 'wc-custom':return create();
     case 'wc-ready':return ready();
     case 'wc-reset':$('#pickleague').value='';$('#wc-query').value='';return filterClubs();
     case 'choose':return manager(byId(d.id));
     case 'startnew':return start(d.id);
   }
 }
 function key(e){
   if(busy||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
   if($('#overlay').firstChild){if(e.key==='Escape')closeModal();return}
   if(e.key==='Escape'){
     if($('#wc-query')?.value&&e.target.id==='wc-query')return;
     if($('.wc-menu')){if(s)go(page)}
     else open();
     return;
   }
   if(e.target.id==='wc-query'&&e.key==='Enter'){
     const results=document.querySelectorAll('#clubgrid [data-act="choose"]');
     if(results.length===1)results[0].click();
     return;
   }
   if(!$('.wc-menu'))return;
   if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();
     const cards=[...document.querySelectorAll('.wc-card')],i=cards.indexOf(document.activeElement);
     cards[i<0?Number(['ArrowRight','ArrowDown'].includes(e.key)):1-i].focus();
   }else if(e.key==='Enter'&&!e.target.closest('button')){
     e.preventDefault();existing();
   }
 }
 return {open,active,action,input,change,key,lock,unlock};
})();
