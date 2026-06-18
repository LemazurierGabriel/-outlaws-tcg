/* ========================= OUTLAWS TCG — App ========================= */
const AXES = [
  { key:"danger",      label:"Dangerosité",    ico:"💀", color:"#ff3d6e" },
  { key:"fame",        label:"Gloire",         ico:"⭐", color:"#f5b50a" },
  { key:"money",       label:"Argent",         ico:"💰", color:"#3ddc84" },
  { key:"crime",       label:"Criminalité",    ico:"🔫", color:"#a855f7" },
  { key:"recognition", label:"Reconnaissance", ico:"📰", color:"#3da9fc" },
];

const STORE_KEY   = "outlaws_owned_v1";
const BANK_KEY    = "outlaws_bank_v1";
const CASH_KEY    = "outlaws_cash_v1";
const PROFILE_KEY = "outlaws_profile_v1";
const PROG_KEY    = "outlaws_prog_v1";

/* ---- progression (succès, compteurs, boosters débloqués) ---- */
let prog = (()=>{ try{ const p=JSON.parse(localStorage.getItem(PROG_KEY)); if(p&&typeof p==="object") return Object.assign({claimed:[],unlocked:[],packsOpened:0,totalEarned:0},p); }catch(e){} return {claimed:[],unlocked:[],packsOpened:0,totalEarned:0}; })();
function saveProg(){ localStorage.setItem(PROG_KEY, JSON.stringify(prog)); cloudSync(); }

/* =====================================================================
   BONUS QUOTIDIEN — série de connexion (streak) sur un cycle de 7 jours.
   Jour 7 : gros bonus + 1 booster gratuit. Rater un jour remet la série
   à 1. La série alimente aussi le succès « Fidèle au poste ».
   ===================================================================== */
const DAILY_REWARDS=[100,150,200,250,300,400,600]; // J1..J7
function todayStr(){ return new Date().toISOString().slice(0,10); }
function yesterdayStr(){ return new Date(Date.now()-864e5).toISOString().slice(0,10); }
/* streak qui sera atteint si on réclame aujourd'hui */
function nextStreak(){
  const d=prog.daily||{last:null,streak:0};
  return (d.last===yesterdayStr()) ? d.streak+1 : 1;
}
function checkDaily(){
  if(!profile) return;
  const d=prog.daily||{last:null};
  if(d.last===todayStr()) return;   // déjà réclamé aujourd'hui
  showDaily();
}
function showDaily(){
  const m=document.getElementById("dailyModal");
  const c=document.getElementById("dailyCard");
  const ns=nextStreak();
  const idx=(ns-1)%7;               // position dans le cycle hebdo
  const days=DAILY_REWARDS.map((r,i)=>{
    const cls = i<idx ? "done" : i===idx ? "today" : "";
    return `<div class="dd ${cls}">
      <span class="dd-day">J${i+1}</span>
      <span class="dd-ico">${i===6?"📦":"💵"}</span>
      <span class="dd-amt">${i===6? "+"+fmtCash(r) : "+"+fmtCash(r)}</span>
    </div>`;
  }).join("");
  c.innerHTML=`
    <div class="daily-wrap">
      <div class="daily-head">
        <span class="daily-gift">🎁</span>
        <h2>BONUS QUOTIDIEN</h2>
        <p>Série en cours : <b>${ns} jour${ns>1?"s":""}</b> — reviens chaque jour,
        le 7ᵉ jour offre un gros bonus <b>+ 1 booster</b>.</p>
      </div>
      <div class="daily-track">${days}</div>
      <button class="ob-cta" id="dailyClaim">RÉCUPÉRER +${fmtCash(DAILY_REWARDS[idx])} 💵${idx===6?" + 📦":""}</button>
      <button class="ob-import" id="dailySkip">Plus tard</button>
    </div>`;
  m.classList.remove("hidden");
  c.querySelector("#dailyClaim").onclick=claimDaily;
  c.querySelector("#dailySkip").onclick=()=>m.classList.add("hidden");
}
function claimDaily(){
  const t=todayStr();
  const d=prog.daily||{last:null,streak:0};
  if(d.last===t) return;
  d.streak=nextStreak(); d.last=t; prog.daily=d; saveProg();
  const idx=(d.streak-1)%7;
  addCash(DAILY_REWARDS[idx]);
  let extra="";
  if(idx===6){ bank.packs=Math.min(MAX_PACKS+1,bank.packs+1); saveBank(); extra=" + 📦 booster"; }
  if(navigator.vibrate) navigator.vibrate([15,30,40]);
  document.getElementById("dailyModal").classList.add("hidden");
  toast("🎁 +"+fmtCash(DAILY_REWARDS[idx])+" 💵"+extra+" — série de "+d.streak+" jour"+(d.streak>1?"s":""));
  updateAwardsBadge();
}

/* ---- synchronisation cloud (no-op si non connecté / mode local) ---- */
function currentState(){ return { v:1, profile, owned:[...owned], cash, bank, prog }; }
function cloudSync(){ if(window.Cloud && Cloud.enabled && Cloud.getUser()) Cloud.save(currentState()); }
function cloudActive(){ return !!(window.Cloud && Cloud.enabled); }

/* ---- état : cartes possédées ---- */
let owned = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]"));
function saveOwned(){ localStorage.setItem(STORE_KEY, JSON.stringify([...owned])); cloudSync(); }

/* =====================================================================
   ÉCONOMIE DE BOOSTERS — on ne peut plus ouvrir à l'infini.
   On dispose d'un stock limité de boosters qui se régénèrent dans le
   temps : +1 booster toutes les REGEN_MS, plafonné à MAX_PACKS.
   ===================================================================== */
const MAX_PACKS = 5;                       // réserve maximale
const REGEN_MS  = 4 * 60 * 60 * 1000;      // 1 booster toutes les 4 h
const START_PACKS = 3;                     // stock de départ

let bank = loadBank();
function loadBank(){
  let b;
  try { b = JSON.parse(localStorage.getItem(BANK_KEY)); } catch(e){ b = null; }
  if(!b || typeof b.packs!=="number") b = { packs: START_PACKS, last: Date.now() };
  return b;
}
function saveBank(){ localStorage.setItem(BANK_KEY, JSON.stringify(bank)); cloudSync(); }

/* applique la régénération écoulée depuis la dernière visite */
function regen(){
  if(bank.packs >= MAX_PACKS){ bank.last = Date.now(); saveBank(); return; }
  const elapsed = Date.now() - bank.last;
  if(elapsed <= 0) return;
  const gained = Math.floor(elapsed / REGEN_MS);
  if(gained > 0){
    bank.packs = Math.min(MAX_PACKS, bank.packs + gained);
    bank.last += gained * REGEN_MS;          // on conserve le reste du temps
    if(bank.packs >= MAX_PACKS) bank.last = Date.now();
    saveBank();
  }
}
/* ms avant le prochain booster (0 si réserve pleine) */
function msToNext(){
  if(bank.packs >= MAX_PACKS) return 0;
  return Math.max(0, REGEN_MS - (Date.now() - bank.last));
}
function fmtTime(ms){
  const s=Math.ceil(ms/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60;
  const p=n=>String(n).padStart(2,"0");
  return h>0 ? `${p(h)}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`;
}

/* =====================================================================
   MONNAIE — « argent sale » 💵
   On en gagne en ouvrant des packs : bonus de découverte par nouvelle
   carte + conversion des DOUBLONS (cartes déjà possédées). On peut le
   dépenser pour acheter un booster instantané.
   ===================================================================== */
/* ---- ÉQUILIBRAGE ÉCONOMIQUE v2 --------------------------------------
   Resserré : on gagne nettement moins qu'avant, les succès deviennent
   une source de revenu importante.
   - PAYOUT (revente/doublon) : gain moyen d'un pack de doublons ≈ 220
     (mesuré par simulation) — un booster acheté (750) coûte ~3,4 packs
     de revente : l'argent reste rare et précieux.
   - Nouvelle carte : bonus de découverte = 50 % du payout.
   - CARD_PRICE (achat ciblé) inchangé → relativement bien plus cher.
   - PREMIUM_COST = 2000 → Légendaire garantie (gros investissement).   */
const START_CASH = 300;
const BUY_COST   = 750;                                   // prix d'un booster payant
const PAYOUT = { common:15, rare:40, epic:90, legendary:200, mythic:400 };     // revente / doublon
const CARD_PRICE = { common:300, rare:750, epic:1500, legendary:3000, mythic:6000 }; // achat ciblé
const PREMIUM_COST = 2000;                               // booster premium (Légendaire garantie)
const fmtCash = n => n.toLocaleString("fr-FR");
function cardPrice(card){ return CARD_PRICE[cardRarity(card).key]||250; }

let cash = (()=>{ const v=parseInt(localStorage.getItem(CASH_KEY),10); return Number.isFinite(v)?v:START_CASH; })();
function saveCash(){ localStorage.setItem(CASH_KEY, String(cash)); cloudSync(); }
function addCash(n){
  cash=Math.max(0,cash+n); saveCash(); renderCash(true);
  if(n>0){ prog.totalEarned+=n; localStorage.setItem(PROG_KEY, JSON.stringify(prog)); updateAwardsBadge(); }
}
function renderCash(bump){
  const el=document.getElementById("cashBalance"); if(!el) return;
  el.textContent=fmtCash(cash);
  if(bump){ const chip=document.getElementById("cashChip"); chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
  // états des boutons d'achat
  const can = cash>=BUY_COST && bank.packs<MAX_PACKS;
  const b1=document.getElementById("buyBtn"), b2=document.getElementById("buyBtnBig");
  if(b1){ b1.disabled=!can; document.getElementById("buyCost").textContent=fmtCash(BUY_COST); }
  if(b2){ b2.disabled=!can; document.getElementById("buyCostBig").textContent=fmtCash(BUY_COST); }
}
/* achète un booster avec de l'argent sale */
function buyPack(){
  if(cash<BUY_COST || bank.packs>=MAX_PACKS) return;
  cash-=BUY_COST; saveCash();
  if(bank.packs===0) bank.last=Date.now();   // relance le timer proprement
  bank.packs=Math.min(MAX_PACKS,bank.packs+1); saveBank();
  renderCash(true);
  setupPack();                                // réaffiche le pack prêt à ouvrir
}

/* =====================================================================
   MARCHÉ NOIR — autres usages de l'argent :
   1) achat ciblé d'une carte manquante (recrutement direct)
   2) booster premium "Dossier Confidentiel" à rareté garantie (≥ Épique)
   ===================================================================== */
function buyCard(id){
  const card=CARDS.find(c=>c.id===id);
  if(!card || owned.has(id)) return;
  const price=cardPrice(card);
  if(cash<price) return;
  cash-=price; saveCash();
  owned.add(id); saveOwned();
  renderCash(true); renderGrid(); renderFamilies();
  renderMarket();                                  // met à jour la liste
  flashRecruit(card);                              // petit feedback visuel
}

/* tirage premium : garantit (100%) au moins une carte Légendaire ou mieux */
function premiumPull(){
  const pull=pullPack();
  if(!pull.some(c=>cardRarity(c).score>=450)){
    // aucune Légendaire+ : on remplace la plus faible par une Légendaire+ tirée au sort
    const pool=CARDS.filter(c=>cardRarity(c).score>=450);
    const inject=pool[Math.floor(Math.random()*pool.length)];
    if(inject){
      const ids=pull.map(c=>c.id);
      // évite un doublon dans le pack si possible
      let pick=inject, guard=0;
      while(ids.includes(pick.id) && guard++<20) pick=pool[Math.floor(Math.random()*pool.length)];
      // position de la carte la plus faible
      let lo=0; for(let i=1;i<pull.length;i++) if(cardRarity(pull[i]).score<cardRarity(pull[lo]).score) lo=i;
      pull[lo]=pick;
    }
  }
  // on garde la meilleure carte pour la fin (montée en tension)
  pull.sort((a,b)=>cardRarity(a).score-cardRarity(b).score);
  return pull;
}
function buyPremium(){
  if(cash<PREMIUM_COST) return;
  cash-=PREMIUM_COST; saveCash(); renderCash(true);
  prog.packsOpened++; saveProg();
  switchView("pack");                              // on bascule sur l'écran d'ouverture
  document.getElementById("packStage").classList.add("hidden");
  startReveal(premiumPull());                      // ouverture immédiate, sans toucher au stock
}

/* bandeau "recruté !" lors d'un achat ciblé */
function flashRecruit(card){
  const r=cardRarity(card);
  const t=document.createElement("div");
  t.className="recruit-toast"; t.style.setProperty("--c",r.color);
  t.innerHTML=`<b>${card.name}</b> recruté·e !<span style="color:${r.color}">${r.label}</span>`;
  document.body.appendChild(t);
  if(navigator.vibrate) navigator.vibrate(20);
  setTimeout(()=>t.classList.add("show"),10);
  setTimeout(()=>{ t.classList.remove("show"); setTimeout(()=>t.remove(),300); },1600);
}

/* ===================== VIEW: MARCHÉ NOIR =====================
   Offres du jour : une petite sélection ALÉATOIRE de cartes manquantes,
   renouvelée chaque jour. Un rafraîchissement payant (cher) permet de
   re-tirer la sélection immédiatement. */
const MARKET_SIZE  = 4;
const REROLL_COST  = 500;
function rollMarket(){
  const missing=CARDS.filter(c=>!owned.has(c.id)).map(c=>c.id);
  for(let i=missing.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [missing[i],missing[j]]=[missing[j],missing[i]]; }
  return missing.slice(0,MARKET_SIZE);
}
function marketOffer(){
  const t=todayStr();
  if(!prog.market || prog.market.date!==t || !Array.isArray(prog.market.ids)){
    prog.market={ date:t, rolls:0, ids:rollMarket() };
    saveProg();
  }
  return prog.market;
}
function rerollMarket(){
  if(cash<REROLL_COST) return;
  cash-=REROLL_COST; saveCash(); renderCash(true);
  prog.market={ date:todayStr(), rolls:(prog.market?.rolls||0)+1, ids:rollMarket() };
  saveProg();
  if(navigator.vibrate) navigator.vibrate(15);
  renderMarket();
  toast("🔄 Offres du jour rafraîchies !");
}
function msToMidnight(){
  const n=new Date(); const m=new Date(n); m.setHours(24,0,0,0);
  return m-n;
}
function renderMarket(){
  const wrap=document.getElementById("marketWrap"); if(!wrap) return;
  const offer=marketOffer();
  const cards=offer.ids.map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  const canPrem = cash>=PREMIUM_COST;
  const canReroll = cash>=REROLL_COST;
  wrap.innerHTML=`
    <div class="mkt-head">
      <h2>🛒 MARCHÉ NOIR</h2>
      <p>Chaque jour, quelques figures de passage sont à recruter. Reviens demain
      pour de nouvelles offres… ou paie pour rafraîchir tout de suite.</p>
    </div>

    <div class="mkt-premium ${canPrem?"":"off"}">
      <div class="mp-glow"></div>
      <div class="mp-body">
        <div class="mp-title">DOSSIER CONFIDENTIEL</div>
        <div class="mp-sub">Booster premium · <b>Légendaire garantie</b> ou mieux</div>
      </div>
      <button class="btn btn-primary mp-buy" id="premiumBuy" ${canPrem?"":"disabled"}>💵 ${fmtCash(PREMIUM_COST)}</button>
    </div>

    <div class="mkt-bar">
      <div class="mkt-timer">⏳ Nouvelles offres dans <b>${fmtTime(msToMidnight())}</b></div>
      <button class="buy-btn" id="rerollBtn" ${canReroll?"":"disabled"}>🔄 <b>${fmtCash(REROLL_COST)}</b></button>
    </div>
    <div class="mkt-grid" id="mktGrid"></div>`;

  const grid=wrap.querySelector("#mktGrid");
  if(cards.length===0){
    grid.innerHTML=`<div class="mkt-empty">🏆 Collection complète — plus personne à recruter !</div>`;
  } else {
    cards.forEach(c=>{
      const price=cardPrice(c); const r=cardRarity(c);
      const isOwned=owned.has(c.id); const afford=cash>=price;
      const item=document.createElement("div"); item.className="mkt-item";
      const card=buildCard(c,{noClick:true});
      item.appendChild(card);
      const buy=document.createElement("button");
      buy.className="mkt-buy"; buy.style.setProperty("--c",r.color);
      if(isOwned){ buy.disabled=true; buy.innerHTML=`<span>✓</span><b>RECRUTÉ</b>`; }
      else { buy.disabled=!afford; buy.innerHTML=`<span>💵 ${fmtCash(price)}</span><b>RECRUTER</b>`; buy.onclick=()=>buyCard(c.id); }
      item.appendChild(buy);
      grid.appendChild(item);
    });
  }
  const pb=wrap.querySelector("#premiumBuy"); if(pb) pb.onclick=buyPremium;
  const rb=wrap.querySelector("#rerollBtn"); if(rb) rb.onclick=rerollMarket;
}

/* ---- fallback image (SVG portrait silhouette) ---- */
function fallbackPhoto(card){
  const r = cardRarity(card);
  const initials = card.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='420'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
      <stop offset='0' stop-color='${r.color}33'/><stop offset='1' stop-color='#0a0a0f'/>
    </linearGradient></defs>
    <rect width='300' height='420' fill='url(#g)'/>
    <circle cx='150' cy='150' r='62' fill='#0a0a0f'/>
    <path d='M150 95a45 45 0 1 0 .1 0zM80 320c0-40 32-66 70-66s70 26 70 66z' fill='${r.color}55'/>
    <text x='150' y='168' font-size='52' fill='${r.color}' text-anchor='middle' font-family='Arial' font-weight='bold'>${initials}</text>
  </svg>`;
  return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
}

/* ---- chargement photo : UNE seule requête, fallback SVG si échec ----
   (on affiche d'abord le fallback puis on bascule sur la vraie photo
    une fois chargée, ce qui évite tout flash et limite les requêtes). */
function loadPhoto(el, card){
  const fb = fallbackPhoto(card);
  el.style.backgroundImage = `url('${fb}')`;
  if(!card.photo) return;
  const img = new Image();
  img.onload = ()=>{ el.style.backgroundImage = `url('${card.photo}')`; };
  img.src = card.photo; // une seule requête réseau
}

/* ---- création d'une mini-carte ---- */
function buildCard(card,{locked=false,isNew=false,noClick=false}={}){
  const r = cardRarity(card);
  const el = document.createElement("div");
  el.className = `card ${r.key}` + (locked?" locked":"") + (isNew?" new-badge":"");
  el.style.setProperty("--c", r.color);
  el.style.setProperty("--glow", r.glow);
  el.innerHTML = `
    <div class="photo"></div>
    <div class="scrim"></div>
    <div class="rar-edge"></div>
    <div class="top"><span class="rar-tag">${r.label}</span><span class="flag">${card.flag}</span></div>
    <div class="lock">🔒</div>
    <div class="meta">
      <div class="alias">${card.alias}</div>
      <div class="name">${card.name}</div>
      <div class="faction">${card.faction}</div>
    </div>
    <div class="score">${r.score}</div>`;
  loadPhoto(el.querySelector(".photo"), card);
  if(!locked && !noClick) el.addEventListener("click", ()=>openModal(card));
  return el;
}

/* ===================== VIEW: COLLECTION ===================== */
let activeFilter = "all";
function renderFilters(){
  const wrap = document.getElementById("filters");
  const filters = [{key:"all",label:"Tout"}, ...RARITY_TIERS.map(t=>({key:t.key,label:t.label}))];
  wrap.innerHTML = "";
  filters.forEach(f=>{
    const b=document.createElement("button");
    b.className="chip"+(activeFilter===f.key?" active":"");
    b.textContent=f.label;
    b.onclick=()=>{activeFilter=f.key;renderFilters();renderGrid();};
    wrap.appendChild(b);
  });
}
function renderGrid(){
  const grid=document.getElementById("grid"); grid.innerHTML="";
  CARDS.filter(c=> activeFilter==="all" || cardRarity(c).key===activeFilter)
       .sort((a,b)=>cardRarity(b).score-cardRarity(a).score)
       .forEach(c=> grid.appendChild(buildCard(c,{locked:!owned.has(c.id)})));
  document.getElementById("collCount").textContent = owned.size;
  document.getElementById("collTotal").textContent = CARDS.length;
  renderProfileHeader(); // rafraîchit le rang (dépend du nb de cartes)
  updateAwardsBadge();   // pastille 🏆 si un succès est réclamable
}

/* ===================== VIEW: FAMILLES ===================== */
function renderFamilies(){
  const wrap=document.getElementById("familiesList"); wrap.innerHTML="";
  Object.entries(FAMILIES).forEach(([key,f])=>{
    const members=CARDS.filter(c=>c.family===key)
                       .sort((a,b)=>cardRarity(b).score-cardRarity(a).score);
    const have=members.filter(c=>owned.has(c.id)).length;
    const el=document.createElement("div");
    el.className="fam"; el.style.setProperty("--fc",f.color);
    el.innerHTML=`
      <div class="fam-head">
        <div class="fam-emblem">${f.emblem}</div>
        <div class="fam-titles"><h3>${f.flag} ${f.name}</h3><small>${f.region}</small></div>
        <div class="fam-meter"><b>${have}/${members.length}</b><small>RECRUTÉS</small></div>
      </div>
      <div class="fam-desc">${f.desc}</div>
      <div class="fam-bar"><i style="width:${members.length?Math.round(have/members.length*100):0}%"></i></div>
      <div class="fam-members"></div>`;
    const mwrap=el.querySelector(".fam-members");
    members.forEach(c=> mwrap.appendChild(buildCard(c,{locked:!owned.has(c.id)})));
    wrap.appendChild(el);
  });
}

/* ===================== VIEW: PACK (façon Pokémon TCG) ===================== */
/* tirage générique : pool de cartes + table de poids par rareté */
function pullFromPool(pool, weights){
  const weighted=[];
  pool.forEach(c=>{
    const w=weights[cardRarity(c).key]||10;
    for(let i=0;i<w;i++) weighted.push(c);
  });
  const pick=()=>weighted[Math.floor(Math.random()*weighted.length)];
  const out=[],seen=new Set();
  while(out.length<5){ const c=pick(); if(!seen.has(c.id)){seen.add(c.id);out.push(c);} if(seen.size>=pool.length) break; }
  while(out.length<5) out.push(pick());
  out.sort((a,b)=>cardRarity(a).score-cardRarity(b).score); // la meilleure en dernier
  return out;
}
const STD_WEIGHTS={common:50,rare:28,epic:14,legendary:6,mythic:2};
function pullPack(){ return pullFromPool(CARDS, STD_WEIGHTS); }

/* =====================================================================
   TYPES DE BOOSTERS — débloqués par les succès.
   - standard : gratuit (stock régénéré)
   - international : payant, cartes hors USA, raretés boostées
   - elite : payant, Épique garantie
   ===================================================================== */
const BOOSTER_TYPES=[
  { id:"standard",      name:"DOSSIER SCELLÉ",        sub:"5 fiches criminelles",          ico:"📦", cost:0 },
  { id:"international", name:"DOSSIER INTERNATIONAL", sub:"Hors USA · raretés boostées",   ico:"🌍", cost:600,  unlockHint:"Succès « Réseau mondial » (25 cartes)" },
  { id:"elite",         name:"DOSSIER ÉLITE",         sub:"Épique garantie ou mieux",      ico:"⭐", cost:1200, unlockHint:"Succès « Les cinq familles » (5 familles complètes)" },
  { id:"noir",          name:"DOSSIER NOIR",          sub:"Légendaire garantie",           ico:"⚫", cost:2500, unlockHint:"Succès « Cartel global » (50 cartes)" },
];
let selectedBooster="standard";
function boosterUnlocked(b){ return !b.unlockHint || prog.unlocked.includes(b.id); }
function pullFor(typeId){
  if(typeId==="international"){
    const pool=CARDS.filter(c=>!c.country.includes("USA"));
    return pullFromPool(pool.length>=5?pool:CARDS, {common:30,rare:34,epic:22,legendary:10,mythic:4});
  }
  if(typeId==="elite") return guaranteePull(410, STD_WEIGHTS);
  if(typeId==="noir")  return guaranteePull(450, {common:20,rare:30,epic:28,legendary:16,mythic:6});
  return pullPack();
}
/* tirage avec garantie : injecte une carte ≥ minScore si absente */
function guaranteePull(minScore, weights){
  const pull=pullFromPool(CARDS, weights);
  if(!pull.some(c=>cardRarity(c).score>=minScore)){
    const pool=CARDS.filter(c=>cardRarity(c).score>=minScore);
    const ids=pull.map(c=>c.id);
    let pick=pool[Math.floor(Math.random()*pool.length)], guard=0;
    while(ids.includes(pick.id)&&guard++<20) pick=pool[Math.floor(Math.random()*pool.length)];
    let lo=0; for(let i=1;i<pull.length;i++) if(cardRarity(pull[i]).score<cardRarity(pull[lo]).score) lo=i;
    pull[lo]=pick;
    pull.sort((a,b)=>cardRarity(a).score-cardRarity(b).score);
  }
  return pull;
}

/* sélecteur de booster au-dessus du pack */
function renderBoosterSel(){
  const wrap=document.getElementById("boosterSel"); if(!wrap) return;
  wrap.innerHTML="";
  BOOSTER_TYPES.forEach(b=>{
    const unlocked=boosterUnlocked(b);
    const el=document.createElement("button");
    el.className="bsel"+(selectedBooster===b.id?" on":"")+(unlocked?"":" locked");
    el.innerHTML=`<span class="bi">${unlocked?b.ico:"🔒"}</span>
      <span class="bn">${b.name.replace("DOSSIER ","")}</span>
      <span class="bc">${b.cost? "💵 "+fmtCash(b.cost) : "GRATUIT"}</span>`;
    el.onclick=()=>{
      if(!unlocked){ toast("🔒 "+b.unlockHint); return; }
      selectedBooster=b.id; setupPack();
    };
    wrap.appendChild(el);
  });
}
/* petit toast générique */
function toast(msg){
  const t=document.createElement("div");
  t.className="recruit-toast"; t.style.setProperty("--c","var(--gold)");
  t.innerHTML=`<b>${msg}</b>`;
  document.body.appendChild(t);
  setTimeout(()=>t.classList.add("show"),10);
  setTimeout(()=>{ t.classList.remove("show"); setTimeout(()=>t.remove(),300); },1900);
}

/* met à jour le compteur + timer, et bascule entre pack / écran vide */
function renderBankUI(){
  regen();
  const stage=document.getElementById("packStage");
  const empty=document.getElementById("packEmpty");
  const bankBar=document.getElementById("packBank");
  const opener=document.getElementById("opener");
  const summary=document.getElementById("summary");
  document.getElementById("bankCount").textContent=bank.packs;
  document.getElementById("bankMax").textContent=MAX_PACKS;
  const next=msToNext();
  const timer=document.getElementById("bankTimer");
  if(bank.packs>=MAX_PACKS){ timer.classList.add("full"); document.getElementById("bankCountdown").textContent="RÉSERVE PLEINE"; timer.firstChild.textContent="Stock maximal "; }
  else { timer.classList.remove("full"); timer.firstChild.textContent="Prochain booster dans "; document.getElementById("bankCountdown").textContent=fmtTime(next); }
  document.getElementById("emptyCountdown").textContent=fmtTime(next);
  // on n'affiche l'écran "vide" que si aucune ouverture n'est en cours
  // (et uniquement pour le booster standard : les payants ignorent le stock)
  const busy = !opener.classList.contains("hidden") || !summary.classList.contains("hidden");
  const stockGated = selectedBooster==="standard";
  if(stockGated && bank.packs<=0 && !busy){ stage.classList.add("hidden"); empty.classList.remove("hidden"); }
  else if(!busy){ empty.classList.add("hidden"); stage.classList.remove("hidden"); }
  bankBar.classList.toggle("hidden", busy); // on masque la banque pendant la révélation
  const sel=document.getElementById("boosterSel"); if(sel) sel.classList.toggle("hidden", busy);
  renderCash(); // met à jour l'état des boutons d'achat (selon cash + stock)
}

/* ticker global : met à jour les comptes à rebours chaque seconde */
function startBankTicker(){
  stopBankTicker();
  setupPack._ticker=setInterval(()=>{
    if(document.getElementById("view-pack").classList.contains("hidden")){ stopBankTicker(); return; }
    const before=bank.packs;
    renderBankUI();
    if(bank.packs>before){ // un booster vient d'être régénéré : on réarme le pack si on était à vide
      if(!document.getElementById("opener").classList.contains("hidden")) return;
      if(!document.getElementById("summary").classList.contains("hidden")) return;
      setupPack();
    }
  },1000);
}
function stopBankTicker(){ if(setupPack._ticker){ clearInterval(setupPack._ticker); setupPack._ticker=null; } }

function setupPack(){
  const stage=document.getElementById("packStage");
  const pack=document.getElementById("pack");
  const opener=document.getElementById("opener");
  const summary=document.getElementById("summary");
  window.__ownedBefore = new Set(owned); // pour les badges NEW du résumé
  opener.classList.add("hidden");
  summary.classList.add("hidden"); summary.innerHTML="";
  pack.classList.remove("tearing","dragging");
  renderBoosterSel();
  renderBankUI();
  startBankTicker();
  const btype=BOOSTER_TYPES.find(b=>b.id===selectedBooster)||BOOSTER_TYPES[0];
  // habillage du pack selon le type choisi
  const bodyH2=pack.querySelector(".pack-body h2"), bodyP=pack.querySelector(".pack-body p");
  if(bodyH2) bodyH2.textContent=btype.name;
  if(bodyP)  bodyP.textContent=btype.cost? btype.sub+" · 💵 "+fmtCash(btype.cost) : btype.sub;
  if(selectedBooster==="standard" && bank.packs<=0) return; // stock vide (standard uniquement)
  stage.classList.remove("hidden");

  const track=document.getElementById("packTrack");
  const thumb=document.getElementById("packThumb");
  const lid=document.getElementById("packLid");
  const tearline=document.getElementById("packTearline");
  const label=document.getElementById("packTrackLabel");

  let torn=false, dragging=false, lastP=0;

  const setProgress=(p)=>{
    p=Math.max(0,Math.min(1,p)); lastP=p;
    const travel=track.clientWidth-thumb.offsetWidth-6;
    thumb.style.left=(3+p*travel)+"px";
    tearline.style.width=(p*100)+"%";        // la déchirure suit le doigt
    lid.style.transform=`rotateX(${p*-110}deg)`; // le couvercle se décolle
    lid.style.opacity=String(1-p*0.35);
    label.style.opacity=String(1-p*1.6);
    // petites vibrations le long de la déchirure
    if(navigator.vibrate && p>0.05) navigator.vibrate(3);
  };

  const tear=()=>{
    if(torn) return;
    const bt=BOOSTER_TYPES.find(b=>b.id===selectedBooster)||BOOSTER_TYPES[0];
    if(bt.cost>0){ // booster payant : on consomme du cash, pas le stock
      if(cash<bt.cost){ toast("💵 Pas assez d'argent ("+fmtCash(bt.cost)+" requis)"); return; }
      cash-=bt.cost; saveCash(); renderCash(true);
    } else {
      if(bank.packs<=0){ renderBankUI(); return; } // sécurité : plus de booster
      bank.packs--;                 // on consomme un booster gratuit
      if(bank.packs===MAX_PACKS-1) bank.last=Date.now();
      saveBank();
    }
    torn=true;
    prog.packsOpened++; saveProg();
    lid.style.transform="rotateX(-160deg)"; lid.style.opacity="0";
    spawnSparks(pack);
    if(navigator.vibrate) navigator.vibrate([15,30,40]);
    setTimeout(()=>{ pack.classList.add("tearing"); },120);
    setTimeout(()=>{ stage.classList.add("hidden"); startReveal(pullFor(selectedBooster)); },620);
  };

  const start=(e)=>{ dragging=true; pack.classList.add("dragging");
    thumb.setPointerCapture && thumb.setPointerCapture(e.pointerId); };
  const move=(e)=>{ if(!dragging||torn) return;
    const rect=track.getBoundingClientRect();
    setProgress((e.clientX-rect.left-thumb.offsetWidth/2)/(rect.width-thumb.offsetWidth));
  };
  const end=()=>{ if(!dragging) return; dragging=false; pack.classList.remove("dragging");
    if(lastP>=0.88) tear();
    else { // pas assez loin : la languette revient en place (effet élastique)
      thumb.style.transition="left .25s, "; lid.style.transition="transform .25s, opacity .25s";
      setProgress(0);
      setTimeout(()=>{ thumb.style.transition=""; lid.style.transition=""; },260);
    }
  };

  thumb.onpointerdown=start;
  window.addEventListener("pointermove",move);
  window.addEventListener("pointerup",end);
  // nettoyage des écouteurs globaux quand on quitte l'onglet (évite les doublons)
  setupPack._cleanup && setupPack._cleanup();
  setupPack._cleanup=()=>{ window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",end); };

  setProgress(0);
}

function spawnSparks(host){
  const fx=document.createElement("div"); fx.className="burst-fx";
  for(let i=0;i<18;i++){
    const s=document.createElement("i");
    const a=Math.random()*Math.PI*2, d=70+Math.random()*90;
    s.style.setProperty("--dx",Math.cos(a)*d+"px");
    s.style.setProperty("--dy",Math.sin(a)*d+"px");
    s.style.animationDelay=(Math.random()*.1)+"s";
    fx.appendChild(s);
  }
  host.parentElement.appendChild(fx);
  setTimeout(()=>fx.remove(),800);
}

function startReveal(cards){
  const opener=document.getElementById("opener");
  const deck=document.getElementById("openerDeck");
  const hint=document.getElementById("openerHint");
  const counter=document.getElementById("openerCount");
  // on masque IMMÉDIATEMENT la barre de boosters et l'écran "vide"
  // (sinon le ticker ne le fait qu'après 1 s -> décalage de la révélation)
  document.getElementById("packBank").classList.add("hidden");
  document.getElementById("packEmpty").classList.add("hidden");
  document.getElementById("packStage").classList.add("hidden");
  opener.classList.remove("hidden");
  deck.innerHTML=""; hint.textContent="Touche la carte pour révéler";
  counter.textContent="1";

  // construit les 5 cartes empilées (dos visible), la dernière du tableau au-dessus
  cards.forEach((c,i)=>{
    const r=cardRarity(c);
    const rc=document.createElement("div");
    rc.className="rcard";
    rc.style.setProperty("--haloc",r.color);
    rc.style.zIndex=i;
    // légère profondeur de pile
    const depth=(cards.length-1-i);
    rc.style.transform=`translateY(${depth*-4}px) scale(${1-depth*0.012})`;
    rc.dataset.idx=i;
    const front=buildCard(c,{noClick:true}); // réutilise la carte de collection en "face avant"
    front.classList.add("front");
    front.style.position="absolute";
    rc.innerHTML=`<div class="back"></div>`;
    if(r.key==="legendary"||r.key==="mythic"){
      const rays=document.createElement("div"); rays.className="rays"; rc.appendChild(rays);
    }
    rc.appendChild(front);
    deck.appendChild(rc);
  });

  let idx=cards.length-1;       // index de la carte du dessus
  let revealed=0;
  const top=()=>deck.querySelector(`.rcard[data-idx="${idx}"]`);

  const onTap=()=>{
    const card=top(); if(!card) return;
    if(!card.classList.contains("flipped")){
      // 1er tap : on retourne la carte (transform inline pour battre le style d'empilement)
      const r=cardRarity(cards[idx]);
      card.classList.add("flipped","flip-"+r.key);
      card.style.transform="rotateY(180deg)";
      if(navigator.vibrate) navigator.vibrate(r.score>=450?[20,40,30]:15);
      owned.add(cards[idx].id);
      revealed++;
      hint.textContent = idx>0 ? "Touche pour la suivante" : "Touche pour voir le butin";
    }else{
      // 2e tap : on la fait glisser et on passe à la suivante
      card.classList.add("swiped");
      card.style.transform="translateX(-130%) rotate(-16deg)";
      card.style.opacity="0";
      idx--;
      if(idx>=0){
        counter.textContent=(cards.length-idx);
        hint.textContent="Touche la carte pour révéler";
      }else{
        saveOwned(); renderGrid(); renderFamilies();
        setTimeout(()=>showSummary(cards),350);
      }
    }
  };
  deck.onclick=onTap;
}

function showSummary(cards){
  document.getElementById("opener").classList.add("hidden");
  document.getElementById("packBank").classList.add("hidden"); // reste masquée sur le butin
  const sum=document.getElementById("summary");
  const before=window.__ownedBefore||new Set();
  const ranked=[...cards].sort((a,b)=>cardRarity(b).score-cardRarity(a).score);
  const best=ranked[0]; const bestR=cardRarity(best);

  // calcul des gains + stats
  let earned=0, dupCash=0, dupCount=0, newCount=0;
  cards.forEach(c=>{
    const pay=PAYOUT[cardRarity(c).key]||50;
    if(before.has(c.id)){ dupCash+=pay; dupCount++; earned+=pay; }     // doublon -> argent
    else { newCount++; earned+=Math.round(pay*0.5); }                  // nouvelle -> petit bonus
  });
  addCash(earned);

  // tableau des raretés présentes dans le pack
  const tally={}; cards.forEach(c=>{const k=cardRarity(c).key; tally[k]=(tally[k]||0)+1;});
  const tallyHtml=[...RARITY_TIERS].reverse().filter(t=>tally[t.key]).map(t=>
    `<span class="tally" style="--tc:${t.color}">${tally[t.key]}× ${t.label}</span>`).join("");

  const isBestNew=!before.has(best.id);
  const hi = (bestR.key==="legendary"||bestR.key==="mythic"); // pioche exceptionnelle

  sum.classList.remove("hidden");
  sum.innerHTML=`
    <div class="loot-fx" id="lootFx"></div>
    <div class="loot-head">
      <span class="loot-kicker">DOSSIER OUVERT</span>
      <h2>BUTIN</h2>
    </div>

    <div class="loot-spot ${bestR.key}" style="--c:${bestR.color};--glow:${bestR.glow}">
      ${hi?'<div class="loot-rays"></div>':''}
      <div class="loot-spot-label">MEILLEURE PIOCHE</div>
      <div class="loot-spot-card" id="spotCard"></div>
      <div class="loot-spot-name">${best.name}</div>
      <div class="loot-spot-meta"><span class="rar-pill" style="background:${bestR.color}">${bestR.label}</span> ${bestR.score} pts ${isBestNew?'<span class="newtag">NOUVELLE</span>':''}</div>
    </div>

    <div class="loot-cash">
      <span class="lc-ico">💵</span>
      <div class="lc-main">+<span id="cashCount">0</span></div>
      ${dupCount>0?`<span class="lc-sub">${fmtCash(dupCash)} de revente · ${dupCount} doublon${dupCount>1?"s":""}</span>`:''}
    </div>

    <div class="loot-stats">
      <div class="ls-item"><b>${newCount}</b><small>NOUVELLE${newCount>1?"S":""}</small></div>
      <div class="ls-item"><b>${dupCount}</b><small>DOUBLON${dupCount>1?"S":""}</small></div>
      <div class="ls-item"><b>${owned.size}/${CARDS.length}</b><small>COLLECTION</small></div>
    </div>

    <div class="loot-tally">${tallyHtml}</div>

    <div class="loot-divider"><span>LES 5 FICHES</span></div>
    <div class="summary-grid"></div>

    <div class="reveal-actions">
      <button class="btn btn-primary" id="again">OUVRIR ENCORE</button>
      <button class="btn btn-ghost" id="toColl">VOIR DOSSIERS</button>
    </div>`;

  // carte spotlight (grande)
  const spot=buildCard(best,{isNew:isBestNew});
  spot.style.width="150px"; spot.style.aspectRatio="3/4.3";
  sum.querySelector("#spotCard").appendChild(spot);

  // grille des 5
  const grid=sum.querySelector(".summary-grid");
  ranked.forEach((c,i)=>{
    const el=buildCard(c,{isNew:!before.has(c.id)});
    el.style.animationDelay=(i*0.08)+"s";
    grid.appendChild(el);
  });

  // compteur de gain animé
  animateCount(sum.querySelector("#cashCount"), earned, 900);
  // confettis aux couleurs de la rareté pour les belles pioches
  if(bestR.score>=410) lootConfetti(sum.querySelector("#lootFx"), bestR.color, hi?60:34);

  document.getElementById("again").onclick=setupPack;
  document.getElementById("toColl").onclick=()=>switchView("collection");
  if(navigator.vibrate && hi) navigator.vibrate([20,40,20,40,60]);
}

/* compteur numérique animé (ease-out) */
function animateCount(el,to,dur){
  if(!el) return; const start=performance.now();
  const step=now=>{ const p=Math.min(1,(now-start)/dur); const e=1-Math.pow(1-p,3);
    el.textContent=fmtCash(Math.round(to*e)); if(p<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* confettis colorés (façon ouverture de pack premium) */
function lootConfetti(host,color,n){
  if(!host) return;
  for(let i=0;i<n;i++){
    const c=document.createElement("i");
    const x=Math.random()*100;
    c.style.left=x+"%";
    c.style.background = Math.random()<0.5 ? color : "#f5b50a";
    c.style.setProperty("--rx",(Math.random()*360)+"deg");
    c.style.animationDelay=(Math.random()*0.4)+"s";
    c.style.animationDuration=(1.4+Math.random()*1.2)+"s";
    host.appendChild(c);
  }
  setTimeout(()=>{ host.innerHTML=""; },3200);
}

/* ===================== VIEW: INFO / RARETÉS ===================== */
function renderInfo(){
  const wrap=document.getElementById("infoWrap");
  const tiers=[...RARITY_TIERS].reverse().map(t=>{
    const next=RARITY_TIERS[RARITY_TIERS.indexOf(t)+1];
    const rng = next? `${t.min}–${next.min-1}` : `${t.min}+`;
    return `<div class="rar-row">
      <span class="rar-dot" style="color:${t.color}"></span>
      <span class="lbl" style="color:${t.color}">${t.label}</span>
      <span class="rng">score ${rng}</span></div>`;
  }).join("");
  const axes=AXES.map(a=>`<div class="axis">
      <span class="ico">${a.ico}</span><span class="an">${a.label}</span>
      <span class="abar"><i style="width:100%;background:${a.color}"></i></span></div>`).join("");
  wrap.innerHTML=`
    <h2>SYSTÈME DE RARETÉ</h2>
    <p style="color:var(--mut);font-size:12px;line-height:1.5;margin:0 0 16px">
      Chaque fiche est notée sur 5 axes (0–100). Un score global pondéré détermine le palier de rareté :
      plus la figure est dangereuse, puissante et marquante, plus la carte est rare.</p>
    ${tiers}
    <div class="axis-card"><h3>LES 5 AXES D'ÉVALUATION</h3>${axes}</div>
    <div class="axis-card credits-card">
      <h3>CRÉDITS PHOTOS</h3>
      <p class="credits-note">Les portraits proviennent de <b>Wikimedia Commons / Wikipédia</b>
      (domaine public, licences Creative Commons ou documents officiels type mugshots).
      Cliquer un nom ouvre la page du fichier (auteur &amp; licence).</p>
      <div class="credits-list">${creditsList()}</div>
    </div>`;
}
/* liste des crédits générée depuis les URLs des photos */
function creditsList(){
  return CARDS.filter(c=>c.photo).map(c=>{
    const parts=c.photo.split("/");
    let file, base;
    const ti=parts.indexOf("thumb");
    if(ti>-1){ file=parts[ti+3]; } else { file=parts[parts.length-1]; }
    base = c.photo.includes("/wikipedia/en/")
      ? "https://en.wikipedia.org/wiki/File:" : "https://commons.wikimedia.org/wiki/File:";
    return `<a class="credit" href="${base}${file}" target="_blank" rel="noopener">${c.name}</a>`;
  }).join("");
}

/* ===================== MODAL ===================== */
function openModal(card){
  const r=cardRarity(card);
  const m=document.getElementById("modal");
  const c=document.getElementById("modalCard");
  const axes=AXES.map(a=>{
    const v=card.stats[a.key];
    return `<div class="axis">
      <span class="ico">${a.ico}</span><span class="an">${a.label}</span>
      <span class="abar"><i style="width:${v}%;background:${a.color}"></i></span>
      <b style="width:30px;text-align:right;color:${a.color}">${v}</b></div>`;
  }).join("");
  c.innerHTML=`
    <div class="detail-hero">
      <div class="photo"></div>
      <div class="scrim"></div><div class="grab"></div>
      <span class="htag" style="background:${r.color}">${r.label} · ${r.score}</span>
    </div>
    <div class="detail-body">
      <div class="alias" style="color:${r.color}">« ${card.alias} »</div>
      <div class="name">${card.name}</div>
      <div class="sub">
        <span>${card.flag} <b>${card.country}</b></span>
        <span>🏴 <b>${card.faction}</b></span>
        <span>🗓️ <b>${card.era}</b></span>
      </div>
      <div class="status-pill">⚖️ ${card.status}</div>
      <div class="bio">${card.bio}</div>
      <div class="sig">
        <div class="lab">PROFIL DE COMBAT</div>
        <div class="sig-type">
          <span class="fp-type" style="--tc:${cardCombat(card).typeDef.color}">${cardCombat(card).typeDef.ico} ${cardCombat(card).typeDef.label}</span>
          <small>${cardCombat(card).typeDef.blurb} · faible contre ${COMBAT_TYPES[Object.keys(COMBAT_TYPES).find(k=>COMBAT_TYPES[k].beats===cardCombat(card).type)].label}</small>
        </div>
        <div class="sn">${cardCombat(card).abilityDef.ico} ${card.signature.name}</div>
        <div class="sd">${card.signature.desc}</div>
        <div class="sig-fx">⚔️ En combat : ${cardCombat(card).abilityDef.desc}</div>
      </div>
      <p class="section-title">PROFIL D'ÉVALUATION</p>
      ${axes}
      <p class="disclaimer">⚠️ Application à but de divertissement et de culture « true crime ».
      Les faits (faction, époque, statut judiciaire) sont historiques ; les statistiques et capacités
      sont fictives et inspirées du parcours du personnage. Aucune apologie du crime n'est faite :
      ces organisations ont causé des souffrances réelles.</p>
    </div>`;
  loadPhoto(c.querySelector(".detail-hero .photo"), card);
  m.classList.remove("hidden");
}
document.getElementById("modal").addEventListener("click",e=>{
  if(e.target.hasAttribute("data-close")||e.target.id==="modal")
    document.getElementById("modal").classList.add("hidden");
});

/* =====================================================================
   COMPTE / PROFIL JOUEUR (local, sans serveur)
   - création à la 1re ouverture (pseudo + avatar)
   - rang évolutif selon la collection
   - code de sauvegarde exportable / importable (transfert de progression)
   ===================================================================== */
const AVATARS = ["🕴️","💀","🐺","🎩","👑","🦂","🐉","🃏","🎭","🔥","🗿","⚜️"];
const RANKS = [
  [0,"Petite frappe"],[5,"Homme de main"],[10,"Soldat"],[20,"Caporegime"],
  [30,"Lieutenant"],[40,"Bras droit"],[50,"Capo di tutti capi"]
];
function rankFor(n){ let r=RANKS[0][1]; for(const [min,label] of RANKS) if(n>=min) r=label; return r; }

/* =====================================================================
   COSMÉTIQUES — thèmes (couleur d'accent), avatars premium, titres.
   Achetés avec l'argent sale, équipables, stockés dans le profil
   (donc synchronisés dans le cloud).
   ===================================================================== */
const THEMES = [
  { id:"gold",  label:"Or",       price:0,    color:"#f5b50a" },
  { id:"blood", label:"Sang",     price:1500, color:"#ff3d6e" },
  { id:"neon",  label:"Néon",     price:1500, color:"#3ddc84" },
  { id:"ice",   label:"Glace",    price:2000, color:"#3da9fc" },
  { id:"royal", label:"Royal",    price:2500, color:"#a855f7" },
  { id:"ember", label:"Brasier",  price:2000, color:"#e67e22" },
  { id:"toxic", label:"Toxique",  price:3000, color:"#c0fa3d" },
  { id:"onyx",  label:"Onyx",     price:null, color:"#e8e9f2" },   // exclusif : succès « La Commission »
];
const PREMIUM_AVATARS = [
  { a:"🦅", price:800 },{ a:"🐍", price:800 },{ a:"🦈", price:1000 },{ a:"🎰", price:1000 },
  { a:"💎", price:1800 },{ a:"🕷️", price:1200 },{ a:"🐆", price:1200 },{ a:"⚰️", price:1500 },
  { a:"🔱", price:2000 },{ a:"🎲", price:800 },{ a:"👹", price:1500 },{ a:"🩸", price:2500 },
  { a:"👁️", price:null },{ a:"🏆", price:null }, // exclusifs : succès « Panthéon complet » / « Capo di tutti capi »
];
const TITLES = [
  { id:"none",        price:0,    text:"" },
  { id:"selfmade",    price:1000, text:"SELF-MADE" },
  { id:"ghost",       price:1500, text:"LE FANTÔME" },
  { id:"coldblood",   price:1500, text:"SANG FROID" },
  { id:"untouchable", price:2000, text:"INTOUCHABLE" },
  { id:"madeguy",     price:2500, text:"MADE MAN" },
  { id:"kingpin",     price:4000, text:"LE PARRAIN" },
  { id:"baron",       price:null, text:"BARON" },        // exclusif : succès « Empire financier »
  { id:"warlord",     price:null, text:"SEIGNEUR DE GUERRE" }, // exclusif : succès « Seigneur de guerre »
  { id:"king",        price:null, text:"ROI DE L'ARÈNE" },     // exclusif : succès « Le Trône »
];

// cosmétiques gratuits (toujours possédés)
const FREE_COS = new Set(["th:gold","ti:none", ...AVATARS.map(a=>"av:"+a)]);
function ensureCos(){ // complète les profils créés avant les cosmétiques
  if(!profile) return;
  if(!profile.theme) profile.theme="gold";
  if(!profile.title) profile.title="none";
  if(!Array.isArray(profile.cosmetics)) profile.cosmetics=[];
}
function ownsCos(id){ return FREE_COS.has(id) || (profile && profile.cosmetics && profile.cosmetics.includes(id)); }
function applyTheme(){
  ensureCos();
  const t=THEMES.find(t=>t.id===(profile && profile.theme))||THEMES[0];
  document.documentElement.style.setProperty("--gold", t.color);
}
function titleText(){ const t=TITLES.find(t=>t.id===(profile&&profile.title)); return t?t.text:""; }

function buyCos(id, price, onok){
  if(ownsCos(id) || cash<price) return;
  cash-=price; saveCash();
  profile.cosmetics.push(id); saveProfile();
  renderCash(true);
  if(onok) onok();
}
/* équipements */
function equipTheme(id){ profile.theme=id; saveProfile(); applyTheme(); openCosmetics("themes"); renderProfileHeader(); }
function equipAvatar(a){ profile.avatar=a; saveProfile(); renderProfileHeader(); openCosmetics("avatars"); }
function equipTitle(id){ profile.title=id; saveProfile(); renderProfileHeader(); openCosmetics("titles"); }

/* ----- boutique de personnalisation (bottom sheet) ----- */
let cosTab="themes";
function openCosmetics(tab){
  if(!profile) return;
  cosTab=tab||cosTab;
  const m=document.getElementById("cosmeticsModal");
  const c=document.getElementById("cosmeticsCard");
  const tabs=[["themes","🎨 Thèmes"],["avatars","🎭 Avatars"],["titles","🏷️ Titres"]];
  let body="";

  if(cosTab==="themes"){
    body=`<div class="cos-grid">`+THEMES.map(t=>{
      const id="th:"+t.id, owned=ownsCos(id), eq=(profile.theme===t.id);
      return `<div class="cos-item">
        <div class="cos-prev" style="background:linear-gradient(135deg,${t.color},#0a0a0f)">
          <span style="color:${t.color}">●</span></div>
        <div class="cos-name">${t.label}</div>
        ${cosBtn(id,t.price,owned,eq,`equipTheme('${t.id}')`,`buyCosUI('${id}',${t.price},'themes')`)}
      </div>`;
    }).join("")+`</div>`;
  } else if(cosTab==="avatars"){
    const all=[...AVATARS.map(a=>({a,price:0})), ...PREMIUM_AVATARS];
    body=`<div class="cos-grid avatars">`+all.map(o=>{
      const id="av:"+o.a, owned=ownsCos(id), eq=(profile.avatar===o.a);
      return `<div class="cos-item">
        <div class="cos-prev big">${o.a}</div>
        ${cosBtn(id,o.price,owned,eq,`equipAvatar('${o.a}')`,`buyCosUI('${id}',${o.price},'avatars')`)}
      </div>`;
    }).join("")+`</div>`;
  } else {
    body=`<div class="cos-list">`+TITLES.map(t=>{
      const id="ti:"+t.id, owned=ownsCos(id), eq=(profile.title===t.id);
      const label=t.text||"— Aucun —";
      return `<div class="cos-row">
        <div class="cos-title-prev">${label}</div>
        ${cosBtn(id,t.price,owned,eq,`equipTitle('${t.id}')`,`buyCosUI('${id}',${t.price},'titles')`)}
      </div>`;
    }).join("")+`</div>`;
  }

  c.innerHTML=`
    <div class="detail-hero" style="height:0"></div>
    <div class="cos-head">
      <h2>✨ PERSONNALISATION</h2>
      <div class="cos-cash">💵 ${fmtCash(cash)}</div>
    </div>
    <div class="cos-tabs">${tabs.map(([k,l])=>`<button class="cos-tab ${k===cosTab?"on":""}" onclick="openCosmetics('${k}')">${l}</button>`).join("")}</div>
    <div class="cos-body">${body}</div>`;
  m.classList.remove("hidden");
}
/* bouton d'un cosmétique : Acheter / Équiper / Équipé */
function cosBtn(id,price,owned,equipped,equipCall,buyCall){
  if(equipped) return `<button class="cos-btn eq" disabled>ÉQUIPÉ ✓</button>`;
  if(owned)    return `<button class="cos-btn own" onclick="${equipCall}">ÉQUIPER</button>`;
  if(price==null) return `<button class="cos-btn lock" disabled>🏆 SUCCÈS</button>`; // exclusif, non achetable
  const can=cash>=price;
  return `<button class="cos-btn buy" ${can?"":"disabled"} onclick="${buyCall}">💵 ${fmtCash(price)}</button>`;
}
function buyCosUI(id,price,tab){
  buyCos(id,price,()=>{ flashCos(); openCosmetics(tab); });
}
function flashCos(){ if(navigator.vibrate) navigator.vibrate(15); }

let profile = (()=>{ try{ return JSON.parse(localStorage.getItem(PROFILE_KEY)); }catch(e){ return null; } })();
function saveProfile(){ localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); cloudSync(); }

/* met à jour l'avatar/pseudo/rang affichés dans le header */
function renderProfileHeader(){
  if(!profile) return;
  ensureCos(); applyTheme();
  document.getElementById("hdrAvatar").textContent = profile.avatar;
  document.getElementById("hdrName").textContent   = profile.name;
  // titre cosmétique s'il est équipé, sinon le rang
  document.getElementById("hdrRank").textContent   = titleText() || rankFor(owned.size).toUpperCase();
}

/* ----- onboarding (création de compte) ----- */
function showOnboarding(){
  const ob=document.getElementById("onboard");
  const inner=document.getElementById("obInner");
  ob.classList.remove("hidden");
  let chosen=AVATARS[0], name="";
  inner.innerHTML=`
    <div class="ob-logo"><span class="skull">☠</span><h1>OUTLAWS</h1><small>TRUE CRIME · TCG</small></div>
    <p class="ob-tag">Bienvenue dans le milieu.<br>Crée ton profil de collectionneur et bâtis ton empire.</p>
    <div class="ob-field">
      <p class="ob-step-title">TON NOM DE RUE</p>
      <input class="ob-input" id="obName" maxlength="18" placeholder="ex. Le Comptable, Tony D., La Pieuvre…" autocomplete="off">
      <div class="ob-hint">2 à 18 caractères. Visible uniquement sur cet appareil.</div>
    </div>
    <div class="ob-field">
      <p class="ob-step-title">TON EMBLÈME</p>
      <div class="ob-avatars" id="obAvatars"></div>
    </div>
    <button class="ob-cta" id="obCreate" disabled>ENTRER DANS LE MILIEU</button>
    ${cloudActive() ? "" : '<button class="ob-import" id="obImport">J\'ai déjà un code de sauvegarde</button>'}
    <p class="ob-legal">${cloudActive()
      ? "Ton profil de jeu est lié à ton compte et sauvegardé dans le cloud."
      : "Profil 100 % local (aucune donnée envoyée sur Internet). Pense à exporter ton code de sauvegarde depuis ta fiche profil pour ne pas perdre ta progression."}</p>`;

  const avWrap=inner.querySelector("#obAvatars");
  AVATARS.forEach((a,i)=>{
    const b=document.createElement("div");
    b.className="ob-av"+(i===0?" sel":""); b.textContent=a;
    b.onclick=()=>{ chosen=a; avWrap.querySelectorAll(".ob-av").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); };
    avWrap.appendChild(b);
  });
  const nameEl=inner.querySelector("#obName");
  const cta=inner.querySelector("#obCreate");
  nameEl.oninput=()=>{ name=nameEl.value.trim(); cta.disabled=name.length<2; };
  cta.onclick=()=>{
    profile={ name:name.slice(0,18), avatar:chosen, created:Date.now(), theme:"gold", title:"none", cosmetics:[] };
    saveProfile();
    grantStarter();                 // cadeau de départ
    ob.classList.add("hidden");
    renderProfileHeader(); renderGrid(); renderCash();
    setTimeout(checkDaily, 800);    // premier bonus quotidien
  };
  const impBtn=inner.querySelector("#obImport"); if(impBtn) impBtn.onclick=()=>importSavePrompt(true);
  setTimeout(()=>nameEl.focus(),200);
}

/* cadeau de bienvenue : 3 cartes + le cash de départ */
function grantStarter(){
  if(owned.size===0){ ["capone","dillinger","kray"].forEach(id=>owned.add(id)); saveOwned(); }
}

/* ----- fiche profil (bottom sheet) ----- */
function openProfile(){
  if(!profile) return;
  const m=document.getElementById("profileModal");
  const c=document.getElementById("profileCard");
  const famDone=Object.keys(FAMILIES).filter(f=>{
    const mem=CARDS.filter(x=>x.family===f); return mem.length>0 && mem.every(x=>owned.has(x.id));
  }).length;
  const since=new Date(profile.created).toLocaleDateString("fr-FR");
  c.innerHTML=`
    <div class="detail-hero" style="height:0"></div>
    <div class="profile-hero">
      <div class="pa">${profile.avatar}</div>
      <div>
        <div class="pn">${profile.name}</div>
        <div class="pr">${titleText()? titleText()+" · " : ""}${rankFor(owned.size).toUpperCase()}</div>
        <div class="pd">Membre depuis le ${since}</div>
      </div>
    </div>
    <div style="padding:0 18px 4px;display:flex;flex-direction:column;gap:10px">
      <button class="btn btn-primary" id="pCustomize" style="width:100%">✨ PERSONNALISER MON PROFIL</button>
      <button class="btn btn-ghost" id="pInfo" style="width:100%">📊 RARETÉS &amp; CRÉDITS PHOTOS</button>
    </div>
    <div class="profile-stats">
      <div class="pstat"><b>${owned.size}/${CARDS.length}</b><small>CARTES</small></div>
      <div class="pstat"><b>${Math.round(owned.size/CARDS.length*100)}%</b><small>COLLECTION</small></div>
      <div class="pstat"><b>${famDone}/${Object.keys(FAMILIES).length}</b><small>FAMILLES COMPLÈTES</small></div>
      <div class="pstat"><b>💵 ${fmtCash(cash)}</b><small>ARGENT SALE</small></div>
    </div>
    <div class="profile-actions">
      ${cloudActive() && Cloud.getUser() ? `
        <div class="cloud-status">☁️ Synchronisé · <b>${Cloud.getUser().email||"compte cloud"}</b></div>
        <button class="btn btn-ghost" id="pSignout" style="color:var(--blood)">SE DÉCONNECTER</button>
      ` : `
        <p class="psection">CODE DE SAUVEGARDE</p>
        <textarea class="savecode" id="saveCode" readonly>${exportSave()}</textarea>
        <div class="row">
          <button class="btn btn-primary" id="pCopy">COPIER LE CODE</button>
          <button class="btn btn-ghost" id="pImport">IMPORTER</button>
        </div>
        <button class="btn btn-ghost" id="pReset" style="color:var(--blood)">RÉINITIALISER LE PROFIL</button>
      `}
    </div>`;
  m.classList.remove("hidden");
  const cu=c.querySelector("#pCustomize"); if(cu) cu.onclick=()=>{ m.classList.add("hidden"); openCosmetics("themes"); };
  const pi=c.querySelector("#pInfo"); if(pi) pi.onclick=()=>{ m.classList.add("hidden"); switchView("info"); };
  const so=c.querySelector("#pSignout"); if(so) so.onclick=cloudSignOut;
  const cp=c.querySelector("#pCopy"); if(cp) cp.onclick=()=>{
    const ta=c.querySelector("#saveCode"); ta.select();
    navigator.clipboard?.writeText(ta.value).catch(()=>{});
    cp.textContent="CODE COPIÉ ✓";
  };
  const imp=c.querySelector("#pImport"); if(imp) imp.onclick=()=>importSavePrompt(false);
  const rs=c.querySelector("#pReset"); if(rs) rs.onclick=()=>{
    if(confirm("Réinitialiser TON profil et TOUTE ta progression ? (pense à copier ton code de sauvegarde avant)")){
      [PROFILE_KEY,STORE_KEY,CASH_KEY,BANK_KEY,PROG_KEY].forEach(k=>localStorage.removeItem(k));
      location.reload();
    }
  };
}

/* export/import : "compte" portable sous forme de code */
function exportSave(){
  const blob={ v:1, p:profile, o:[...owned], c:cash, b:bank, g:prog };
  return btoa(unescape(encodeURIComponent(JSON.stringify(blob))));
}
function applySave(code){
  const blob=JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if(!blob || !blob.p) throw new Error("format");
  profile=blob.p; saveProfile();
  owned=new Set(blob.o||[]); saveOwned();
  cash=Number.isFinite(blob.c)?blob.c:START_CASH; saveCash();
  if(blob.b && typeof blob.b.packs==="number"){ bank=blob.b; saveBank(); }
  if(blob.g && typeof blob.g==="object"){ prog=Object.assign({claimed:[],unlocked:[],packsOpened:0,totalEarned:0},blob.g); saveProg(); }
}
function importSavePrompt(fromOnboarding){
  const code=prompt("Colle ton code de sauvegarde :");
  if(!code) return;
  try{
    applySave(code);
    alert("Progression importée ✔");
    location.reload();
  }catch(e){ alert("Code invalide — vérifie le copier-coller."); }
}

/* =====================================================================
   AUTHENTIFICATION CLOUD (Supabase)
   ===================================================================== */
/* applique une sauvegarde cloud dans l'état local (sans recharger) */
function applyCloudState(blob){
  if(blob.profile){ profile=blob.profile; localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); }
  owned = new Set(blob.owned||[]); localStorage.setItem(STORE_KEY, JSON.stringify([...owned]));
  if(Number.isFinite(blob.cash)){ cash=blob.cash; localStorage.setItem(CASH_KEY, String(cash)); }
  if(blob.bank && typeof blob.bank.packs==="number"){ bank=blob.bank; localStorage.setItem(BANK_KEY, JSON.stringify(bank)); }
  if(blob.prog && typeof blob.prog==="object"){
    prog=Object.assign({claimed:[],unlocked:[],packsOpened:0,totalEarned:0}, blob.prog);
    localStorage.setItem(PROG_KEY, JSON.stringify(prog));
  }
}

/* termine le démarrage une fois l'état prêt : affiche l'app */
function finishBoot(){
  document.getElementById("onboard").classList.add("hidden");
  renderProfileHeader(); renderFilters(); renderGrid(); renderCash();
  setTimeout(checkDaily, 600); // bonus quotidien après l'arrivée dans l'app
}

/* après une connexion réussie : charge la sauvegarde puis lance l'app
   (ou demande la création du profil de jeu si première connexion) */
async function afterAuth(){
  let blob=null;
  try{ blob=await Cloud.load(); }catch(e){ console.warn(e); }
  if(blob && blob.profile){ applyCloudState(blob); finishBoot(); }
  else { showOnboarding(); }   // logué mais pas encore de profil de jeu -> on le crée (puis sync auto)
}

/* écran connexion / inscription */
function showAuth(mode){
  mode=mode||"login";
  const ob=document.getElementById("onboard");
  const inner=document.getElementById("obInner");
  ob.classList.remove("hidden");
  const render=()=>{
    const isLogin = mode==="login";
    inner.innerHTML=`
      <div class="ob-logo"><span class="skull">☠</span><h1>OUTLAWS</h1><small>TRUE CRIME · TCG</small></div>
      <div class="auth-tabs">
        <button class="auth-tab ${isLogin?"on":""}" data-m="login">CONNEXION</button>
        <button class="auth-tab ${!isLogin?"on":""}" data-m="signup">CRÉER UN COMPTE</button>
      </div>
      <div class="ob-field">
        <p class="ob-step-title">E-MAIL</p>
        <input class="ob-input" id="authEmail" type="email" inputmode="email" autocomplete="email" placeholder="toi@exemple.com">
      </div>
      <div class="ob-field">
        <p class="ob-step-title">MOT DE PASSE</p>
        <input class="ob-input" id="authPass" type="password" autocomplete="${isLogin?"current-password":"new-password"}" placeholder="••••••••">
        ${isLogin?"":'<div class="ob-hint">6 caractères minimum.</div>'}
      </div>
      <div class="auth-msg" id="authMsg"></div>
      <button class="ob-cta" id="authGo">${isLogin?"SE CONNECTER":"CRÉER LE COMPTE"}</button>
      ${isLogin?'<button class="ob-import" id="authForgot">Mot de passe oublié ?</button>':''}
      <p class="ob-legal">Connexion sécurisée via Supabase. Ta progression est sauvegardée
      dans le cloud et synchronisée sur tous tes appareils.</p>`;

    inner.querySelectorAll(".auth-tab").forEach(t=> t.onclick=()=>{ mode=t.dataset.m; render(); });
    const emailEl=inner.querySelector("#authEmail");
    const passEl=inner.querySelector("#authPass");
    const msg=inner.querySelector("#authMsg");
    const go=inner.querySelector("#authGo");
    const setMsg=(t,ok)=>{ msg.textContent=t; msg.className="auth-msg"+(ok?" ok":" err"); };

    go.onclick=async()=>{
      const email=emailEl.value.trim(), pass=passEl.value;
      if(!email || !pass){ setMsg("Renseigne ton e-mail et ton mot de passe."); return; }
      if(mode==="signup" && pass.length<6){ setMsg("Mot de passe : 6 caractères minimum."); return; }
      go.disabled=true; go.textContent="…";
      try{
        if(mode==="signup"){
          const { needsConfirm }=await Cloud.signUp(email,pass);
          if(needsConfirm){
            setMsg("Compte créé ✔ Confirme ton e-mail puis connecte-toi.", true);
            go.disabled=false; mode="login"; setTimeout(render,1400); return;
          }
        } else {
          await Cloud.signIn(email,pass);
        }
        ob.classList.add("hidden");
        await afterAuth();
      }catch(e){
        const m=(e&&e.message)||"Erreur";
        setMsg(/invalid login/i.test(m)?"E-mail ou mot de passe incorrect." :
               /already registered/i.test(m)?"Cet e-mail a déjà un compte — connecte-toi." : m);
        go.disabled=false; go.textContent=mode==="login"?"SE CONNECTER":"CRÉER LE COMPTE";
      }
    };
    passEl.onkeydown=e=>{ if(e.key==="Enter") go.click(); };
    const fg=inner.querySelector("#authForgot"); if(fg) fg.onclick=()=>showForgot(emailEl.value.trim());
  };
  render();
}

/* écran : demande de réinitialisation (envoi du lien e-mail) */
function showForgot(prefill){
  const ob=document.getElementById("onboard");
  const inner=document.getElementById("obInner");
  ob.classList.remove("hidden");
  inner.innerHTML=`
    <div class="ob-logo"><span class="skull">☠</span><h1>OUTLAWS</h1><small>TRUE CRIME · TCG</small></div>
    <p class="ob-tag">Mot de passe oublié ?<br>On t'envoie un lien pour le réinitialiser.</p>
    <div class="ob-field">
      <p class="ob-step-title">E-MAIL DU COMPTE</p>
      <input class="ob-input" id="fgEmail" type="email" inputmode="email" placeholder="toi@exemple.com" value="${prefill||""}">
    </div>
    <div class="auth-msg" id="fgMsg"></div>
    <button class="ob-cta" id="fgGo">ENVOYER LE LIEN</button>
    <button class="ob-import" id="fgBack">← Retour à la connexion</button>`;
  const emailEl=inner.querySelector("#fgEmail");
  const msg=inner.querySelector("#fgMsg");
  const go=inner.querySelector("#fgGo");
  inner.querySelector("#fgBack").onclick=()=>showAuth("login");
  go.onclick=async()=>{
    const email=emailEl.value.trim();
    if(!email){ msg.className="auth-msg err"; msg.textContent="Renseigne ton e-mail."; return; }
    go.disabled=true; go.textContent="…";
    try{
      await Cloud.resetPassword(email);
      msg.className="auth-msg ok";
      msg.textContent="Lien envoyé ✔ Regarde tes e-mails (et les spams).";
      go.textContent="LIEN ENVOYÉ";
    }catch(e){
      msg.className="auth-msg err"; msg.textContent=(e&&e.message)||"Erreur lors de l'envoi.";
      go.disabled=false; go.textContent="ENVOYER LE LIEN";
    }
  };
  emailEl.onkeydown=e=>{ if(e.key==="Enter") go.click(); };
  setTimeout(()=>emailEl.focus(),200);
}

/* écran : définir un nouveau mot de passe (retour depuis le lien e-mail) */
function showResetPassword(){
  const ob=document.getElementById("onboard");
  const inner=document.getElementById("obInner");
  ob.classList.remove("hidden");
  inner.innerHTML=`
    <div class="ob-logo"><span class="skull">☠</span><h1>OUTLAWS</h1><small>TRUE CRIME · TCG</small></div>
    <p class="ob-tag">Nouveau mot de passe<br>Choisis un nouveau mot de passe pour ton compte.</p>
    <div class="ob-field">
      <p class="ob-step-title">NOUVEAU MOT DE PASSE</p>
      <input class="ob-input" id="rpPass" type="password" autocomplete="new-password" placeholder="••••••••">
      <div class="ob-hint">6 caractères minimum.</div>
    </div>
    <div class="auth-msg" id="rpMsg"></div>
    <button class="ob-cta" id="rpGo">METTRE À JOUR ET ENTRER</button>`;
  const passEl=inner.querySelector("#rpPass");
  const msg=inner.querySelector("#rpMsg");
  const go=inner.querySelector("#rpGo");
  go.onclick=async()=>{
    const pw=passEl.value;
    if(pw.length<6){ msg.className="auth-msg err"; msg.textContent="6 caractères minimum."; return; }
    go.disabled=true; go.textContent="…";
    try{
      await Cloud.updatePassword(pw);
      // nettoie l'URL (retire le hash de récupération) puis lance l'app
      history.replaceState(null,"",location.pathname);
      ob.classList.add("hidden");
      await afterAuth();
    }catch(e){
      msg.className="auth-msg err"; msg.textContent=(e&&e.message)||"Erreur.";
      go.disabled=false; go.textContent="METTRE À JOUR ET ENTRER";
    }
  };
  passEl.onkeydown=e=>{ if(e.key==="Enter") go.click(); };
  setTimeout(()=>passEl.focus(),200);
}

/* déconnexion (mode cloud) */
async function cloudSignOut(){
  try{ await Cloud.signOut(); }catch(e){}
  // on nettoie l'état local pour ne pas mélanger les comptes
  [PROFILE_KEY,STORE_KEY,CASH_KEY,BANK_KEY,PROG_KEY].forEach(k=>localStorage.removeItem(k));
  location.reload();
}

/* =====================================================================
   COMBAT — affrontements PvE au meilleur des 5 manches.
   À chaque manche, un AXE est tiré (💀⭐💰🔫📰) : tu joues une carte de
   ton escouade (3 cartes, 2 utilisations chacune), l'adversaire aussi,
   la meilleure stat (± aléa) gagne la manche. 5 ⚡ par jour.
   ===================================================================== */
const ENERGY_MAX=5;
const DECK_SIZE=5;       // limite stricte du deck de combat
/* =====================================================================
   ARÈNES — échelle de 8 ligues de plus en plus dures.
   On monte en gagnant `need` victoires DANS son arène actuelle ; chaque
   promotion verse une récompense unique. La difficulté grimpe sur 3
   axes : pool d'adversaires (min/max), bonus de stats (bias) et
   précision de l'IA (eps = part de coups non optimaux).
   bias des dernières arènes calibrés par simulation (~55-60 % de
   victoires avec le meilleur deck en arène 7, ~45 % en arène 8).
   ===================================================================== */
const ARENAS=[
  /* min/max/bias/eps recalibrés par simulation pour 116 cartes (juin) :
     courbe top-deck ~100→52 % sur les 8 arènes, ramp régulier,
     l'Arène 8 reste un vrai défi (52 % top / 24 % deck moyen). */
  { id:0, ico:"🏚️", name:"LA RUE",          desc:"Petites frappes du quartier",      min:0,   max:355, bias:0.92, eps:0.45, cost:1, reward:40,  need:2, promo:{cash:100} },
  { id:1, ico:"🍺", name:"LE SPEAKEASY",    desc:"Contrebandiers et bookmakers",     min:0,   max:385, bias:0.97, eps:0.40, cost:1, reward:55,  need:3, promo:{cash:150} },
  { id:2, ico:"🌃", name:"LE QUARTIER",     desc:"Gangs établis, premières armes",   min:330, max:405, bias:1.00, eps:0.34, cost:1, reward:75,  need:3, promo:{cash:200, packs:1} },
  { id:3, ico:"🏙️", name:"LA VILLE",        desc:"Le crime organisé s'installe",     min:360, max:420, bias:1.02, eps:0.30, cost:1, reward:95,  need:4, promo:{cash:300} },
  { id:4, ico:"🗺️", name:"LE TERRITOIRE",   desc:"Lieutenants et capos aguerris",    min:385, max:435, bias:1.04, eps:0.26, cost:1, reward:120, need:4, promo:{cash:400, packs:1} },
  { id:5, ico:"✈️", name:"L'INTERNATIONAL", desc:"Cartels et syndicats mondiaux",    min:400, max:999, bias:1.05, eps:0.22, cost:2, reward:170, need:5, promo:{cash:600} },
  { id:6, ico:"🏛️", name:"LA COMMISSION",   desc:"Les parrains en personne",         min:410, max:999, bias:1.06, eps:0.18, cost:2, reward:230, need:5, promo:{cash:800, packs:2} },
  { id:7, ico:"👑", name:"LE TRÔNE",        desc:"Les légendes absolues, sans pitié", min:420, max:999, bias:1.07, eps:0.14, cost:2, reward:320, need:0, promo:null },
];
const ARENA_COLORS=["#9aa4b2","#b87333","#3da9fc","#3ddc84","#a855f7","#e67e22","#ff3d6e","#f5b50a"];
let duel=null;            // état du combat en cours
let lobbyTier=null;       // arène sélectionnée dans le lobby

/* progression d'arène (lvl = arène actuelle, wins = victoires dedans) */
function getArena(){
  if(!prog.arena || typeof prog.arena.lvl!=="number") prog.arena={lvl:0, wins:0};
  prog.arena.lvl=Math.min(prog.arena.lvl, ARENAS.length-1);
  return prog.arena;
}

/* deck de combat persistant (5 cartes max, possédées) */
function getDeck(){
  if(!Array.isArray(prog.deck)) prog.deck=[];
  prog.deck=prog.deck.filter(id=>owned.has(id));
  return prog.deck;
}
function ensureCombatDay(){
  const t=todayStr();
  if(!prog.combat || prog.combat.date!==t){
    prog.combat={date:t, energy:ENERGY_MAX};
    saveProg();
  }
}
function foeSquadFor(tier){
  const pool=CARDS.filter(c=>{const s=cardRarity(c).score; return s>=tier.min && s<=tier.max;});
  // garde-fou : un pool doit avoir au moins 8 cartes pour rester varié
  if(pool.length<8){
    for(const c of [...CARDS].sort((a,b)=>cardRarity(b).score-cardRarity(a).score)){
      if(!pool.includes(c)){ pool.push(c); if(pool.length>=8) break; }
    }
  }
  const a=[...pool];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a.slice(0,DECK_SIZE);
}
/* l'ennemi joue EN PREMIER (révélé) : tu peux contre-attaquer avec le bon type.
   IA : il joue sa meilleure carte pour l'axe (stat + bonus de compétence),
   avec une part d'imprévisibilité (30 % de chances de jouer la 2e meilleure). */
function foePlay(){
  const d=duel;
  const avail=d.foe.filter(c=>!d.foeUsed[c.id]);
  const rank=avail.map(c=>{
    let v=c.stats[d.axis.key];
    const ab=cardCombat(c).ability;
    if(ab==="power") v*=1.15;
    if(ab==="reroll") v*=1.08;
    return {c,v};
  }).sort((a,b)=>b.v-a.v);
  const eps = d.tier.eps ?? 0.3;   // précision de l'IA selon l'arène
  const pick=(rank.length>1 && Math.random()<eps) ? rank[1].c : rank[0].c;
  d.foePick=pick;
  d.foeUsed[pick.id]=true;
}
function startDuel(){
  const deck=getDeck();
  if(!lobbyTier || deck.length!==DECK_SIZE || prog.combat.energy<lobbyTier.cost) return;
  prog.combat.energy-=lobbyTier.cost; saveProg();
  // file d'axes : les 5 manches sont tirées d'avance, l'axe SUIVANT est
  // annoncé → on peut planifier quelle carte garder
  const axisQueue=Array.from({length:5},()=>AXES[Math.floor(Math.random()*AXES.length)]);
  duel={
    tier:lobbyTier,
    squad:deck.map(id=>CARDS.find(c=>c.id===id)),
    foe:foeSquadFor(lobbyTier),
    used:{}, foeUsed:{}, foePick:null,
    round:1, sm:0, sf:0,
    axisQueue, axis:axisQueue[0],
    auraMe:0, auraFoe:0, drainFoe:0, drainMe:0,   // effets cumulables
    reveal:null, over:false
  };
  foePlay();
  renderCombat();
}
function playRound(cardId){
  const d=duel; if(!d || d.over || d.reveal) return;
  if(d.used[cardId]) return;
  const mine=d.squad.find(c=>c.id===cardId);
  const theirs=d.foePick;
  d.used[cardId]=true;
  const mm=cardCombat(mine), fm=cardCombat(theirs);
  const notes=[];

  // types (annulés si une compétence "Imprévisible" est en jeu)
  const noTypes = mm.ability==="counter" || fm.ability==="counter";
  const tmMine = noTypes?1:typeMult(mm.type, fm.type);
  const tmFoe  = noTypes?1:typeMult(fm.type, mm.type);
  if(noTypes) notes.push("🛡️ Imprévisible : types ignorés");
  else if(tmMine>1) notes.push(`${mm.typeDef.ico} ${mm.typeDef.label} ${mm.typeDef.blurb} : avantage ×1.3`);
  else if(tmFoe>1)  notes.push(`${fm.typeDef.ico} ${fm.typeDef.label} ${fm.typeDef.blurb} : désavantage ×0.75`);

  const roll=()=>0.85+Math.random()*0.3;
  const rollBest=()=>Math.max(roll(),roll());

  let mv = mine.stats[d.axis.key] * (mm.ability==="reroll"?rollBest():roll());
  mv *= tmMine * (1+d.auraMe) * (1-d.drainMe);
  if(mm.ability==="power"){ mv*=1.2; notes.push("🔥 "+mine.signature.name+" : +20 %"); }
  if(fm.ability==="sabotage"){ mv*=0.8; notes.push("🗡️ Sabotage adverse : -20 % pour toi"); }
  if(mm.ability==="reroll") notes.push("🎲 "+mine.signature.name+" : meilleur des deux jets");

  let tv = theirs.stats[d.axis.key] * (fm.ability==="reroll"?rollBest():roll());
  tv *= tmFoe * d.tier.bias * (1+d.auraFoe) * (1-d.drainFoe);
  if(fm.ability==="power"){ tv*=1.2; notes.push("🔥 Force brute adverse : +20 %"); }
  if(mm.ability==="sabotage"){ tv*=0.8; notes.push("🗡️ "+mine.signature.name+" : -20 % à l'adversaire"); }

  // effets persistants déclenchés en jouant
  if(mm.ability==="aura"){ d.auraMe+=0.08; notes.push("📣 "+mine.signature.name+" : +8 % à tes prochaines cartes"); }
  if(mm.ability==="drain"){ d.drainFoe+=0.08; notes.push("☠️ "+mine.signature.name+" : -8 % aux prochaines cartes adverses"); }
  if(fm.ability==="aura"){ d.auraFoe+=0.08; notes.push("📣 Meneur adverse : +8 % à ses prochaines cartes"); }
  if(fm.ability==="drain"){ d.drainMe+=0.08; notes.push("☠️ Terreur adverse : -8 % à tes prochaines cartes"); }

  mv=Math.round(mv); tv=Math.round(tv);
  let res="tie";
  if(mv>tv){
    if(fm.ability==="shield"){ res="winblocked"; notes.push("🚪 Esquive adverse : ton point est annulé"); }
    else {
      res="win";
      const pts = mm.ability==="double" ? 2 : 1;
      d.sm+=pts;
      if(pts===2) notes.push("✌️ "+mine.signature.name+" : la victoire vaut 2 points !");
      if(mm.ability==="heist"){ addCash(30); notes.push("💰 "+mine.signature.name+" : +30 💵 de butin"); }
    }
  } else if(tv>mv){
    if(mm.ability==="shield"){ res="loseblocked"; notes.push("🚪 "+mine.signature.name+" : le point adverse est annulé"); }
    else {
      res="lose";
      d.sf += fm.ability==="double" ? 2 : 1;
      if(fm.ability==="double") notes.push("✌️ Coup double adverse : 2 points !");
    }
  }
  d.reveal={mine, theirs, mv, tv, res, notes, mm, fm};
  if(navigator.vibrate) navigator.vibrate(res==="win"?[10,20,30]:15);
  renderCombat();
}
function nextRound(){
  const d=duel; if(!d) return;
  d.reveal=null; d.foePick=null;
  if(d.sm>=3 || d.sf>=3 || d.round>=5){ endDuel(); return; }
  d.round++;
  d.axis=d.axisQueue[d.round-1];
  foePlay();
  renderCombat();
}
function endDuel(){
  const d=duel; d.over=true;
  prog.fights=(prog.fights||0)+1;
  let outcome, reward, streakBonus=0, promo=null;
  if(d.sm>d.sf){
    outcome="victory";
    prog.wins=(prog.wins||0)+1;
    prog.winStreak=(prog.winStreak||0)+1;
    streakBonus=Math.min((prog.winStreak-1)*10, 50);   // série : +10/victoire consécutive (max +50)
    reward=d.tier.reward+streakBonus;
    // progression d'arène : seules les victoires dans TON arène actuelle comptent
    const a=getArena();
    if(d.tier.id===a.lvl && a.lvl<ARENAS.length-1){
      a.wins++;
      if(a.wins>=ARENAS[a.lvl].need){
        promo=ARENAS[a.lvl].promo||{};
        a.lvl++; a.wins=0;
        if(promo.cash) reward+=promo.cash;
        if(promo.packs){ bank.packs=Math.min(MAX_PACKS+promo.packs, bank.packs+promo.packs); saveBank(); }
        d.promotedTo=ARENAS[a.lvl];
      }
    }
  }
  else if(d.sm<d.sf){ outcome="defeat"; reward=15; prog.winStreak=0; }
  else { outcome="draw"; reward=30; }
  saveProg();
  addCash(reward);
  d.outcome=outcome; d.cashWon=reward; d.streakBonus=streakBonus; d.promo=promo;
  updateAwardsBadge();
  renderCombat();
}
function quitDuel(){ duel=null; renderCombat(); }

/* ---------- rendu ---------- */
/* échelle des arènes + fiche de l'arène sélectionnée */
function arenaLadderHtml(){
  const a=getArena();
  const steps=ARENAS.map((ar,i)=>{
    const state = i<a.lvl ? "done" : i===a.lvl ? "current" : "locked";
    const sel = lobbyTier && lobbyTier.id===i ? " on" : "";
    return `<button class="ar-step ${state}${sel}" data-a="${i}" style="--ac:${ARENA_COLORS[i]}">
      <span class="ar-ico">${i<=a.lvl?ar.ico:"🔒"}</span>
      <span class="ar-num">${i+1}</span>
      ${i<a.lvl?'<span class="ar-check">✓</span>':""}
    </button>`;
  }).join('<i class="ar-link"></i>');
  const sel=lobbyTier||ARENAS[a.lvl];
  const isCurrent=sel.id===a.lvl;
  const last=sel.id===ARENAS.length-1;
  const progHtml = isCurrent && !last
    ? `<div class="ar-prog"><div class="ar-prog-bar"><i style="width:${Math.round(a.wins/sel.need*100)}%"></i></div>
       <small>${a.wins}/${sel.need} victoires pour atteindre ${ARENAS[sel.id+1].ico} ${ARENAS[sel.id+1].name}</small></div>`
    : isCurrent && last ? `<div class="ar-prog"><small>👑 Arène finale — règne sans partage.</small></div>`
    : `<div class="ar-prog"><small>↩️ Arène déjà conquise — entraînement (ne fait pas progresser l'échelle)</small></div>`;
  return `
    <div class="arena-box" style="--ac:${ARENA_COLORS[sel.id]}">
      <div class="arena-ladder">${steps}</div>
      <div class="ar-detail">
        <div class="ar-head">
          <span class="ar-big">${sel.ico}</span>
          <div class="ar-titles">
            <b>ARÈNE ${sel.id+1} — ${sel.name}</b>
            <small>${sel.desc}</small>
          </div>
          <div class="ar-pay"><b>💵 ${sel.reward}</b><small>${"⚡".repeat(sel.cost)}</small></div>
        </div>
        ${progHtml}
      </div>
    </div>`;
}
/* badge de type à coller sur une carte */
function typeBadge(c){
  const t=cardCombat(c).typeDef;
  return `<span class="tbadge" style="--tc:${t.color}">${t.ico} ${t.label}</span>`;
}
function renderCombat(){
  const wrap=document.getElementById("combatWrap"); if(!wrap) return;
  ensureCombatDay();
  if(duel){ renderBattle(wrap); return; }
  // ----- LOBBY -----
  const arena=getArena();
  if(!lobbyTier || lobbyTier.id>arena.lvl) lobbyTier=ARENAS[arena.lvl]; // arène actuelle par défaut
  const e=prog.combat.energy;
  const deck=getDeck();
  const chart=Object.values(COMBAT_TYPES).map(t=>`<span class="tc-it" style="--tc:${t.color}">${t.ico}</span>`).join('<i class="tc-arr">›</i>');
  wrap.innerHTML=`
    <div class="cb-head">
      <h2>⚔️ COMBAT</h2>
      <div class="cb-energy ${e<=0?"out":""}">⚡ <b>${e}</b>/${ENERGY_MAX}</div>
    </div>
    <p class="cb-sub">Compose un <b>deck de ${DECK_SIZE} cartes</b> (1 utilisation chacune, 5 manches).
    L'adversaire joue <b>en premier</b> : réponds avec le bon <b>type</b> et la bonne <b>compétence</b>.
    Victoires : <b>${prog.wins||0}</b> · Combats : ${prog.fights||0}</p>
    <div class="type-chart">
      <div class="tc-cycle">${chart}<i class="tc-arr">›</i><span class="tc-it" style="--tc:${COMBAT_TYPES.boss.color}">👑</span></div>
      <small>chaque type bat le suivant (×1.2) et perd contre le précédent (×0.85)</small>
    </div>
    ${e<=0?`<div class="cb-noenergy">⚡ Plus d'énergie — reviens demain.</div>`:""}
    ${(prog.winStreak||0)>=2?`<div class="cb-streak">🔥 Série de <b>${prog.winStreak}</b> victoires — bonus +${Math.min(prog.winStreak*10,50)} 💵 sur la prochaine</div>`:""}
    ${arenaLadderHtml()}
    <div class="loot-divider"><span>TON DECK · ${deck.length}/${DECK_SIZE}</span></div>
    <p class="cb-decktip">Mixe les types pour pouvoir contrer, et garde tes compétences (esquive,
    coup double, sabotage…) pour le bon moment.</p>
    <div class="cb-squadpick" id="squadPick"></div>
    <button class="ob-cta" id="cbLaunch" ${lobbyTier&&deck.length===DECK_SIZE&&e>=(lobbyTier?lobbyTier.cost:1)?"":"disabled"}>LANCER L'ASSAUT${lobbyTier?` · ${"⚡".repeat(lobbyTier.cost)}`:""}</button>`;
  wrap.querySelectorAll(".ar-step:not(.locked)").forEach(b=> b.onclick=()=>{ lobbyTier=ARENAS[+b.dataset.a]; renderCombat(); });
  const pick=wrap.querySelector("#squadPick");
  const mine=CARDS.filter(c=>owned.has(c.id)).sort((a,b)=>cardRarity(b).score-cardRarity(a).score);
  mine.forEach(c=>{
    const el=buildCard(c,{noClick:true});
    el.insertAdjacentHTML("beforeend", typeBadge(c));
    const ab=cardCombat(c).abilityDef;
    el.insertAdjacentHTML("beforeend", `<span class="abadge">${ab.ico}</span>`);
    if(deck.includes(c.id)) el.classList.add("sel");
    el.onclick=()=>{
      const d=getDeck(); const i=d.indexOf(c.id);
      if(i>-1) d.splice(i,1);
      else if(d.length<DECK_SIZE) d.push(c.id);
      saveProg();
      renderCombat();
    };
    pick.appendChild(el);
  });
  const go=wrap.querySelector("#cbLaunch"); if(go) go.onclick=startDuel;
}
function renderBattle(wrap){
  const d=duel;
  // ----- ÉCRAN DE FIN -----
  if(d.over){
    const t={victory:["🏆","VICTOIRE","Tu fais main basse sur le territoire."],
             defeat:["💥","DÉFAITE","Ton escouade bat en retraite…"],
             draw:["🤝","ÉGALITÉ","Personne ne cède le terrain."]}[d.outcome];
    wrap.innerHTML=`
      <div class="cb-result">
        <span class="cr-ico">${t[0]}</span>
        <h2>${t[1]}</h2>
        <p>${t[2]}</p>
        <div class="cr-score">${d.sm} — ${d.sf}</div>
        <div class="cr-cash">+💵 ${fmtCash(d.cashWon)}${d.streakBonus?`<small class="cr-streak">dont +${d.streakBonus} de série (🔥 ${prog.winStreak})</small>`:""}</div>
        ${d.promotedTo?`<div class="cr-promo">
          <span class="crp-kicker">PROMOTION !</span>
          <span class="crp-arena">${d.promotedTo.ico} ARÈNE ${d.promotedTo.id+1} — ${d.promotedTo.name}</span>
          <small>${d.promo&&d.promo.cash?`+${fmtCash(d.promo.cash)} 💵`:""}${d.promo&&d.promo.packs?` · +${d.promo.packs} 📦`:""}</small>
        </div>`:""}
        <div class="reveal-actions">
          <button class="btn btn-primary" id="cbAgain">REJOUER</button>
          <button class="btn btn-ghost" id="cbQuit">RETOUR</button>
        </div>
      </div>`;
    wrap.querySelector("#cbAgain").onclick=()=>{ duel=null; renderCombat(); };
    wrap.querySelector("#cbQuit").onclick=quitDuel;
    return;
  }
  // ----- MANCHE EN COURS -----
  const pips=(n,max,who)=>Array.from({length:3},(_,i)=>`<i class="${i<n?"on "+who:""}"></i>`).join("");
  const foeMeta=cardCombat(d.foePick||d.reveal.theirs);
  const foeCard=d.foePick||d.reveal.theirs;
  wrap.innerHTML=`
    <div class="cb-battle">
      <div class="cb-score">
        <div class="cbs me"><small>TOI</small>${pips(d.sm,3,"me")}</div>
        <div class="cb-round">MANCHE ${d.round}/5</div>
        <div class="cbs foe"><small>${d.tier.name}</small>${pips(d.sf,3,"foe")}</div>
      </div>
      <div class="cb-axis" style="--ac:${d.axis.color}">
        <span class="ca-ico">${d.axis.ico}</span>
        <span class="ca-name">${d.axis.label.toUpperCase()}</span>
        <small>la meilleure stat ${d.axis.label} gagne la manche</small>
        ${d.round<5?`<span class="ca-next">à suivre : ${d.axisQueue[d.round].ico} ${d.axisQueue[d.round].label}</span>`:""}
      </div>
      <div class="cb-foeplay">
        <div class="cb-foeplay-card" id="cbFoeCard"></div>
        <div class="cb-foeplay-info">
          <small>L'ADVERSAIRE JOUE</small>
          <b>${foeCard.name}</b>
          <span class="fp-type" style="--tc:${foeMeta.typeDef.color}">${foeMeta.typeDef.ico} ${foeMeta.typeDef.label}</span>
          <span class="fp-ab">${foeMeta.abilityDef.ico} ${foeMeta.abilityDef.label} — ${foeMeta.abilityDef.desc}</span>
          <span class="fp-stat">${d.axis.ico} ${d.axis.label} : <b style="color:${d.axis.color}">${foeCard.stats[d.axis.key]}</b>${d.tier.bias>1?` <i>(+${Math.round((d.tier.bias-1)*100)} % ${d.tier.name.toLowerCase()})</i>`:""}</span>
        </div>
      </div>
      <p class="cb-hint">${d.reveal?"":"Réponds avec la bonne carte ↓"}</p>
      <div class="cb-my-row" id="cbMine"></div>
      <div class="cb-reveal hidden" id="cbReveal"></div>
    </div>`;
  // carte adverse jouée (face visible)
  const fc=buildCard(foeCard,{noClick:true});
  fc.insertAdjacentHTML("beforeend", typeBadge(foeCard));
  wrap.querySelector("#cbFoeCard").appendChild(fc);
  // ta main : cartes restantes avec type, stat de l'axe et indicateur de match-up
  const myRow=wrap.querySelector("#cbMine");
  d.squad.forEach(c=>{
    const el=buildCard(c,{noClick:true});
    const meta=cardCombat(c);
    el.classList.add("cb-mini","mine");
    if(d.used[c.id]) el.classList.add("spent");
    el.insertAdjacentHTML("beforeend", typeBadge(c));
    // match-up de type contre la carte adverse jouée
    let mu="";
    if(!d.used[c.id] && d.foePick){
      const tm=typeMult(meta.type, foeMeta.type);
      mu = tm>1 ? `<span class="mu adv">▲</span>` : (typeMult(foeMeta.type,meta.type)>1 ? `<span class="mu dis">▼</span>` : "");
    }
    el.insertAdjacentHTML("beforeend",
      `<span class="axval" style="color:${d.axis.color}">${c.stats[d.axis.key]}</span>${mu}
       <span class="abadge" title="${meta.abilityDef.desc}">${meta.abilityDef.ico}</span>`);
    if(!d.reveal && !d.used[c.id]) el.onclick=()=>playRound(c.id);
    myRow.appendChild(el);
  });
  // panneau de révélation de la manche
  if(d.reveal){
    const r=d.reveal;
    const rv=wrap.querySelector("#cbReveal");
    rv.classList.remove("hidden");
    const verdict={win:"✅ Manche gagnée",lose:"❌ Manche perdue",tie:"🤝 Égalité",
      winblocked:"🚪 Victoire annulée par l'esquive adverse",loseblocked:"🚪 Défaite annulée par ton esquive"}[r.res];
    rv.innerHTML=`
      <div class="rv-row">
        <div class="rv-side ${(r.res==='win')?'winner':''}">
          <b>${r.mine.name}</b><span class="rv-val" style="color:${d.axis.color}">${r.mv}</span>
        </div>
        <span class="rv-x">VS</span>
        <div class="rv-side ${(r.res==='lose')?'winner':''}">
          <b>${r.theirs.name}</b><span class="rv-val" style="color:${d.axis.color}">${r.tv}</span>
        </div>
      </div>
      ${r.notes.length?`<div class="rv-notes">${r.notes.map(n=>`<span>${n}</span>`).join("")}</div>`:""}
      <div class="rv-verdict ${r.res.startsWith('win')?'win':r.res.startsWith('lose')?'lose':'tie'}">${verdict}</div>
      <button class="ob-cta" id="rvNext">${(d.sm>=3||d.sf>=3||d.round>=5)?"VOIR LE RÉSULTAT":"MANCHE SUIVANTE"}</button>`;
    rv.querySelector("#rvNext").onclick=nextRound;
  }
}

/* =====================================================================
   SUCCÈS / PROGRESSION — objectifs qui récompensent en cash, boosters
   gratuits, et débloquent de NOUVEAUX TYPES de boosters.
   ===================================================================== */
function famDoneCount(){
  return Object.keys(FAMILIES).filter(f=>{
    const mem=CARDS.filter(x=>x.family===f);
    return mem.length>0 && mem.every(x=>owned.has(x.id));
  }).length;
}
const ACHIEVEMENTS=[
  { id:"first",   ico:"✂️", name:"Première déchirure",  desc:"Ouvrir ton premier dossier",
    prog:()=>[Math.min(prog.packsOpened,1),1],   reward:{cash:100} },
  { id:"coll10",  ico:"🗂️", name:"Petit fichier",        desc:"Posséder 10 cartes",
    prog:()=>[Math.min(owned.size,10),10],       reward:{cash:150} },
  { id:"open10",  ico:"📦", name:"Ouvreur compulsif",    desc:"Ouvrir 10 dossiers",
    prog:()=>[Math.min(prog.packsOpened,10),10], reward:{cash:200, packs:1} },
  { id:"fam1",    ico:"🤝", name:"Famille soudée",       desc:"Compléter une famille entière",
    prog:()=>[Math.min(famDoneCount(),1),1],     reward:{cash:250, packs:1} },
  { id:"coll25",  ico:"🌍", name:"Réseau mondial",       desc:"Posséder 25 cartes",
    prog:()=>[Math.min(owned.size,25),25],       reward:{cash:300, booster:"international"} },
  { id:"leg3",    ico:"⭐", name:"Panthéon du crime",    desc:"Posséder 3 cartes Légendaires ou mieux",
    prog:()=>[Math.min([...owned].filter(id=>{const c=CARDS.find(x=>x.id===id);return c&&cardRarity(c).score>=450;}).length,3),3],
    reward:{cash:300} },
  { id:"myth",    ico:"💀", name:"El Patrón",            desc:"Posséder une carte Mythique",
    prog:()=>[Math.min([...owned].filter(id=>{const c=CARDS.find(x=>x.id===id);return c&&cardRarity(c).key==="mythic";}).length,1),1],
    reward:{cash:400} },
  { id:"rich",    ico:"💵", name:"Blanchisseur",         desc:"Gagner 5 000 au total",
    prog:()=>[Math.min(prog.totalEarned,5000),5000], reward:{cash:300} },
  { id:"fam5",    ico:"🩸", name:"Les cinq familles",    desc:"Compléter 5 familles entières",
    prog:()=>[Math.min(famDoneCount(),5),5],     reward:{cash:600, booster:"elite"} },
  { id:"coll40",  ico:"🏛️", name:"Empire criminel",      desc:"Posséder 40 cartes",
    prog:()=>[Math.min(owned.size,40),40],       reward:{cash:500, packs:2} },
  { id:"win1",    ico:"🥊", name:"Premier sang",         desc:"Gagner un combat",
    prog:()=>[Math.min(prog.wins||0,1),1],       reward:{cash:200} },
  /* ---- palier difficile : contenu exclusif ---- */
  { id:"win25",   ico:"⚔️", name:"Seigneur de guerre",   desc:"Gagner 25 combats",
    prog:()=>[Math.min(prog.wins||0,25),25],     reward:{cash:1000, cos:"ti:warlord"} },
  { id:"streak7", ico:"📅", name:"Fidèle au poste",      desc:"Série de connexion de 7 jours",
    prog:()=>[Math.min(prog.daily?.streak||0,7),7], reward:{cash:500, packs:1} },
  { id:"open25",  ico:"🔪", name:"Insatiable",           desc:"Ouvrir 25 dossiers",
    prog:()=>[Math.min(prog.packsOpened,25),25], reward:{cash:400} },
  { id:"coll50",  ico:"🌐", name:"Cartel global",        desc:"Posséder 50 cartes",
    prog:()=>[Math.min(owned.size,50),50],       reward:{cash:600, booster:"noir"} },
  { id:"fam10",   ico:"🏟️", name:"La Commission",        desc:"Compléter 10 familles entières",
    prog:()=>[Math.min(famDoneCount(),10),10],   reward:{cash:800, cos:"th:onyx"} },
  { id:"legAll",  ico:"🌟", name:"Panthéon complet",     desc:"Posséder toutes les Légendaires et Mythiques",
    prog:()=>{const all=CARDS.filter(c=>cardRarity(c).score>=450); return [all.filter(c=>owned.has(c.id)).length, all.length];},
    reward:{cash:700, cos:"av:👁️"} },
  { id:"rich20k", ico:"🏦", name:"Empire financier",     desc:"Gagner 20 000 au total",
    prog:()=>[Math.min(prog.totalEarned,20000),20000], reward:{cash:1000, cos:"ti:baron"} },
  { id:"arena8",  ico:"🏟️", name:"Le Trône",             desc:"Atteindre la dernière arène",
    prog:()=>[Math.min(getArena().lvl,ARENAS.length-1),ARENAS.length-1], reward:{cash:1500, cos:"ti:king"} },
  { id:"collAll", ico:"👑", name:"Capo di tutti capi",   desc:"Compléter toute la collection",
    prog:()=>[owned.size,CARDS.length],          reward:{cash:5000, cos:"av:🏆"} },
];
function achState(a){
  if(prog.claimed.includes(a.id)) return "claimed";
  const [v,max]=a.prog();
  return v>=max ? "claimable" : "locked";
}
function rewardLabel(r){
  const parts=[];
  if(r.cash) parts.push("💵 "+fmtCash(r.cash));
  if(r.packs) parts.push("📦 ×"+r.packs);
  if(r.booster){ const b=BOOSTER_TYPES.find(x=>x.id===r.booster); parts.push("🔓 "+(b?b.name:"booster")); }
  if(r.cos){
    const [k,v]=r.cos.split(":");
    const lbl = k==="th" ? "Thème "+(THEMES.find(t=>t.id===v)?.label||v)
              : k==="ti" ? "Titre "+(TITLES.find(t=>t.id===v)?.text||v)
              : "Avatar "+v;
    parts.push("✨ "+lbl+" (exclusif)");
  }
  return parts.join("  ·  ");
}
function claimAch(id){
  const a=ACHIEVEMENTS.find(x=>x.id===id);
  if(!a || achState(a)!=="claimable") return;
  prog.claimed.push(a.id);
  if(a.reward.booster && !prog.unlocked.includes(a.reward.booster)) prog.unlocked.push(a.reward.booster);
  if(a.reward.packs){ bank.packs=Math.min(MAX_PACKS+a.reward.packs, bank.packs+a.reward.packs); saveBank(); }
  if(a.reward.cos){ ensureCos(); if(!profile.cosmetics.includes(a.reward.cos)){ profile.cosmetics.push(a.reward.cos); saveProfile(); } }
  saveProg();
  if(a.reward.cash) addCash(a.reward.cash);
  if(navigator.vibrate) navigator.vibrate([15,30,40]);
  toast("🏆 "+a.name+" — récompense récupérée !");
  renderAwards(); updateAwardsBadge();
}
function updateAwardsBadge(){
  const tab=document.getElementById("tabAwards"); if(!tab) return;
  const n=ACHIEVEMENTS.filter(a=>achState(a)==="claimable").length;
  tab.classList.toggle("has-dot", n>0);
}
function renderAwards(){
  const wrap=document.getElementById("awardsWrap"); if(!wrap) return;
  const done=ACHIEVEMENTS.filter(a=>achState(a)==="claimed").length;
  wrap.innerHTML=`
    <div class="aw-head">
      <h2>🏆 SUCCÈS</h2>
      <p>Accomplis des objectifs pour gagner du cash, des boosters gratuits
      et débloquer de <b>nouveaux types de dossiers</b>.</p>
      <div class="aw-meter"><i style="width:${Math.round(done/ACHIEVEMENTS.length*100)}%"></i></div>
      <small>${done}/${ACHIEVEMENTS.length} accomplis · ${fmtCash(prog.totalEarned)} 💵 gagnés au total · ${prog.packsOpened} dossiers ouverts</small>
    </div>
    <div id="awList"></div>`;
  const list=wrap.querySelector("#awList");
  // tri : réclamables d'abord, puis en cours, puis terminés
  const order={claimable:0, locked:1, claimed:2};
  [...ACHIEVEMENTS].sort((a,b)=>order[achState(a)]-order[achState(b)]).forEach(a=>{
    const st=achState(a); const [v,max]=a.prog();
    const el=document.createElement("div");
    el.className="aw "+st;
    el.innerHTML=`
      <div class="aw-ico">${a.ico}</div>
      <div class="aw-body">
        <div class="aw-name">${a.name}</div>
        <div class="aw-desc">${a.desc}</div>
        <div class="aw-bar"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></div>
        <div class="aw-reward">${rewardLabel(a.reward)}</div>
      </div>
      <div class="aw-side">
        ${st==="claimable" ? `<button class="aw-claim" data-id="${a.id}">RÉCLAMER</button>`
          : st==="claimed" ? `<span class="aw-done">✓</span>`
          : `<span class="aw-prog">${fmtCash(v)}/${fmtCash(max)}</span>`}
      </div>`;
    list.appendChild(el);
  });
  list.querySelectorAll(".aw-claim").forEach(b=> b.onclick=()=>claimAch(b.dataset.id));
}

/* ===================== NAV ===================== */
function switchView(name){
  document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));
  document.getElementById("view-"+name).classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===name));
  if(name!=="pack") stopBankTicker();   // arrête le compte à rebours hors de l'onglet Ouvrir
  if(name==="families") renderFamilies();
  if(name==="pack") setupPack();
  if(name==="market") renderMarket();
  if(name==="combat") renderCombat();
  if(name==="awards") renderAwards();
  if(name==="info") renderInfo();
  window.scrollTo(0,0);
}
document.querySelectorAll(".tab").forEach(t=> t.onclick=()=>switchView(t.dataset.view));

/* ===================== INIT ===================== */
// ouverture de la fiche profil depuis le header
document.getElementById("profileBtn").onclick=openProfile;
document.getElementById("profileModal").addEventListener("click",e=>{
  if(e.target.hasAttribute("data-pclose")||e.target.id==="profileModal")
    document.getElementById("profileModal").classList.add("hidden");
});
document.getElementById("cosmeticsModal").addEventListener("click",e=>{
  if(e.target.hasAttribute("data-cclose")||e.target.id==="cosmeticsModal")
    document.getElementById("cosmeticsModal").classList.add("hidden");
});
document.getElementById("dailyModal").addEventListener("click",e=>{
  if(e.target.hasAttribute("data-dclose")||e.target.id==="dailyModal")
    document.getElementById("dailyModal").classList.add("hidden");
});

renderFilters(); renderGrid(); renderCash();

// boutons d'achat de booster (argent sale)
document.getElementById("buyBtn").onclick=buyPack;
document.getElementById("buyBtnBig").onclick=buyPack;

/* démarrage : cloud (Supabase) si configuré, sinon mode local */
async function boot(){
  if(cloudActive()){
    // retour depuis un lien de réinitialisation de mot de passe
    Cloud.onRecovery(()=> showResetPassword());
    const isRecovery = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search);
    try{
      const u=await Cloud.init();
      if(isRecovery){ showResetPassword(); return; } // priorité : définir le nouveau mot de passe
      if(u){ await afterAuth(); }      // session existante -> on enchaîne
      else { showAuth("login"); }      // pas connecté -> écran auth
    }catch(e){ console.warn("[boot]",e); showAuth("login"); }
  } else {
    // mode local (sans backend)
    if(!profile){ showOnboarding(); } else { renderProfileHeader(); setTimeout(checkDaily,600); }
  }
}
boot();

// service worker (PWA offline)
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}
