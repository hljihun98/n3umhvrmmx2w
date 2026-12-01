const fs=require('fs');const SRC=process.env.SRC||'src';const OUT=process.env.OUT||'dist.html';const r=p=>fs.readFileSync(p.replace(/^src\//,SRC+'/'),'utf8');
const names=['layout-dashboard','calendar-days','map-pin','bed-double','plane','utensils','wallet','ticket','list-checks','info','settings','database','user','plus','pencil','trash-2','grip-vertical','check','x','bus','train-front','car','footprints','car-taxi-front','clock','coins','map','external-link','star','heart','filter','download','upload','rotate-ccw','triangle-alert','circle-check','circle-dashed','chevron-right','chevron-up','chevron-down','menu','phone','cloud-sun','shield-alert','landmark','mountain','waves','bath','coffee','sparkles','search','navigation','luggage','calendar-check','receipt','globe','thermometer','circle-help','route','arrow-right','circle-alert','soup','fuel','credit-card','banknote','siren','umbrella'];
const ICONS={};for(const n of names){ICONS[n]=r(`node_modules/lucide-static/icons/${n}.svg`).replace(/<!--[\s\S]*?-->/g,'').replace(/\s*\n\s*/g,' ').replace(/class="[^"]*"/,'').trim();}
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
let h=r('src/index.html');
const rep=(k,v)=>{h=h.split(k).join(v)};
rep('/*LEAFLET_CSS*/',r('node_modules/leaflet/dist/leaflet.css'));
rep('/*FONTS_CSS*/',[['Light',300],['Regular',400],['Medium',500],['SemiBold',600]].map(([n,w])=>`@font-face{font-family:"Pretendard";font-weight:${w};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/pretendard/dist/web/static/woff2-subset/Pretendard-${n}.subset.woff2`).toString('base64')}) format("woff2")}`).join('\n'));
rep('/*APP_CSS*/',r('src/app.css'));
rep('/*ICON_MENU*/',ICONS.menu.replace('<svg','<svg class="ic"'));
rep('/*ICON_ROUTE*/',ICONS.route.replace('<svg','<svg class="ic"'));
for(const [k,n] of [['overview','layout-dashboard'],['itinerary','calendar-days'],['destinations','map'],['budget','wallet'],['more','menu']]) rep(`/*TI_${k}*/`,ICONS[n].replace('<svg','<svg class="ic"'));
rep('/*LEAFLET_JS*/',safe(r('node_modules/leaflet/dist/leaflet.js')));
rep('/*CHART_JS*/',safe(r('node_modules/chart.js/dist/chart.umd.min.js')));
rep('/*ICONS*/','const ICONS='+JSON.stringify(ICONS)+';');
const LOCK=fs.existsSync('app.enc')&&!process.env.NOLOCK;
if(!LOCK){
rep('/*DATA_JS*/',safe(r('src/data.js')));
rep('/*CORE_JS*/',safe(r('src/core.js')));
rep('/*PAGES_JS*/',safe(r('src/pages.js')));
rep('/*APP_JS*/',safe(r('src/app.js')));
}
if(LOCK){
  // locked build: app scripts are replaced by an encrypted payload + password gate
  const blocks=['/*DATA_JS*/','/*CORE_JS*/','/*PAGES_JS*/','/*APP_JS*/'];
  for(const k of blocks) h=h.split('<script>'+k+'</script>').join('');
  h=h.replace('</head>','<meta name="robots" content="noindex,nofollow,noarchive">\n</head>');
  h=h.replace('<body>',()=>'<body>\n'+r('lock.html'));
  h=h.replace('</body>',()=>'<script>'+r('lock.js').replace('/*APP_ENC*/',()=>fs.readFileSync('app.enc','utf8').trim())+'</script>\n</body>');
  h=h.replace(/<title>[^<]*<\/title>/,'<title>MY JAPAN TRIP</title>');
}
fs.writeFileSync(OUT,h);console.log('bytes',h.length);
