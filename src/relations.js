/* Direction et vestiaire. Les engagements sont comptés en rencontres du club,
   indépendamment du calendrier international ou de la vitesse de simulation. */
const Relations=(()=>{
  const projects={
    result:{name:'Ambition sportive',target:3,unit:'victoires',bonus:.042,desc:'Gagner trois des quatre prochains matchs.'},
    youth:{name:'Faire jouer la relève',target:320,unit:'min U23',bonus:.026,desc:'Donner 320 minutes cumulées aux joueurs de 23 ans ou moins en quatre matchs.'},
    defense:{name:'Resserrer la défense',target:2,unit:'matchs à 20 pts ou moins',bonus:.03,desc:'Encaisser au plus 20 points dans deux des quatre matchs.'}
  };
  const goals={start:'Deux titularisations',rest:'Un match de repos',bench:'Une apparition',captain:'Le brassard au prochain match'};
  const now=s=>Business.day(s);
  function board(s){
    const t=s.teams[Office.host(s)];
    return t.council??={faith:60,record:[],date:0,met:0};
  }
  function journal(s,heading,line,person=''){
    const b=board(s);
    b.record.unshift({heading,line,person,week:Math.min(52,s.week),year:s.year});
    b.record.length=Math.min(40,b.record.length);
  }
  function mood(p,d){
    p.morale=clamp((p.morale??70)+d,10,100);
  }
  function trust(s,n){
    const b=board(s);
    b.faith=clamp(b.faith+n,5,100);
  }
  function project(s,type){
    const b=board(s),spec=projects[type];
    if(!spec||b.active||b.date>now(s)||Sim.team(s).national||s.coach.fired)return 'La direction attend le bilan précédent.';
    b.active={type,played:0,total:0,reward:Math.round(Finance.reference(s,Sim.team(s))*spec.bonus)};
    b.date=now(s)+24;
    journal(s,spec.name,'Accord signé. '+spec.desc);
    return '';
  }
  function progress(d){
    if(d.type==='rest')return 'Prochaine rencontre disponible';
    if(d.type==='captain')return 'Prochaine rencontre disponible';
    return d.done+' / '+d.need+' · encore '+(d.limit-d.played)+' match(s)';
  }
  function assess(s,p,d,ok){
    const msg=ok?'Vous avez tenu parole. Je sais à quoi m’en tenir.':'On avait un accord. Je ne peux plus me contenter de promesses.';
    mood(p,ok?10:-21);trust(s,ok?1:-3);
    p.worry=!ok;p.exit=!ok&&(p.morale<38||p.exit);
    p.discussion={by:Office.host(s),text:msg,until:now(s)+(ok?4:2)};
    journal(s,p.name,(ok?'Engagement tenu · ':'Engagement manqué · ')+goals[d.type],p.id);
    if(!ok)Sim.notify(s,'Vestiaire',p.name+' veut des explications',msg,'deals');
  }
  function playerGame(s,p,a,captain){
    const started=!!a&&a.minutes>0&&!a.cameOn,minutes=a?.minutes||0;
    const c=p.promise??={role:'rotation',start:now(s),games:0};
    c.matches=(c.matches||0)+1;c.starts=(c.starts||0)+Number(started);
    c.worn=(c.worn||0)+Number(captain===p.id);c.minutes=(c.minutes||0)+minutes;
    const d=p.discussion?.by===Office.host(s)&&p.discussion.goal;
    if(d){
      d.played++;
      d.done+=Number(d.type==='rest'?!minutes:d.type==='captain'?started&&p.id===captain:d.type==='start'?started:minutes>0);
      if(d.done>=d.need||d.played===d.limit)assess(s,p,d,d.done>=d.need);
    }
    if(c.matches>=4){
      const under=c.role==='captain'?c.worn<2:c.role==='starter'?c.starts<2:
        c.minutes<30&&p.rating>=s.teams[Office.host(s)].power-2;
      if(!d){
        mood(p,under?-12:c.minutes>=60?4:0);
        if(!under&&p.worry&&!p.exit&&p.morale>=55&&c.minutes>=60)p.worry=false;
        if(under&&p.morale<=48&&!p.worry&&!p.exit){
          p.worry=true;
          Sim.notify(s,'Vestiaire',p.name+' demande un entretien','Sur ses quatre dernières rencontres disponibles, '+p.name+' compte '+c.starts+' titularisation(s) et '+c.minutes+' minutes.','deals');
        }
        if(p.morale<27&&!p.exit){
          p.exit=true;Sim.notify(s,'Vestiaire',p.name+' demande à partir','Recherchez une solution dans le vestiaire.','deals');
        }
      }
      c.matches=c.worn=c.starts=c.minutes=0;
    }
  }
  function match(s,f,m,used){
    const id=Office.host(s);
    if(s.teams[id].national||![f.home,f.away].includes(id))return;
    const b=board(s),side=f.home===id?m.home:m.away,against=f.home===id?f.score[1]:f.score[0];
    const won=f.winner===id,min=new Map(side.lineup.map(a=>[a.id,a]));
    const skipper=side.openingCaptain||side.captain;
    let u23=0;
    for(const p of Sim.pool(s,s.teams[id])){
      if(p.injury||used.has(p.id))continue;
      const a=min.get(p.id);
      if(p.age<=23)u23+=a?.minutes||0;
      playerGame(s,p,a,skipper);
    }
    const q=b.active;
    if(q){
      q.played++;
      q.total+=q.type==='result'?Number(won):q.type==='youth'?u23:Number(against<=20);
      if(q.played===4){
        const spec=projects[q.type],ok=q.total>=spec.target;
        b.pending={ok,bonus:ok?q.reward:0,name:spec.name,summary:q.total+' / '+spec.target+' '+spec.unit};
        delete b.active;
      }
    }
  }
  function week(s){
    const b=board(s);
    if(b.pending){
      const r=b.pending;delete b.pending;
      trust(s,r.ok?8:-6);
      if(r.ok)Sim.cash(s,r.bonus,'Prime de projet · '+r.name);
      const message=r.summary+'. '+(r.ok?'Prime versée de '+r.bonus+' k€. Confiance +8.':'Objectif manqué. Confiance −6.');
      journal(s,r.name,message);
      Sim.notify(s,'Direction',r.name+' · bilan',message,'board');
    }
    if([13,26,39,52].includes(s.week)){
      const r=Sim.recap(s),gap=s.coach.target-r.rank;
      const delta=(r.played>=3?clamp(gap+2,-6,5):0)+(s.budget<0?-5:1);
      const group=Sim.squad(s).filter(p=>p.worry||p.exit).length;
      trust(s,delta-Math.min(4,group));
      const message='Classement '+r.rank+' sur '+Sim.league(s).teams.length+' · '+group+' joueur(s) mécontent(s) · confiance '+b.faith+' %.';
      journal(s,'Bilan du trimestre',message);
      if(b.faith<40||s.week===26)Sim.notify(s,'Direction',b.faith<40?'Le conseil s’inquiète':'Point de mi-saison',message+' Venez discuter de vos priorités.','board');
    }
  }
  function close(s,h){
    if(Sim.team(s).national)return;
    const b=board(s),c=s.coach;
    h.trust=b.faith;
    if(b.faith>=78)c.rep=clamp(c.rep+.12,1,5);
    if(b.faith<35)c.rep=clamp(c.rep-.12,1,5);
    if(s.dismiss&&h.champion!==s.id){
      if(b.faith>=78&&c.fired){c.fired=false;journal(s,'Mandat maintenu','Le conseil vous accorde une saison supplémentaire grâce à sa confiance.')}
      if(b.faith<24&&h.rank>c.target)c.fired=true;
    }
  }
  function discuss(s,p,type){
    if(!p||p.club!==s.id||Sim.team(s).national)return 'Ce joueur ne fait plus partie de votre groupe.';
    let text='',gain=0,goal=null;
    const current=p.discussion?.by===s.id?p.discussion:null;
    if(current?.goal||current?.until>now(s))return 'Laissez du temps au joueur avant de le revoir.';
    const unhappy=p.worry||p.exit;
    if(type==='support'){
      if(p.injury){text='Merci. Ça aide de savoir que le club ne me presse pas de revenir.';gain=5}
      else if(unhappy){text='Je préférerais une réponse claire sur mon rôle.';gain=-3}
      else if(p.form>=7.1&&p.season.games){text='Merci pour la confiance. J’ai envie de continuer sur cette lancée.';gain=5}
      else if(p.form<6.2||p.fitness<75){text='Ces dernières semaines ont été difficiles. Merci de croire encore en moi.';gain=4}
      else {text='Merci coach. Je me sens bien dans le groupe.';gain=1}
    }else if(type==='challenge'){
      const ready=!p.injury&&p.fitness>=75&&p.season.games>=2&&p.form<6.9&&!unhappy;
      text=ready?'Message reçu. Je sais que je dois être plus régulier.':'Je trouve le reproche injuste. J’aurais aimé un peu de recul.';
      gain=ready?4:-6;
    }else if(Object.hasOwn(goals,type)){
      if(Sim.squad(s).filter(v=>v.discussion?.by===s.id&&v.discussion.goal).length>=3)return 'Trois engagements sont déjà en cours. Tenez vos promesses avant d’en faire une autre.';
      if(type==='captain'&&p.promise?.role!=='captain')return 'Le brassard ne fait pas partie de son contrat.';
      const limit=type==='start'?3:type==='bench'?2:1,need=type==='start'?2:1;
      goal={type,limit,need,played:0,done:0};
      text=type==='rest'?'D’accord. Je laisse ma place au prochain match.':'C’est entendu. Je compte sur vous pour tenir cet engagement.';
      gain=3;p.worry=false;
    }else if(type==='rotation'){
      const refuses=p.promise?.role==='captain'||(p.rating>=Sim.team(s).power+2&&p.age<33)||p.exit;
      if(refuses){text='Ce statut ne me convient pas. Mon contrat reste inchangé.';gain=-5;p.worry=true}
      else{
        text='J’accepte de tourner. Je veux quand même avoir ma chance.';gain=3;
        p.promise={...p.promise,role:'rotation',matches:0,starts:0,minutes:0,worn:0,start:now(s),games:p.season.minutes};
        p.worry=false;
      }
    }else if(type==='leave'&&!p.loan&&!p.exit){
      p.worry=false;p.exit=true;gain=2;text='J’étudierai les offres. Merci d’avoir été clair sur mon avenir.';
    }else return 'Cette proposition n’est plus disponible.';
    mood(p,gain);
    p.discussion={by:s.id,text,until:now(s)+6,goal};
    journal(s,p.name,goal?goals[type]+' · '+text:text,p.id);
    return '';
  }
  function button(p){
    const d=p.discussion?.by===s.id&&p.discussion.goal;
    return btn('rel-talk',d?'Engagement':p.worry||p.exit?'Répondre':'Entretien','message-square-text',p.worry?'primary':'',p.id);
  }
  function meeting(p){
    const c=p.discussion?.by===s.id?p.discussion:null;
    const locked=c?.goal||c?.until>now(s);
    const role=p.promise?.role||'rotation';
    const wish=p.exit?'Je souhaite partir. Que proposez-vous ?':p.worry?'Mon rôle dans ce groupe ne me convient plus. Où en suis-je ?':p.injury?'Je travaille pour revenir, mais je ne veux pas brûler les étapes.':p.fitness<75?'Je commence à sentir le poids des matchs.':p.form>=7.1?'Je me sens en forme. Comment voyez-vous la suite ?':'On peut faire le point sur ma place dans le groupe ?';
    const choice=(k,title,info)=>`<button class="rl-choice" data-act="rel-${k}" data-id="${p.id}"><span><b>${title}</b><small>${info}</small></span>${icon('chevron-right',16)}</button>`;
    openModal('Entretien individuel',identity(p)+`<div class="cells">${cell('Moral',(p.morale??70)+'/100')}${cell('Forme',p.form.toFixed(1))}${cell('Minutes',p.season.minutes)}${cell('Rôle',Business.roles[role])}</div>
    <p class="rl-quote">« ${esc(locked?c.text:wish)} »</p>
    ${c?.goal?`<h2>${goals[c.goal.type]}</h2><p>${progress(c.goal)}. Seuls les matchs de club où le joueur est disponible comptent. La composition reste sous votre contrôle.</p>${navBtn('lineup','Préparer le XV','shirt','primary')}`:
      locked?`<p>Prochain entretien possible dans ${c.until-now(s)} semaine(s).</p>`:
      `<div class="rl-options">${choice('start','Promettre deux titularisations','Sur les trois prochains matchs disponibles')}
      ${choice('bench','Garantir du temps de jeu','Une apparition sur les deux prochains matchs disponibles')}
      ${role==='captain'?choice('captain','Confier le brassard','Dès le prochain match disponible'):''}
      ${p.fitness<85||p.injury?choice('rest','Accorder du repos','Aucune minute au prochain match disponible'):''}
      ${choice('support',p.injury||p.form<6.5?'Apporter votre soutien':'Féliciter le joueur','Sa réaction dépend de sa situation')}
      ${choice('challenge','Exiger davantage','Demander plus de régularité peut le braquer')}
      ${role!=='rotation'||p.worry?choice('rotation','Négocier un rôle de rotation','Le joueur peut refuser le changement de statut'):''}
      ${p.loan||p.exit?'':choice('leave','Proposer un départ','Placer le joueur sur la liste des transferts')}</div>`}
    <div class="modalfoot">${btn('close','Terminer l’entretien')}</div>`);
  }

  function proposal(s,kind){
    const t=Sim.team(s),b=board(s),f=s.finance,ref=Finance.reference(s,t);
    const inCash=Math.min(f.reserve||0,Math.round(ref*.18));
    const advance=Math.round(ref*.055),payback=Math.round(advance*1.04);
    const late=s.week>43,used=b.met===s.year*2+Number(s.week>26);
    const options={
      reserve:{title:'Mobiliser la réserve',desc:inCash?'Verser '+number(inCash)+' dans votre budget. La direction demande 50 % de confiance.':'Le club n’a pas encore de réserve. Un bénéfice en juin peut en constituer une.',ok:inCash>0&&b.faith>=50,
        apply(){f.reserve-=inCash;Sim.cash(s,inCash,'Prélèvement sur la réserve');return 'Nous débloquons '+number(inCash)+' sur la réserve du club.'}},
      advance:{title:'Avancer les droits TV',desc:'Obtenir '+number(advance)+' maintenant. Le club retiendra '+number(payback)+' sur la prochaine dotation de juillet.',ok:!f.advance,
        apply(){f.advance=payback;Sim.cash(s,advance,'Avance sur droits TV');return 'Accord pour une avance de '+number(advance)+'. Vous retrouverez la retenue dans vos prévisions.'}},
      ambition:{title:'Relever l’objectif sportif',desc:'Viser le top '+Math.max(1,s.coach.target-2)+' en échange de '+number(Math.round(ref*.025))+' du sponsor. Confiance requise de 55 %.',ok:b.faith>=55&&s.coach.target>1&&!late,
        apply(){s.coach.target=Math.max(1,s.coach.target-2);Sim.cash(s,Math.round(ref*.025),'Partenaire · ambition sportive');return 'Le sponsor croit au projet. Nous comptons sur vous pour finir dans le top '+s.coach.target+'.'}},
      patience:{title:'Demander du temps',desc:'Assouplir l’objectif de deux places. Coût de 8 points de confiance. Réservé aux équipes derrière leur objectif, avant la semaine 44.',ok:!late&&Sim.recap(s).rank>s.coach.target&&b.faith>=40&&s.coach.target<Sim.league(s).teams.length-1,
        apply(){s.coach.target=Math.min(Sim.league(s).teams.length-1,s.coach.target+2);trust(s,-8);return 'Nous ramenons notre objectif au top '+s.coach.target+'. Nous attendons une réaction.'}}
    };
    return kind?{...options[kind],used}:options;
  }
  function number(n){return Math.round(n).toLocaleString('fr-FR')+' k€'}
  function request(s,kind){
    const b=board(s),opt=proposal(s,kind);
    if(!opt.ok||opt.used||s.coach.fired||Sim.team(s).national)return 'Demande indisponible.';
    b.met=s.year*2+Number(s.week>26);
    const line=opt.apply();
    journal(s,opt.title,line);
    Sim.notify(s,'Présidence',opt.title,line,'board');
    return '';
  }
  function view(){
    const b=board(s),r=Sim.recap(s),t=Sim.team(s),q=b.active;
    const people=Sim.squad(s).filter(p=>p.discussion?.by===s.id&&p.discussion.goal||p.worry||p.exit);
    const used=b.met===s.year*2+Number(s.week>26);
    const estimate=b.faith>=78?'La direction soutient votre projet.':b.faith<40?'La direction demande des résultats rapides.':'Le conseil suit vos résultats et la santé du vestiaire.';
    return `<div class="stack">
      <section class="panel pad rl-head"><div class="row wrap between"><div class="row">${badge(t,48)}<div><small>Conseil d’administration</small><h2>${esc(t.name)}</h2></div></div>${tag(s.dismiss?'Licenciement possible':'Poste protégé')}</div>
      <div class="cells">${cell('Confiance',b.faith+' %')}${cell('Objectif','Top '+s.coach.target)}${cell('Classement',r.played?place(r.rank):'—')}${cell('Sujets du vestiaire',people.length)}</div>
      ${bar(b.faith,b.faith<40?'var(--red)':'var(--mint)')}<p>${estimate} Le point trimestriel tient compte de votre classement, du solde disponible et des joueurs insatisfaits.</p></section>
      <div class="gridtwo"><section class="panel pad"><h2>Engagement sportif</h2>
      ${q?`<div class="block">${tag(projects[q.type].name,'mint')}<p>${projects[q.type].desc}</p><div class="row between wrap"><b>${q.total} / ${projects[q.type].target} ${projects[q.type].unit}</b><small>${q.played} / 4 matchs</small></div>${bar(q.total*100/projects[q.type].target)}<p>Prime en jeu · ${cash(q.reward)}. Le suivi se poursuit en juillet si nécessaire.</p></div>`:
      b.date>now(s)?`<p>Prochain projet disponible dans ${b.date-now(s)} semaine(s).</p>`:
      `<p>Choisissez un objectif sur quatre rencontres de club. Une réussite rapporte une prime et 8 points de confiance. Un échec en coûte 6.</p>${Object.entries(projects).map(([k,o])=>`<button class="rl-choice" data-act="rel-plan" data-id="${k}"><span><b>${o.name}</b><small>${o.desc}</small></span>${tag(cash(Math.round(Finance.reference(s,t)*o.bonus)),'mint')}</button>`).join('')}`}
      </section>
      <section class="panel pad"><div class="row between wrap"><h2>Entretien avec le président</h2>${tag(used?'Déjà sollicité':'Disponible',used?'':'mint')}</div>
      <p>Une demande par semestre. Les droits se renouvellent en juillet et en janvier. ${used?'Prochain rendez-vous '+(s.week<=26?'en janvier.':'en juillet.'):'Les conditions sont indiquées avant chaque décision.'}</p>
      ${Object.entries(proposal(s)).map(([key,o])=>`<button class="rl-choice" data-act="rel-ask" data-id="${key}" ${used||!o.ok?'disabled':''}><span><b>${o.title}</b><small>${o.desc}</small></span>${icon('chevron-right',16)}</button>`).join('')}
      </section></div>
      <section class="panel">${headline('Engagements et tensions',more('deals','Tout le vestiaire'))}
      ${people.map(p=>`<div class="row wrap ph border"><div class="stretch"><b>${esc(p.name)}</b><small>${p.discussion?.goal?goals[p.discussion.goal.type]+' · '+progress(p.discussion.goal):p.exit?'Demande de départ':'Entretien demandé'}</small></div>${button(p)}</div>`).join('')||empty('Aucun engagement individuel en cours.')}</section>
      <section class="panel">${headline('Historique des échanges',more('finance','Consulter le budget'))}
      ${b.record.slice(0,12).map(v=>`<div class="ph border"><div class="row between wrap"><b>${esc(v.heading)}</b><small>${when(v.week,'date',v.year)}</small></div><p>${esc(v.line)}</p></div>`).join('')||empty('Les entretiens et les bilans du conseil apparaîtront ici.')}</section>
    </div>`;
  }
  function summary(){
    const b=board(s),q=b.active;
    return `<button class="rl-brief" data-act="go" data-page="board">${icon('building-2',17)}<span class="stretch">Direction · ${b.faith} % de confiance</span><small>${q?projects[q.type].name+' · '+q.played+'/4':'Top '+s.coach.target+' visé'}</small>${icon('chevron-right',14)}</button>`;
  }
  // La causerie est préparée pour une seule affiche. Les effets ne touchent
  // que la copie des aptitudes utilisée pendant cette rencontre.
  const speeches={
    normal:['Rester sobre','Les consignes habituelles. Aucun effet sur le groupe.'],
    free:['« Faites-vous confiance. »','Les jeunes et les joueurs en manque de confiance se libèrent. Les cadres très en forme risquent de se relâcher.'],
    respond:['« Montrez ce que vous valez. »','Une défaite récente peut motiver les cadres. La pression fragilise les joueurs fatigués ou mécontents.'],
    together:['« Jouez les uns pour les autres. »','Les joueurs se serrent les coudes face à un favori ou dans un derby. Moins utile si le vestiaire est divisé.']
  };
  function prepare(s,type){
    const f=Sim.next(s);
    if(!f||!Object.hasOwn(speeches,type)||s.live)return 'Aucun match à préparer.';
    if(s.duo)(f.talks??={})[s.id]={id:s.id,type};
    else f.talk={id:s.id,type};
    return '';
  }
  function brief(){
    const f=Sim.next(s);
    if(!f)return '';
    const talk=f.talks?.[s.id]||f.talk;
    const choice=talk?.id===s.id?talk.type:'normal';
    const list=Sim.squad(s).filter(p=>p.discussion?.by===s.id&&p.discussion.goal);
    return `<section class="panel pad rl-team"><div class="row wrap between">
      <div><small>Vestiaire · ${esc(vs(f).short)} · ${when(f.week)}</small><h2>Causerie d’avant-match</h2></div>
      ${navBtn('tactics','Rapport adverse','clipboard-list')}</div><div class="rl-speech">
      ${Object.entries(speeches).map(([k,[title,body]])=>`<button class="rl-choice" aria-pressed="${k===choice}" data-act="rel-speech" data-id="${k}"><span><b>${title}</b><small>${body}</small></span></button>`).join('')}</div>
      ${list.map(p=>`<button class="rl-choice" data-act="rel-talk" data-id="${p.id}"><span><b>${esc(p.name)} · ${goals[p.discussion.goal.type]}</b><small>${progress(p.discussion.goal)}${p.injury?' · Blessé, engagement suspendu':''}</small></span>${icon('chevron-right')}</button>`).join('')}</section>`;
  }
  function inspire(s,f,m){
    const talk=f.talks?.[s.id]||f.talk;
    const type=talk?.type,id=talk?.id;
    if(!Object.hasOwn(speeches,type)||type==='normal'||![s.id,s.alt?.id].includes(id))return m;
    const i=Number(f.away===id),v=i?m.away:m.home,other=s.teams[i?f.home:f.away];
    const last=Sim.fixtures(s,id).filter(g=>g.score).at(-1);
    const reaction=last?.winner&&last.winner!==id;
    const underdog=Office.derby(s,f)||s.teams[id].power+2<=other.power;
    let good=0,bad=0;
    for(const a of v.lineup){
      const p=s.players[a.id],tense=p.worry||p.exit||(p.morale??70)<50;
      let delta=0;
      if(type==='free')delta=p.age<=23||tense?1:p.form>=7.5?-1:0;
      if(type==='respond')delta=tense||p.fitness<75?-1:reaction&&p.age>=24?1:0;
      if(type==='together')delta=tense?-1:underdog?1:0;
      if(!delta)continue;
      if(delta>0)good++;else bad++;
      a.skills={...a.skills};
      for(const key of ['nerve','discipline',type==='together'?'tackle':type==='respond'?'power':'pass'])
        a.skills[key]=clamp(a.skills[key]+delta*2,10,99);
    }
    const text=speeches[type][0]+' '+good+' joueur(s) galvanisé(s), '+bad+' moins réceptif(s).';
    m.events.push({minute:0,side:i,type:'speech',text,points:0,playerId:null,score:[0,0]});
    return m;
  }

  function action(act,d){
    if(!act.startsWith('rel-'))return false;
    if(act==='rel-speech'){operation(prepare(s,d.id),'Causerie choisie pour le prochain match.');return true}
    if(nat())return true;
    const k=act.slice(4),id=d.id;
    if(k==='plan')confirmBox(projects[id].name,'<p>'+projects[id].desc+' Le contrat débute à la prochaine rencontre. Il faudra attendre 24 semaines avant de présenter un autre projet.</p>','rel-sign',id,'S’engager');
    else if(k==='sign')operation(project(s,id),'Engagement enregistré.');
    else if(k==='ask'){
      const o=proposal(s,id);
      confirmBox(o.title,'<p>'+o.desc+'</p><p>Cette décision mobilise votre demande du semestre.</p>','rel-request',id,'Conclure');
    }else if(k==='request'){
      const err=request(s,id);
      if(err)toast(err);
      else{finish();openModal('Réponse de la présidence','<p class="rl-quote">« '+esc(board(s).record[0].line)+' »</p>'+btn('close','Fermer'))}
    }else{
      const p=player(id);
      if(p?.club!==s.id)return true;
      if(k!=='talk'){
        const err=discuss(s,p,k);
        if(err){toast(err);return true}
        save();render();
      }
      meeting(p);
    }
    return true;
  }
  return {board,match,week,close,brief,prepare,inspire,discuss,button,view,action,summary,project,request};
})();
