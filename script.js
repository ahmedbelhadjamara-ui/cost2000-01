(function(){
'use strict';
var CATS=['U8','U9','U10','U12','U14','U16','U18'], POULE=['U8','U9','U10'], PASS='COST2000', KEY='cost2000-state-v1';
var MEDIA_CATS=CATS.concat(['loisir','trophee']);
var STAGES=['Participation','Huitième','Quart de finale','Demi-finale','Finale','Vainqueur'];
var WHATSAPP_PHONE = '213560984099'; // بدّلو برقمك الحقيقي
var $=function(s){return document.querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function today(){return new Date().toISOString().slice(0,10)}
function num(v){var n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:NaN}

/* ---------- 6 cartes de la page d'accueil ---------- */
var HOME_CARDS=[
  {key:'baby',    title:'Baby tennis',   age:'3–4 ans',           mapCats:['U8'],             photo:'media/u8-1.jpg',     video:'media/u8-1.mp4'},
  {key:'mini',    title:'Mini tennis',   age:'5–7 ans',           mapCats:['U9','U10'],       photo:'media/u9-1.jpg',     video:'media/u9-1.mp4'},
  {key:'junior',  title:'Junior',        age:'8–13 ans',          mapCats:['U12'],            photo:'media/u12-1.jpg',    video:''},
  {key:'ado',     title:'Ado',           age:'14–18 ans',         mapCats:['U14','U16','U18'],photo:'media/u14-1.jpg',    video:''},
  {key:'loisir',  title:'Loisir',        age:'19+ ans',           mapCats:['loisir'],         mode:'loisir',         photo:'media/loisir-1.jpg', video:''},
  {key:'trophee', title:'Notre trophée', age:'Tournois & grades', mapCats:['trophee'],        mode:'trophee',        photo:'media/trophee-1.jpg',video:''}
];

/* ---------- Médias par catégorie (بدّل المسارات بصور/فيديوهات النادي) ---------- */
var MEDIA_DEFAULT={
  U8:{photos:[{src:'media/u8-1.jpg',caption:'Entraînement U8'}],videos:[{src:'media/u8-1.mp4',caption:'Jeux moteurs U8'}]},
  U9:{photos:[{src:'media/u9-1.jpg',caption:'Groupe U9'}],videos:[{src:'media/u9-1.mp4',caption:'Jeux moteurs U9'}]},
  U10:{photos:[{src:'media/u10-1.jpg',caption:'Matchs U10'}],videos:[]},
  U12:{photos:[{src:'media/u12-1.jpg',caption:'Séance U12'}],videos:[]},
  U14:{photos:[{src:'media/u14-1.jpg',caption:'Tournoi U14'}],videos:[]},
  U16:{photos:[{src:'media/u16-1.jpg',caption:'Préparation U16'}],videos:[]},
  U18:{photos:[{src:'media/u18-1.jpg',caption:'Compétition U18'}],videos:[]},
  loisir:{photos:[{src:'media/loisir-1.jpg',caption:'Tennis Loisir · 19+ ans'}],videos:[]},
  trophee:{photos:[{src:'media/trophee-1.jpg',caption:'Notre trophée · COST2000'}],videos:[]}
};

/* ---------- Liste des joueurs de départ ---------- */
var SEED={
"U8":["cherak malik","tilmatine imad eddine"],
"U9":["benizza woudjoud","senoussaoui neyla","benzaoui ahmed","hadjioui kenzi","cherak malik","remmas mohamed adem"],
"U10":["benizza woudjoud","senoussaoui neyla","kalafat kawter","souabi nail","benzaoui ahmed","hafiz mohamed zaid","cherif adem","salah yanis"],
"U12":["galdem nour","kalafat kawter","saad el hachemi amar lina","cherak serine","abdaoui melina","kalafat amina","senoussaoui hiba","hafiz mohamed zaid","cherif adem","souabi nail","salah yanis","derrouis zakaria","marabet abdellatif","benizza samy"],
"U14":["kalafat amina","senoussaoui hiba","galdem nour","galdem malek","saad el hachemi amar lina","cherak serine","cherak leila","rariballah maria","bensadok mohamed hakim","bouchenaki adem","marabet abdellatif","salah samy ahmed","senoussaoui lait"],
"U16":["bensaddok narymane","cherak leila","rariballah maria","cherif nesserine","salah samy ahmed","senoussaoui lait","abidat arselan","cherak younes"],
"U18":["bensaddok narymane","cherak leila","rariballah maria","cherif nesserine","zorkani sarah","abidat kawter","salah samy ahmed","abidat arselan","abidat zakaria","bouchenaki adem","senoussaoui lait","cherak younes","rariballah wael"]
};
function title(s){return s.replace(/\b\w/g,function(c){return c.toUpperCase()})}
function seedPlayers(){var out=[];Object.keys(SEED).forEach(function(c){SEED[c].forEach(function(n){out.push({id:'s-'+c+'-'+n.replace(/\s+/g,'-'),name:title(n),cat:c,type:'comp',pts:0,played:0,wins:0,losses:0,log:[]})})});return out}

/* ---------- Données et barèmes par défaut ---------- */
function defaults(){
  function L(a){return a.map(function(x){return {l:x[0],p:x[1]}})}
  return {
    players:[],
    matches:[],
    registrations:[],
    media:JSON.parse(JSON.stringify(MEDIA_DEFAULT)),
    ladders:{
      g1:L([['Vainqueur',100],['Finaliste',70],['Demi-finale',50],['Quart de finale',30],['Huitième',15],['Participation',5]]),
      g2:L([['Vainqueur',80],['Finaliste',55],['Demi-finale',40],['Quart de finale',25],['Huitième',12],['Participation',4]]),
      g3:L([['Vainqueur',60],['Finaliste',40],['Demi-finale',30],['Quart de finale',18],['Huitième',9],['Participation',3]]),
      g4:L([['Vainqueur',40],['Finaliste',28],['Demi-finale',20],['Quart de finale',12],['Huitième',6],['Participation',2]]),
      poule:{win:3,loss:1}
    }
  };
}
function normalize(d){
  var b=defaults(); d=d||{};
  b.players=Array.isArray(d.players)?d.players:[];
  b.matches=Array.isArray(d.matches)?d.matches:[];
  b.registrations=Array.isArray(d.registrations)?d.registrations:[];
  if(d.media&&typeof d.media==='object'){
    MEDIA_CATS.forEach(function(c){
      if(d.media[c]){
        b.media[c]={
          photos:Array.isArray(d.media[c].photos)?d.media[c].photos:[],
          videos:Array.isArray(d.media[c].videos)?d.media[c].videos:[]
        };
      }
    });
  }
  if(d.ladders){
    ['g1','g2','g3','g4'].forEach(function(k){if(Array.isArray(d.ladders[k]))b.ladders[k]=d.ladders[k]});
    if(d.ladders.poule)b.ladders.poule={win:+d.ladders.poule.win||0,loss:+d.ladders.poule.loss||0};
  }
  b.seeded=!!d.seeded;
  if(!b.seeded&&!b.players.length&&!b.matches.length){b.players=seedPlayers();b.seeded=true}
  b.players.forEach(function(p){p.log=p.log||[];if(!p.type)p.type='comp'});
  return b;
}
var S=normalize(null), ref=null, shared=false;
try{var raw=localStorage.getItem(KEY);if(raw)S=normalize(JSON.parse(raw))}catch(e){}

function toast(msg){var t=$('#toast');t.textContent=msg;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){t.style.display='none'},3200)}
function commit(){
  var json=JSON.parse(JSON.stringify(S));
  try{localStorage.setItem(KEY,JSON.stringify(json))}catch(e){}
  if(ref){ref.set(json).catch(function(){toast('Enregistrement partagé refusé.')})}
}

var route='accueil', curCat=null, playerMode='comp', admin=false, sec='joueur', ladTab=1, draft=null;
try{admin=sessionStorage.getItem('c2k-admin')==='1'}catch(e){}

/* ---------- navigation ---------- */
var VIEWS=['accueil','joueurs','inscription','admin'];
function show(){
  var h=(location.hash||'').replace('#','');
  route=VIEWS.indexOf(h)<0?'accueil':h;
  VIEWS.forEach(function(v){$('#v-'+v).hidden=(v!==route)});
  document.querySelectorAll('[data-nav]').forEach(function(a){
    if(a.dataset.nav===route)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(route==='accueil')renderHomeCats();
  if(route==='joueurs')renderPlayers();
  if(route==='inscription')renderInscriptionSelect();
  if(route==='admin')renderAdmin();
  closeModal();closeMediaModal();window.scrollTo(0,0);
}
window.addEventListener('hashchange',show);

/* ---------- statistiques ---------- */
function pct(p){return p.played?Math.round(p.wins/p.played*100):0}
function ptype(p){return p.type==='loisir'?'loisir':'comp'}
function inCat(c,mode){
  var m=mode||'comp';
  var list=S.players.filter(function(p){return p.cat===c&&ptype(p)===m});
  if(m==='loisir')return list.sort(function(a,b){return a.name.localeCompare(b.name)});
  return list.sort(function(a,b){return b.pts-a.pts||b.wins-a.wins||a.name.localeCompare(b.name)});
}
function pname(id){var p=S.players.filter(function(x){return x.id===id})[0];return p?p.name:'(supprimé)'}
function pget(id){return S.players.filter(function(x){return x.id===id})[0]}
function gradePts(grade,stage){
  var rows=(S.ladders&&S.ladders[grade])||[];
  var r=rows.filter(function(x){return x.l===stage})[0];
  return r?(+r.p||0):0;
}
function stageOpts(grade,sel){
  var rows=(S.ladders&&S.ladders[grade])||[];
  var names=rows.length?rows.map(function(x){return x.l}):STAGES;
  if(sel&&names.indexOf(sel)<0)names=[sel].concat(names);
  return names.map(function(n){return '<option'+(n===sel?' selected':'')+'>'+esc(n)+'</option>'}).join('');
}

/* ---------- page 1 : 6 cartes catégories + médias ---------- */
function cardStats(card){
  if(card.mode==='loisir'){
    var loisirList=S.players.filter(function(p){return ptype(p)==='loisir'});
    var ml=S.media.loisir||{photos:[],videos:[]};
    return {label:loisirList.length+' joueurs', photos:ml.photos.length, videos:ml.videos.length};
  }
  if(card.mode==='trophee'){
    var mt=S.media.trophee||{photos:[],videos:[]};
    return {label:S.matches.length+' matchs', photos:mt.photos.length, videos:mt.videos.length};
  }
  var pCount=S.players.filter(function(p){return card.mapCats.indexOf(p.cat)>=0}).length;
  var photos=0, videos=0;
  card.mapCats.forEach(function(c){
    var m=S.media[c]||{photos:[],videos:[]};
    photos+=m.photos.length;
    videos+=m.videos.length;
  });
  return {label:pCount+' joueurs', photos:photos, videos:videos};
}
function renderHomeCats(){
  var grid=$('#homeCatGrid');if(!grid)return;
  grid.innerHTML=HOME_CARDS.map(function(card,idx){
    var st=cardStats(card);
    var bg=card.photo
      ? ' style="background-image:linear-gradient(180deg,rgba(15,17,21,.28) 0%,rgba(15,17,21,.92) 100%),url(\''+esc(card.photo)+'\')"'
      : '';
    return '<button class="cat-card cat-card--rich" data-openhomecard="'+idx+'"'+bg+'>'+
      '<div class="cat-top">'+
        '<span class="tag">'+(idx+1)+' · '+esc(card.age)+'</span>'+
        '<span class="meta">'+esc(st.label)+' · '+st.photos+' photos · '+st.videos+' vidéos</span>'+
      '</div>'+
      '<div class="cat-bottom">'+
        '<div class="cat-title">'+esc(card.title)+'</div>'+
        '<div class="cat-sub">'+esc(card.age)+'</div>'+
        '<div class="cta">Voir photos &amp; vidéos →</div>'+
      '</div>'+
    '</button>';
  }).join('');
}
function openMediaModal(cat){
  var m=S.media[cat]||{photos:[],videos:[]};
  var titleMap={loisir:'Loisir (19+ ans)',trophee:'Notre trophée'};
  var heading=titleMap[cat]||('Catégorie '+cat);
  var photosHtml=m.photos.length
    ? m.photos.map(function(p){return '<div class="media-card"><img src="'+esc(p.src)+'" alt="'+esc(p.caption||'Photo '+heading)+'" loading="lazy"><div class="cap-txt">'+esc(p.caption||heading)+'</div></div>'}).join('')
    : '<p class="reason">Aucune photo ajoutée pour '+esc(heading)+'.</p>';
  var videosHtml=m.videos.length
    ? m.videos.map(function(v){return '<div class="media-card"><video controls preload="metadata" src="'+esc(v.src)+'"></video><div class="cap-txt">'+esc(v.caption||heading)+'</div></div>'}).join('')
    : '<p class="reason">Aucune vidéo ajoutée pour '+esc(heading)+'.</p>';

  var extraBtn='';
  if(cat==='loisir'){
    extraBtn='<button class="btn ghost sm" data-goloisir>Voir joueurs Loisir</button>';
  }else if(cat!=='trophee'){
    extraBtn='<button class="btn sm" data-goclas="'+esc(cat)+'">Voir le classement '+esc(cat)+'</button>';
  }

  $('#mmBody').innerHTML=
    '<button class="close" data-closemedia aria-label="Fermer">×</button>'+
    '<h3 id="mmTitle">'+esc(heading)+'</h3>'+
    '<div class="hero-actions" style="justify-content:flex-start;margin-top:12px">'+
      extraBtn+
      '<a class="btn ghost sm" href="#inscription">Inscrire un enfant</a>'+
    '</div>'+
    '<div class="cap">Photos</div><div class="media-grid">'+photosHtml+'</div>'+
    '<div class="cap">Vidéos</div><div class="media-grid">'+videosHtml+'</div>';
  $('#mediaModal').style.display='flex';
}
function closeMediaModal(){
  var mm=$('#mediaModal');
  if(!mm)return;
  mm.querySelectorAll('video').forEach(function(v){v.pause()});
  mm.style.display='none';
}

/* ---------- page 2 : joueurs ---------- */
function renderPlayers(){
  $('#catChips').innerHTML=CATS.map(function(c){return '<button class="chip" data-cat="'+c+'" aria-pressed="'+(c===curCat)+'">'+c+'</button>'}).join('');
  var out=$('#playersOut');
  if(!curCat){out.innerHTML='<p class="empty">Aucune catégorie sélectionnée.</p>';return}
  var modeBar='<div class="tabs" style="margin-bottom:12px">'+
    '<button data-pmode="comp" aria-pressed="'+(playerMode==='comp')+'">Compétition</button>'+
    '<button data-pmode="loisir" aria-pressed="'+(playerMode==='loisir')+'">Loisir</button>'+
  '</div>';
  var L=inCat(curCat,playerMode);
  if(!L.length){
    out.innerHTML=modeBar+'<p class="empty">Aucun joueur '+(playerMode==='loisir'?'loisir':'en compétition')+' dans la catégorie '+esc(curCat)+' pour le moment.</p>';
    return;
  }
  if(playerMode==='loisir'){
    out.innerHTML=modeBar+'<div class="tw"><table><thead><tr><th>#</th><th class="name">Joueur</th><th>Statut</th></tr></thead><tbody>'+
      L.map(function(p,i){return '<tr><td class="rk">'+(i+1)+'</td><td class="name">'+esc(p.name)+'</td><td>Loisir</td></tr>'}).join('')+'</tbody></table></div>';
    return;
  }
  out.innerHTML=modeBar+'<div class="tw"><table><thead><tr><th>#</th><th class="name">Joueur</th><th>Points</th><th>Matchs</th><th>V</th><th>D</th><th>% V</th><th>Niveau</th></tr></thead><tbody>'+
    L.map(function(p,i){return '<tr><td class="rk">'+(i+1)+'</td><td class="name">'+esc(p.name)+'</td><td class="pts">'+p.pts+'</td><td>'+p.played+'</td><td>'+p.wins+'</td><td>'+p.losses+'</td><td>'+pct(p)+'%</td><td><button class="btn sm" data-lvl="'+esc(p.id)+'">Graphique</button></td></tr>'}).join('')+'</tbody></table></div>';
}

/* ---------- inscription ---------- */
function renderInscriptionSelect(){
  var sel=$('#inCat');if(sel&&!sel.options.length)sel.innerHTML=catOpts(CATS,'U10');
}

/* ---------- graphique de niveau ---------- */
function verdict(p){
  var L=inCat(p.cat,'comp'), avg=L.reduce(function(s,x){return s+x.pts},0)/(L.length||1), wr=p.played?p.wins/p.played:0;
  var rank=L.indexOf(p)+1;
  if(p.played<3)return {k:'v-na',t:'Données insuffisantes',why:'Il faut au moins 3 matchs pour juger le niveau. Matchs joués : '+p.played+'.',avg:avg};
  var k,t;
  if(wr>=.6&&p.pts>=avg){k='v-top';t='Très bon niveau'}
  else if(wr>=.5||p.pts>=avg){k='v-good';t='Bon niveau'}
  else if(wr>=.35){k='v-mid';t='Niveau moyen'}
  else{k='v-low';t='À progresser'}
  return {k:k,t:t,avg:avg,why:'Taux de victoires '+Math.round(wr*100)+'%, '+p.pts+' points pour une moyenne de '+(Math.round(avg*10)/10)+' dans la catégorie. Rang '+rank+' sur '+L.length+'.'};
}
function bars(rows,max){
  var h=rows.length*38+6;
  return '<svg class="chart" viewBox="0 0 320 '+h+'" width="100%" role="img" aria-label="Comparaison des points">'+rows.map(function(r,i){
    var y=i*38+4, w=Math.max(2,Math.round(r.v/max*300));
    return '<text x="0" y="'+(y+11)+'">'+esc(r.l)+'</text><rect x="0" y="'+(y+16)+'" width="300" height="12" fill="#46494f"/><rect x="0" y="'+(y+16)+'" width="'+w+'" height="12" fill="'+r.c+'"/><text x="304" y="'+(y+27)+'" font-weight="700">'+r.v+'</text>'}).join('')+'</svg>';
}
function line(p){
  var pts=[0],c=0;p.log.forEach(function(e){c+=e.p;pts.push(c)});
  if(pts.length<2)return '<p class="reason">Aucun point enregistré pour le moment.</p>';
  var W=320,H=120,pl=26,mx=Math.max.apply(null,pts.concat([1])),mn=Math.min.apply(null,pts.concat([0])),rng=Math.max(1,mx-mn);
  var X=function(i){return pl+(W-pl-8)*i/(pts.length-1)}, Y=function(v){return 10+(H-30)*(1-(v-mn)/rng)};
  var d=pts.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ');
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Évolution des points"><line x1="'+pl+'" y1="'+Y(mn)+'" x2="'+W+'" y2="'+Y(mn)+'" stroke="#46494f"/><text x="0" y="'+(Y(mx)+4)+'">'+mx+'</text><text x="0" y="'+(Y(mn)+4)+'">'+mn+'</text><polyline points="'+d+'" fill="none" stroke="#ffc93c" stroke-width="3"/>'+pts.map(function(v,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="3.5" fill="#ffc93c"/>'}).join('')+'<text x="'+pl+'" y="'+(H-4)+'">départ</text><text x="'+(W-60)+'" y="'+(H-4)+'">dernier ajout</text></svg>';
}
function openLevel(id){
  var p=pget(id);if(!p)return;
  var v=verdict(p), L=inCat(p.cat,'comp'), lead=L[0]?L[0].pts:0, max=Math.max(1,lead,p.pts,Math.round(v.avg));
  var tot=p.wins+p.losses, ww=tot?Math.round(p.wins/tot*300):0;
  $('#mBody').innerHTML='<button class="close" data-close aria-label="Fermer">×</button><h3 id="mTitle">'+esc(p.name)+'</h3><div class="reason">Catégorie '+esc(p.cat)+'</div>'+
    '<div class="verdict '+v.k+'">'+v.t+'</div><p class="reason">'+esc(v.why)+'</p>'+
    '<div class="cap">Points comparés</div>'+bars([{l:p.name,v:p.pts,c:'#ffc93c'},{l:'Moyenne '+p.cat,v:Math.round(v.avg*10)/10,c:'#d9dadc'},{l:'Meilleur '+p.cat,v:lead,c:'#8a8d94'}],max)+
    '<div class="cap">Victoires et défaites</div>'+
    (tot?'<svg class="chart" viewBox="0 0 320 44" width="100%" role="img" aria-label="Victoires et défaites"><rect x="0" y="4" width="300" height="16" fill="#8a8d94"/><rect x="0" y="4" width="'+ww+'" height="16" fill="#ffc93c"/><text x="0" y="38">'+p.wins+' victoires</text><text x="300" y="38" text-anchor="end">'+p.losses+' défaites</text></svg>':'<p class="reason">Aucun match joué.</p>')+
    '<div class="cap">Évolution des points</div>'+line(p);
  $('#modal').style.display='flex';$('#mBody .close').focus();
}
function openEditPlayer(id){
  var p=pget(id);if(!p)return;
  $('#mBody').innerHTML=
    '<button class="close" data-close aria-label="Fermer">×</button>'+
    '<h3 id="mTitle">Modifier le joueur</h3>'+
    '<form id="editPForm" data-pid="'+esc(p.id)+'" novalidate style="margin-top:14px">'+
      '<div class="grid2">'+
        '<label for="epName">Nom et prénom<input id="epName" value="'+esc(p.name)+'" autocomplete="off"></label>'+
        '<label for="epCat">Catégorie<select id="epCat">'+catOpts(CATS,p.cat)+'</select></label>'+
      '</div>'+
      '<div class="grid2">'+
        '<label for="epType">Orientation<select id="epType">'+
          '<option value="comp"'+(ptype(p)==='comp'?' selected':'')+'>Compétition</option>'+
          '<option value="loisir"'+(ptype(p)==='loisir'?' selected':'')+'>Loisir</option>'+
        '</select></label>'+
        '<label for="epPts">Points (ajustement)<input id="epPts" type="number" value="'+(+p.pts||0)+'"></label>'+
      '</div>'+
      '<div class="hero-actions" style="justify-content:flex-start;margin-top:14px">'+
        '<button class="btn" type="submit">Enregistrer</button>'+
        '<button class="btn ghost" type="button" data-close>Annuler</button>'+
      '</div>'+
    '</form>';
  $('#modal').style.display='flex';
  $('#epName').focus();
}
function closeModal(){$('#modal').style.display='none'}

/* ---------- page 3 : administration ---------- */
function renderAdmin(){
  var o=$('#adminOut');
  if(!admin){
    o.innerHTML='<div class="panel login"><h2>Administration</h2><form id="loginF" novalidate><label for="pw">Mot de passe<input id="pw" type="password" autocomplete="current-password"></label><div class="err" id="loginErr" role="alert"></div><button class="btn" type="submit" style="margin-top:6px">Entrer</button></form></div>';
    return;
  }
  var tabs=[
    ['joueur','Ajouter un joueur'],
    ['match','Matchs'],
    ['bareme','Barème des points'],
    ['poules','Poules'],
    ['medias','Photos & Vidéos'],
    ['inscrits','Inscriptions ('+S.registrations.length+')']
  ];
  o.innerHTML='<div class="panel"><h2 style="font-size:40px">Administration</h2><div class="st">Données <b>enregistrées sur cet appareil</b>. <button class="btn danger sm" data-logout style="margin-left:8px">Déconnexion</button></div><div class="menu">'+
    tabs.map(function(t){return '<button class="btn" data-sec="'+t[0]+'" aria-pressed="'+(sec===t[0])+'">'+t[1]+'</button>'}).join('')+'</div><div id="secOut"></div></div>';
  var f={joueur:secPlayer,match:secMatch,bareme:secBareme,poules:secPoules,medias:secMedias,inscrits:secInscrits}[sec]||secPlayer;
  f();
}
function catOpts(list,sel){return list.map(function(c){return '<option'+(c===sel?' selected':'')+'>'+c+'</option>'}).join('')}
function playerOpts(cats,sel){
  var h='';cats.forEach(function(c){var L=inCat(c,'comp');if(L.length)h+='<optgroup label="'+c+'">'+L.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===sel?' selected':'')+'>'+esc(p.name)+' ('+p.cat+')</option>'}).join('')+'</optgroup>'});
  return h||'<option value="">Aucun joueur</option>';
}
function addPts(p,n,note,mid){p.pts+=n;p.log.push({d:today(),p:n,note:note,m:mid||null})}

function secPlayer(){
  var q=String(secPlayer.q||'').trim().toLowerCase();
  var matchQ=function(p){return !q||p.name.toLowerCase().indexOf(q)>=0||p.cat.toLowerCase().indexOf(q)>=0};

  var compList=[], loisirList=[];
  CATS.forEach(function(c){
    inCat(c,'comp').filter(matchQ).forEach(function(p){compList.push(p)});
    inCat(c,'loisir').filter(matchQ).forEach(function(p){loisirList.push(p)});
  });

  var compRows=compList.map(function(p){
    return '<div class="item"><span>'+esc(p.name)+' <small>'+p.cat+' · Compétition · '+p.pts+' pts</small></span><span><button class="btn ghost sm" data-editp="'+esc(p.id)+'">Modifier</button> <button class="btn danger sm" data-delp="'+esc(p.id)+'">Supprimer</button></span></div>';
  }).join('');
  var loisirRows=loisirList.map(function(p){
    return '<div class="item"><span>'+esc(p.name)+' <small>'+p.cat+' · Loisir</small></span><span><button class="btn sm" data-promote="'+esc(p.id)+'">Passer en Compétition</button> <button class="btn ghost sm" data-editp="'+esc(p.id)+'">Modifier</button> <button class="btn danger sm" data-delp="'+esc(p.id)+'">Supprimer</button></span></div>';
  }).join('');

  $('#secOut').innerHTML=
    '<div class="box"><h3>Nouveau joueur</h3><form id="addP" novalidate>'+
      '<div class="grid2"><label for="pn">Nom et prénom<input id="pn" autocomplete="off"></label><label for="pc">Catégorie<select id="pc">'+catOpts(CATS)+'</select></label></div>'+
      '<div class="grid2"><label for="pt">Orientation<select id="pt"><option value="comp">Compétition</option><option value="loisir">Loisir</option></select></label><div></div></div>'+
      '<button class="btn" type="submit">Ajouter</button>'+
    '</form></div>'+
    '<div class="box"><h3>Rechercher un joueur</h3>'+
      '<input id="adminPlayerSearch" type="search" placeholder="Nom, prénom ou catégorie (ex. U12)..." value="'+esc(secPlayer.q||'')+'" autocomplete="off">'+
    '</div>'+
    '<div class="box"><h3>Joueurs Compétition ('+compList.length+')</h3><div class="list">'+(compRows||'<p class="st">Aucun joueur trouvé.</p>')+'</div></div>'+
    '<div class="box"><h3>Joueurs Loisir ('+loisirList.length+')</h3><div class="list">'+(loisirRows||'<p class="st">Aucun joueur trouvé.</p>')+'</div></div>';
}
function secMatch(){
  var c=secMatch.cat||'U12', L=inCat(c,'comp');
  var g=secMatch.grade||'g3', st=secMatch.stage||'Demi-finale';
  var recent=S.matches.slice(-15).reverse();
  var bOpts=playerOpts([c])+'<option value="__ext__">Autre (joueur externe)</option>';
  $('#secOut').innerHTML='<div class="box"><h3>Enregistrer un match</h3><form id="addM" novalidate><div class="grid2"><label for="mc">Catégorie<select id="mc">'+catOpts(CATS,c)+'</select></label><label for="md">Date<input id="md" type="date" value="'+today()+'"></label></div>'+
   '<div class="grid2"><label for="ma">Joueur A (club)<select id="ma">'+playerOpts([c])+'</select></label><label for="mb">Joueur B<select id="mb">'+bOpts+'</select></label></div>'+
   '<div id="extWrap" style="display:none;margin-bottom:10px"><label for="extName">Nom de l\'adversaire externe<input id="extName" placeholder="Ex. Karim Benali (Club Oran)" autocomplete="off"></label></div>'+
   '<div class="grid2"><label for="mg">Grade / Type<select id="mg">'+
     '<option value="poule"'+(g==='poule'?' selected':'')+'>Poule</option>'+
     '<option value="g1"'+(g==='g1'?' selected':'')+'>Grade 1</option>'+
     '<option value="g2"'+(g==='g2'?' selected':'')+'>Grade 2</option>'+
     '<option value="g3"'+(g==='g3'?' selected':'')+'>Grade 3</option>'+
     '<option value="g4"'+(g==='g4'?' selected':'')+'>Grade 4</option>'+
   '</select></label><label id="mrWrap" for="mr" style="'+(g==='poule'?'display:none':'')+'">Tour / Résultat<select id="mr">'+stageOpts(g,st)+'</select></label></div>'+
   '<div class="grid2"><label for="ms">Score (ex. 6-4 3-6 10-7)<input id="ms" autocomplete="off"></label><label for="mw">Vainqueur<select id="mw"><option value="a">Joueur A</option><option value="b">Joueur B</option></select></label></div><button class="btn" type="submit">Enregistrer le match</button></form></div>'+
   '<div class="box"><h3>Derniers matchs</h3><div class="list">'+(recent.length?recent.map(matchItem).join(''):'<p class="st">Aucun match.</p>')+'</div></div>';
  var b=$('#mb');if(L.length>1)b.selectedIndex=1;
}
function matchSideLabel(m,side){
  var id=side==='a'?m.a:m.b;
  var ext=side==='a'?m.aName:m.bName;
  if(id)return pname(id);
  return ext?(ext+' (externe)'):'Externe';
}
function matchItem(m){
  var wLabel=m.w==='a'?matchSideLabel(m,'a'):matchSideLabel(m,'b');
  var lLabel=m.w==='a'?matchSideLabel(m,'b'):matchSideLabel(m,'a');
  var tag=m.grade==='poule'||m.poule?'poule':((m.grade||'').toUpperCase()+(m.stage?' · '+m.stage:''));
  return '<div class="item"><span><b style="color:var(--yellow)">'+esc(wLabel)+'</b> bat '+esc(lLabel)+' <small>'+esc(m.score)+' · '+m.cat+(tag?' · '+esc(tag):'')+' · '+esc(m.d)+'</small></span><button class="btn danger sm" data-delm="'+esc(m.id)+'">Annuler</button></div>';
}
function recMatch(cat,a,b,score,w,poule,d,extName,grade,stage){
  var isExt=(b==='__ext__');
  var A=pget(a);
  var B=isExt?null:pget(b);
  if(!A)return 'Choisissez le joueur A du club.';
  if(!isExt&&!B)return 'Choisissez le joueur B ou un joueur externe.';
  if(!isExt&&a===b)return 'Choisissez deux joueurs différents.';
  var cleanExt=String(extName||'').trim();
  if(isExt&&!cleanExt)return 'Saisissez le nom de l\'adversaire externe.';

  var g=grade||(poule?'poule':'g3');
  var isPoule=(g==='poule');
  var m={
    id:uid(),d:d||today(),cat:cat,
    a:a,b:isExt?null:b,
    aName:'',bName:isExt?cleanExt:'',
    score:score||'-',w:w,poule:isPoule,
    grade:g,stage:isPoule?'':(stage||''),
    pa:0,pb:0
  };
  A.played++;
  if(B)B.played++;

  var W=w==='a'?A:B, L=w==='a'?B:A;
  if(W)W.wins++;
  if(L)L.losses++;

  if(isPoule){
    var pw=S.ladders.poule.win, pl=S.ladders.poule.loss;
    if(W)addPts(W,pw,'Poule : victoire',m.id);
    if(L)addPts(L,pl,'Poule : défaite',m.id);
    m.pa=(w==='a'?pw:pl);
    m.pb=(w==='a'?pl:pw);
  }else{
    var gp=gradePts(g,m.stage);
    if(W&&gp)addPts(W,gp,(g.toUpperCase()+' : '+m.stage),m.id);
  }
  S.matches.push(m);commit();return '';
}
function delMatch(id){
  var i=S.matches.findIndex(function(m){return m.id===id});if(i<0)return;var m=S.matches[i];
  var A=m.a?pget(m.a):null, B=m.b?pget(m.b):null;
  [A,B].forEach(function(p){if(!p)return;p.played=Math.max(0,p.played-1);
    var won=(p===A&&m.w==='a')||(p===B&&m.w==='b');if(won)p.wins=Math.max(0,p.wins-1);else p.losses=Math.max(0,p.losses-1);
    p.log=p.log.filter(function(e){if(e.m===id){p.pts-=e.p;return false}return true})});
  S.matches.splice(i,1);commit();
}
function secBareme(){
  var k='g'+ladTab; if(!draft||draft.k!==k)draft={k:k,rows:JSON.parse(JSON.stringify(S.ladders[k]))};
  var saved=S.ladders[k];
  $('#secOut').innerHTML='<div class="box"><h3>Barème des points</h3><div class="tabs">'+[1,2,3,4].map(function(n){return '<button data-tab="'+n+'" aria-pressed="'+(n===ladTab)+'">Grade '+n+'</button>'}).join('')+'</div>'+
   '<div id="rows">'+draft.rows.map(function(r,i){return '<div class="row"><input data-ri="'+i+'" data-f="l" value="'+esc(r.l)+'" aria-label="Résultat"><input class="n" data-ri="'+i+'" data-f="p" type="number" value="'+esc(r.p)+'" aria-label="Points"><button class="btn danger sm" data-delrow="'+i+'" aria-label="Supprimer la ligne">×</button></div>'}).join('')+'</div>'+
   '<div class="row"><button class="btn ghost sm" data-addrow>+ Ajouter une ligne</button><button class="btn sm" data-saverows>Enregistrer le barème</button></div></div>'+
   '<div class="box"><h3>Attribuer des points (Grade '+ladTab+')</h3><form id="givePts" novalidate><div class="grid2"><label for="gp">Joueur<select id="gp">'+playerOpts(CATS)+'</select></label><label for="gr">Résultat obtenu<select id="gr">'+saved.map(function(r,i){return '<option value="'+i+'">'+esc(r.l)+' ('+r.p+' pts)</option>'}).join('')+'</select></label><label for="gn">Points à ajouter<input id="gn" type="number" value="'+(saved[0]?saved[0].p:0)+'"></label></div><button class="btn" type="submit">Ajouter les points</button></form></div>';
}
function secPoules(){
  var c=secPoules.cat||'U10', P=S.ladders.poule;
  var bOpts=playerOpts([c])+'<option value="__ext__">Autre (joueur externe)</option>';
  $('#secOut').innerHTML='<div class="box"><h3>Barème des poules (U8, U9, U10)</h3><form id="poulesF" novalidate><div class="grid2"><label for="pwin">Points par victoire<input id="pwin" type="number" value="'+P.win+'"></label><label for="plos">Points par défaite<input id="plos" type="number" value="'+P.loss+'"></label></div><button class="btn" type="submit">Enregistrer</button></form></div>'+
  '<div class="box"><h3>Match de poule</h3><form id="addPM" novalidate><div class="grid2"><label for="pmc">Catégorie<select id="pmc">'+catOpts(POULE,c)+'</select></label><label for="pmd">Date<input id="pmd" type="date" value="'+today()+'"></label></div><div class="grid2"><label for="pma">Joueur A (club)<select id="pma">'+playerOpts([c])+'</select></label><label for="pmb">Joueur B<select id="pmb">'+bOpts+'</select></label></div><div id="pextWrap" style="display:none;margin-bottom:10px"><label for="pextName">Nom de l\'adversaire externe<input id="pextName" placeholder="Ex. Karim Benali (Club Oran)" autocomplete="off"></label></div><div class="grid2"><label for="pms">Score<input id="pms" autocomplete="off"></label><label for="pmw">Vainqueur<select id="pmw"><option value="a">Joueur A</option><option value="b">Joueur B</option></select></label></div><button class="btn" type="submit">Enregistrer et calculer les points</button></form></div>'+
  '<div class="box"><h3>Ajouter des points à la main</h3><form id="pmanual" novalidate><div class="grid2"><label for="mp">Joueur<select id="mp">'+playerOpts(POULE)+'</select></label><label for="mn">Points<input id="mn" type="number" value="0"></label></div><button class="btn" type="submit">Ajouter</button></form></div>';
  var b=$('#pmb');if(inCat(c,'comp').length>1)b.selectedIndex=1;
}
function secMedias(){
  var c=secMedias.cat||'U10', m=S.media[c]||{photos:[],videos:[]};
  $('#secOut').innerHTML=
    '<div class="box"><h3>Ajouter photo / vidéo</h3><form id="addMedia" novalidate>'+
      '<div class="grid2"><label for="mcCat">Catégorie<select id="mcCat">'+catOpts(MEDIA_CATS,c)+'</select></label><label for="mcType">Type<select id="mcType"><option value="photos">Photo</option><option value="videos">Vidéo</option></select></label></div>'+
      '<div class="grid2"><label for="mcSrc">Lien / chemin (ex. media/u10-2.jpg)<input id="mcSrc" required></label><label for="mcCap">Légende<input id="mcCap" placeholder="Ex. Tournoi Oran"></label></div>'+
      '<button class="btn" type="submit">Ajouter</button>'+
    '</form></div>'+
    '<div class="box"><h3>Photos ('+m.photos.length+')</h3><div class="list">'+(m.photos.map(function(p,i){return '<div class="item"><span>'+esc(p.caption||p.src)+' <small>'+esc(p.src)+'</small></span><button class="btn danger sm" data-delmedia="'+c+'|photos|'+i+'">Supprimer</button></div>'}).join('')||'<p class="st">Aucune photo.</p>')+'</div>'+
    '<h3 class="mt">Vidéos ('+m.videos.length+')</h3><div class="list">'+(m.videos.map(function(v,i){return '<div class="item"><span>'+esc(v.caption||v.src)+' <small>'+esc(v.src)+'</small></span><button class="btn danger sm" data-delmedia="'+c+'|videos|'+i+'">Supprimer</button></div>'}).join('')||'<p class="st">Aucune vidéo.</p>')+'</div></div>';
}
function secInscrits(){
  $('#secOut').innerHTML='<div class="box"><h3>Inscriptions reçues ('+S.registrations.length+')</h3><div class="list">'+
    (S.registrations.length ? S.registrations.slice().reverse().map(function(r){
      return '<div class="item"><span><b style="color:var(--yellow)">'+esc(r.nom+' '+r.prenom)+'</b> <small>'+esc(r.cat)+' · '+esc(r.age)+' ans · Tél: '+esc(r.phone)+(r.note?' · '+esc(r.note):'')+' · '+esc(r.date)+'</small></span>'+
        '<span><button class="btn sm" data-approve="'+esc(r.id)+'|comp">→ Compétition</button> '+
        '<button class="btn ghost sm" data-approve="'+esc(r.id)+'|loisir">→ Loisir</button> '+
        '<button class="btn danger sm" data-delreg="'+esc(r.id)+'">Supprimer</button></span></div>';
    }).join('') : '<p class="st">Aucune inscription pour le moment.</p>')+
  '</div></div>';
}

/* ---------- événements ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,a');if(!t)return;
  if(t.dataset.openhomecard!==undefined){
    var card=HOME_CARDS[+t.dataset.openhomecard];
    if(!card)return;
    if(card.mode==='loisir'){openMediaModal('loisir');return}
    if(card.mode==='trophee'){openMediaModal('trophee');return}
    openMediaModal(card.mapCats[0]||'U10');
  }
  else if('goloisir' in t.dataset){playerMode='loisir';curCat=curCat||'U18';closeMediaModal();location.hash='#joueurs';renderPlayers()}
  else if(t.dataset.openmedia)openMediaModal(t.dataset.openmedia);
  else if('closemedia' in t.dataset)closeMediaModal();
  else if(t.dataset.goclas){curCat=t.dataset.goclas;playerMode='comp';closeMediaModal();location.hash='#joueurs';renderPlayers()}
  else if(t.dataset.cat){curCat=t.dataset.cat;renderPlayers()}
  else if(t.dataset.pmode){playerMode=t.dataset.pmode==='loisir'?'loisir':'comp';renderPlayers()}
  else if(t.dataset.lvl)openLevel(t.dataset.lvl);
  else if(t.dataset.editp)openEditPlayer(t.dataset.editp);
  else if('close' in t.dataset)closeModal();
  else if(t.dataset.sec){sec=t.dataset.sec;draft=null;renderAdmin()}
  else if('logout' in t.dataset){admin=false;try{sessionStorage.removeItem('c2k-admin')}catch(x){}renderAdmin()}
  else if(t.dataset.promote){
    var pl=pget(t.dataset.promote);
    if(pl){pl.type='comp';commit();secPlayer();toast(pl.name+' passé en Compétition.')}
  }
  else if(t.dataset.delp){
    if(t.dataset.arm===t.dataset.delp){S.players=S.players.filter(function(p){return p.id!==t.dataset.delp});S.matches=S.matches.filter(function(m){return m.a!==t.dataset.delp&&m.b!==t.dataset.delp});commit();renderAdmin();toast('Joueur supprimé.')}
    else{t.dataset.arm=t.dataset.delp;t.textContent='Confirmer ?'}
  }
  else if(t.dataset.delm){delMatch(t.dataset.delm);renderAdmin();toast('Match annulé.')}
  else if(t.dataset.tab){ladTab=+t.dataset.tab;draft=null;renderAdmin()}
  else if(t.dataset.delrow!==undefined){draft.rows.splice(+t.dataset.delrow,1);secBareme()}
  else if('addrow' in t.dataset){draft.rows.push({l:'',p:0});secBareme()}
  else if('saverows' in t.dataset){
    var rows=draft.rows.filter(function(r){return String(r.l).trim()}).map(function(r){return {l:String(r.l).trim(),p:+r.p||0}});
    S.ladders[draft.k]=rows;draft=null;commit();secBareme();toast('Barème enregistré.')}
  else if(t.dataset.delmedia){
    var parts=t.dataset.delmedia.split('|');
    S.media[parts[0]][parts[1]].splice(+parts[2],1);
    commit();secMedias();toast('Élément supprimé.');
  }
  else if(t.dataset.approve){
    var ap=t.dataset.approve.split('|');
    var regId=ap[0], mode=ap[1]==='loisir'?'loisir':'comp';
    var reg=S.registrations.filter(function(r){return r.id===regId})[0];
    if(reg){
      S.players.push({id:uid(),name:reg.nom+' '+reg.prenom,cat:reg.cat,type:mode,pts:0,played:0,wins:0,losses:0,log:[]});
      S.registrations=S.registrations.filter(function(r){return r.id!==reg.id});
      commit();renderAdmin();
      toast(mode==='comp'?'Joueur orienté vers Compétition.':'Joueur orienté vers Loisir.');
    }
  }
  else if(t.dataset.delreg){
    S.registrations=S.registrations.filter(function(r){return r.id!==t.dataset.delreg});
    commit();renderAdmin();toast('Inscription supprimée.');
  }
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeModal();closeMediaModal()}});
$('#modal').addEventListener('click',function(e){if(e.target.id==='modal')closeModal()});
$('#mediaModal').addEventListener('click',function(e){if(e.target.id==='mediaModal')closeMediaModal()});

document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='adminPlayerSearch'){
    secPlayer.q=t.value;
    var pos=t.selectionStart;
    secPlayer();
    var inp=$('#adminPlayerSearch');
    if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch(x){}}
  }
  else if(t.dataset&&t.dataset.ri!==undefined&&draft){draft.rows[+t.dataset.ri][t.dataset.f]=t.value}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='mc'){secMatch.cat=t.value;secMatch()}
  else if(t.id==='mb'){var w=$('#extWrap');if(w)w.style.display=(t.value==='__ext__')?'block':'none'}
  else if(t.id==='mg'){
    secMatch.grade=t.value;
    var sel=$('#mr'), wrap=$('#mrWrap');
    if(t.value==='poule'){if(wrap)wrap.style.display='none'}
    else{if(wrap)wrap.style.display='';if(sel)sel.innerHTML=stageOpts(t.value,secMatch.stage)}
  }
  else if(t.id==='mr'){secMatch.stage=t.value}
  else if(t.id==='pmc'){secPoules.cat=t.value;secPoules()}
  else if(t.id==='pmb'){var pw=$('#pextWrap');if(pw)pw.style.display=(t.value==='__ext__')?'block':'none'}
  else if(t.id==='mcCat'){secMedias.cat=t.value;secMedias()}
  else if(t.id==='gr'){var r=S.ladders['g'+ladTab][+t.value];if(r)$('#gn').value=r.p}
});
document.addEventListener('submit',function(e){
  e.preventDefault();var id=e.target.id;
  if(id==='loginF'){
    if($('#pw').value===PASS){admin=true;try{sessionStorage.setItem('c2k-admin','1')}catch(x){}renderAdmin()}
    else{$('#loginErr').textContent='Mot de passe incorrect.'}
  }
  else if(id==='inscForm'){
    var nom=$('#inNom').value.trim(),
        prenom=$('#inPrenom').value.trim(),
        age=+$('#inAge').value,
        cat=$('#inCat').value,
        phone=$('#inPhone').value.trim(),
        parent=$('#inParent').value.trim(),
        note=$('#inNote').value.trim();

    if(!nom||!prenom||!age||!phone){
      $('#inscErr').textContent='Veuillez remplir nom, prénom, âge et téléphone.';
      return;
    }
    $('#inscErr').textContent='';

    // 1. يسجّل محلياً في الإدارة
    S.registrations.push({
      id:uid(), date:today(), nom:nom, prenom:prenom,
      age:age, cat:cat, phone:phone, parent:parent, note:note
    });
    commit();

    // 2. يجهّز رسالة WhatsApp ويفتحها
    var msg =
      'Bonjour COST2000, nouvelle inscription (à orienter) :\n' +
      'Enfant : ' + nom + ' ' + prenom + ' (' + age + ' ans)\n' +
      'Catégorie : ' + cat + '\n' +
      'Téléphone : ' + phone +
      (parent ? '\nParent : ' + parent : '') +
      (note ? '\nNote : ' + note : '');

    var waUrl = 'https://wa.me/' + WHATSAPP_PHONE + '?text=' + encodeURIComponent(msg);
    window.open(waUrl, '_blank', 'noopener');

    e.target.reset();
    toast('Inscription enregistrée et WhatsApp ouvert !');
  }
  else if(id==='editPForm'){
    var pid=e.target.dataset.pid;
    var pl=pget(pid);if(!pl)return;
    var newName=$('#epName').value.trim();
    if(!newName){toast('Saisissez le nom du joueur.');return}
    var oldPts=+pl.pts||0;
    var newPts=num($('#epPts').value);
    if(isNaN(newPts))newPts=oldPts;
    pl.name=newName;
    pl.cat=$('#epCat').value;
    pl.type=$('#epType').value==='loisir'?'loisir':'comp';
    if(newPts!==oldPts){
      var diff=newPts-oldPts;
      pl.pts=newPts;
      pl.log.push({d:today(),p:diff,note:'Modification manuelle',m:null});
    }
    commit();
    closeModal();
    if(sec==='joueur')secPlayer();
    if(route==='joueurs')renderPlayers();
    toast('Joueur modifié.');
  }
  else if(id==='addP'){
    var n=$('#pn').value.trim();if(!n){toast('Saisissez le nom du joueur.');return}
    var pt=$('#pt')?$('#pt').value:'comp';
    S.players.push({id:uid(),name:n,cat:$('#pc').value,type:pt,pts:0,played:0,wins:0,losses:0,log:[]});commit();secPlayer();toast('Joueur ajouté.');
  }
  else if(id==='addM'){
    var extN=$('#extName')?$('#extName').value:'';
    var mg=$('#mg')?$('#mg').value:'g3';
    var mr=$('#mr')?$('#mr').value:'';
    var er=recMatch($('#mc').value,$('#ma').value,$('#mb').value,$('#ms').value.trim(),$('#mw').value,mg==='poule',$('#md').value,extN,mg,mr);
    if(er)toast(er);else{secMatch();toast('Match enregistré.')}
  }
  else if(id==='givePts'){
    var p=pget($('#gp').value),n=num($('#gn').value);if(!p||isNaN(n)){toast('Choisissez un joueur et des points valides.');return}
    var r=S.ladders['g'+ladTab][+$('#gr').value];
    addPts(p,n,'Grade '+ladTab+(r?' : '+r.l:''));commit();toast('Points ajoutés.');
  }
  else if(id==='poulesF'){
    S.ladders.poule={win:num($('#pwin').value)||0,loss:num($('#plos').value)||0};commit();toast('Barème des poules enregistré.');
  }
  else if(id==='addPM'){
    var pextN=$('#pextName')?$('#pextName').value:'';
    var er2=recMatch($('#pmc').value,$('#pma').value,$('#pmb').value,$('#pms').value.trim(),$('#pmw').value,true,$('#pmd').value,pextN,'poule','');
    if(er2)toast(er2);else{secPoules();toast('Match de poule enregistré.')}
  }
  else if(id==='pmanual'){
    var p2=pget($('#mp').value),n2=num($('#mn').value);if(!p2||isNaN(n2)){toast('Points invalides.');return}
    addPts(p2,n2,'Ajout manuel poule');commit();toast('Points ajoutés.');
  }
  else if(id==='addMedia'){
    var cat=$('#mcCat').value, type=$('#mcType').value, src=$('#mcSrc').value.trim(), cap=$('#mcCap').value.trim();
    if(!src){toast('Entrez un lien ou chemin.');return}
    S.media[cat][type].push({src:src,caption:cap});commit();secMedias();toast('Média ajouté.');
  }
});

show();
})();