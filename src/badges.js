/* Blasons originaux. Les variantes sont déterministes, sans lien externe,
   police d'icônes, ni identifiant SVG global (plusieurs vues simultanées). */
function badge(team, size = 32) {
  const clean = (c, fallback) => /^#[0-9a-f]{6}$/i.test(String(c)) ? String(c) : fallback;
  const ink = '#101727', ivory = '#fffefa', gold = '#ffd36e';
  const a = clean(team?.color, '#315ea5'), b = clean(team?.second, ivory);
  const letters = String(team?.abbr || team?.nat || 'XV').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0,4) || 'XV';
  const px = Number.isFinite(+size) ? Math.max(1,Math.min(+size,1024)) : 32;
  const light = c => 299*parseInt(c.slice(1,3),16)+587*parseInt(c.slice(3,5),16)+114*parseInt(c.slice(5,7),16)>153000;
  const contrast = c => light(c)?ink:ivory;
  const path = (d,fill,attr='') => '<path d="'+d+'" fill="'+fill+'" '+attr+'/>';
  const group = (transform,content) => '<g transform="'+transform+'">'+content+'</g>';
  const mirror = content => content+group('translate(100 0) scale(-1 1)',content);
  const star = (x,y,r,c) => group('translate('+x+' '+y+') scale('+r/10+')',path('M0 -10 3 -3 10 -3 5 2 6 9 0 5 -6 9 -5 2 -10 -3 -3 -3Z',c));
  const type = (y,h,c,italic=false) => {
    const wide = letters.length>=4 ? .71 : letters.length===3 ? .85 : 1;
    return group('translate(50 '+y+') scale('+wide+' 1)'+(italic?' skewX(-9)':''),
      '<text text-anchor="middle" x="0" y="0" style="fill:'+c+';font:bold '+h+'px Barlow,Impact,Arial,sans-serif;font-weight:900;letter-spacing:-1px">'+letters+'</text>');
  };
  const oval = 'M50 4C79 4 94 23 94 48S75 91 50 97C25 91 6 73 6 48S21 4 50 4Z';
  const shapes = [
    'M10 12 50 3 90 12V50Q90 79 50 97Q10 79 10 50Z',
    'M6 7H94L89 56Q86 82 50 97Q14 82 11 56Z',
    oval,
    'M50 3 89 17 94 49 81 78 50 97 19 78 6 49 11 17Z',
    'M5 8Q28 13 50 3Q72 13 95 8L90 32V55Q89 78 50 97Q11 78 10 55V32Z',
    'M50 3 94 24 88 64 50 97 12 64 6 24Z',
    'M50 3A47 47 0 1 1 49.99 3Z',
    'M50 3 83 11 94 28 87 69 50 97 13 69 6 28 17 11Z'
  ];
  // Silhouette, emblème et motif du champ bas.
  const key = team?.custom ? 'CUSTOM' : team?.national ? 'N'+letters : letters;
  const codes = {
    ST:'0x0',SP:'4m3',LOU:'3w2',MHR:'2m1',UBB:'1v4',RCT:'4l0',AB:'2s5',ASM:'7m1',SR:'0t3',SFP:'5z0',R92:'1r5',CO:'6x1',USAP:'4x4',RCV:'3s5',
    OYO:'1m3',PR:'7s2',FCG:'0m2',VRDR:'2c1',CAB:'4l4',SACA:'5m5',SAXV:'6r0',SUA:'7t3',BO:'2x4',USM:'4t1',USD:'5c3',SN:'6e2',COL:'2e3',RCN:'3l1',USON:'4c3',ASBH:'0s4',
    LTI:'5w4',SAR:'2c5',BRI:'3w0',BAT:'4t5',GLO:'1l3',NOR:'2r4',SAL:'3f5',EXE:'5t3',HAR:'7d2',NEW:'0e2',
    LEI:'2e4',STO:'1z1',BUL:'5w2',EDI:'4t3',GLA:'7l4',SHA:'6f5',CON:'5e1',CAR:'3t5',MUN:'0c0',ULS:'4r2',BEN:'2l2',DRA:'3e0',LIO:'7l3',OSP:'2e5',SCA:'4l1',ZEB:'5w3',
    HUR:'6z5',CHI:'3l4',CRU:'1x0',BLU:'6s5',RED:'0c4',BRU:'5m2',FOR:'7f3',WAR:'2r1',HIG:'4t2',DRU:'1s5',MOA:'3s2',
    SWK:'3w1',SBR:'0m5',KUB:'5l3',UDR:'2d2',TOY:'4z1',TSG:'7c2',BRT:'4w1',KOB:'0t4',YCE:'3e1',BLM:'5w0',HON:'1z3',DYN:'2m3',
    NFRA:'4r2',NENG:'1r0',NWAL:'3l2',NSCO:'0x3',NIRL:'4c0',NITA:'2t4',NARG:'1m5',NRSA:'7e3',NNZL:'5e2',NAUS:'0c2',NJPN:'2r0',NFJI:'3s5'
  };
  const code=team?.custom&&/^[0-7][cmezstld][0-5]$/.test(team.crest)?team.crest:Object.hasOwn(codes,key)?codes[key]:'0c2', contour=shapes[+code[0]];
  const shell=(scale,fill,attr='')=>group('translate(50 50) scale('+scale+') translate(-50 -50)',path(contour,fill,attr));
  const outer=team?.national?gold:'#f5f7fc';
  let art=shell(1,outer,'stroke="#111727" stroke-width="2"')+shell(.944,ink)+shell(.902,b)+shell(.835,a);
  const emblem=light(a)!==light(b)?b:contrast(a);
  const icon={
    m:'M25 35 40 17 44 22 50 13 60 25 65 21 75 35 58 35 50 25 45 32 40 26 33 35Z',
    w:'M31 13 44 20 50 18 56 20 69 13 65 28 60 25 62 32 50 39 38 32 40 25 35 28ZM38 21 48 26 46 29ZM62 21 54 29 52 26ZM46 32 50 36 54 32Z',
    v:'M49 35 30 18H39L50 28 61 18H70L51 35ZM27 35 37 26 39 29 32 35ZM73 35 63 26 61 29 68 35Z',
    s:'M50 13V32H33ZM53 17 67 32H53ZM29 34H71L65 38H35Z',
    l:'M50 12 56 20 53 24V37H47V24L44 20ZM29 20 43 26V31L33 27ZM71 20 57 26V31L67 27ZM35 32 43 35V38L37 36ZM65 32 57 35V38L63 36Z',
    x:'M46 15H54L52 22 60 20V28L52 26 54 34H46L48 26 40 28V20L48 22Z',
    t:'M37 17H43V21H47V17H53V21H57V17H63V25H60L62 36H53V29H47V36H38L40 25H37Z',
    z:'M50 13H64L53 23H63L42 39 48 27H37Z',
    e:'M25 19 43 21 50 26 57 21 75 19 70 25 57 27 68 28 62 33 54 31 50 39 46 31 38 33 32 28 43 27 30 25Z',
    d:'M50 13 58 24 50 36 42 24ZM33 17 40 25 34 33 28 25ZM67 17 60 25 66 33 72 25Z',
    f:'M27 33Q43 30 44 14Q56 19 58 28L71 22 66 32 72 36H27Z',
    c:'M32 17 43 25 50 14 57 25 68 17 64 32H36ZM36 34H64V37H36Z',
    r:'M50 13Q56 13 56 20Q67 17 63 26L57 29Q58 39 50 34Q42 39 43 29L37 26Q33 17 44 20Q44 13 50 13ZM46 25 50 29 54 25 50 21Z'
  };
  const bands=[
    'M31 68H69L50 84Z',
    'M23 67 50 76 77 67 73 74 50 86 27 74Z',
    'M27 75 50 65 73 75 68 78 50 71 32 78ZM41 78 50 75 59 78 50 85Z',
    'M30 66H38V78L30 73ZM46 66H54V84L50 87 46 84ZM62 66H70V73L62 78Z',
    'M23 66H77L74 71H26ZM31 75H69L62 80H38Z',
    'M22 68Q30 64 40 68T60 68T78 68L75 73Q69 70 60 73T40 73T25 73ZM34 77Q46 83 55 79L65 77 56 84 50 86Z'
  ];
  if(key==='ST'){
    art=shell(1,ivory,'stroke="#101622" stroke-width="2"')+shell(.95,ink)+shell(.89,a)+shell(.817,b);
    art+=path('M50 14 80 21V45L50 86Z',a);
    art+=path('M20 21 50 14V86L20 45Z',a,'opacity=".24"');
    art+=mirror(path('M17 29 31 15H39L17 39Z',a));
    art+=star(50,21,6,gold)+star(37,25,4,gold)+star(63,25,4,gold);
    art+=group('translate(0 1)',path('M25 33H80L71 61 50 68 20 58Z',ink));
    art+=path('M28 34H50L48 41H34L33 45H47L43 62H19L21 55H36L37 51H23ZM53 34H81L79 41H69L64 62H55L60 41H51Z',ivory);
    art+=group('translate(17 57) scale(.66)',path(icon.x,gold));
  } else {
    art+=path(icon[code[1]],emblem,'fill-rule="evenodd"');
    art+=path(bands[+code[2]],emblem);
    if(code[2]==='0') art+=star(50,74,5,a);
    const bg=(code[0]==='2'||code[0]==='6'||code[2]==='4')?a:b;
    art+=path('M8 37H92L89 65H11Z',ink)+path('M10 39H90L87 63H13Z',bg);
    art+=type(60,letters.length>3?24:27,contrast(bg),code[0]==='3'||code[0]==='7');
  }
  return '<svg class="rm-crest" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="'+px+'" height="'+px+'" viewBox="0 0 100 100" style="flex:none;display:inline-block;vertical-align:middle">'+art+'</svg>';
}
