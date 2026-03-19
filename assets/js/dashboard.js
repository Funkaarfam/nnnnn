/* CO3ER DASHBOARD v3 — Gemini AI, Premium templates, Universal AI */
const DC=['Music','Moderation','Economy','Games','Utilities','AI','Leveling','Tickets','Multi-purpose'];
const WC=['Portfolio','Landing Page','Dashboard','E-commerce','Blog','SaaS','Agency','Restaurant','Education','Events'];
const PREMIUM_PRICE={basic:9,pro:19,elite:39};

function getPremiumTier(i){
  if(i%11===0&&i!==0)return'elite';
  if(i%5===0&&i!==0)return'pro';
  if(i%3===0&&i!==0)return'basic';
  return null;
}

const CD_MUSIC=`const{joinVoiceChannel,createAudioPlayer,createAudioResource}=require('@discordjs/voice');
module.exports={name:'play',async execute(interaction){
  const vc=interaction.member.voice.channel;
  if(!vc)return interaction.reply({content:'Join a voice channel!',ephemeral:true});
  const conn=joinVoiceChannel({channelId:vc.id,guildId:interaction.guildId,adapterCreator:interaction.guild.voiceAdapterCreator});
  const player=createAudioPlayer();
  player.play(createAudioResource(stream));
  conn.subscribe(player);
  await interaction.reply({embeds:[{color:0xe8ff4d,title:'▶ Now Playing',description:query}]});
}};`;
const CD_MOD=`const{SlashCommandBuilder,PermissionFlagsBits,EmbedBuilder}=require('discord.js');
module.exports={
  data:new SlashCommandBuilder().setName('ban').setDescription('Ban a member')
    .addUserOption(o=>o.setName('user').setDescription('Target').setRequired(true))
    .addStringOption(o=>o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction){
    const target=interaction.options.getMember('user');
    const reason=interaction.options.getString('reason')??"No reason";
    if(!target.bannable)return interaction.reply({content:"Can't ban.",ephemeral:true});
    await target.ban({reason,deleteMessageSeconds:86400});
    await interaction.reply({embeds:[new EmbedBuilder().setColor('#ef4444').setTitle('Banned').addFields({name:'User',value:target.user.tag},{name:'Reason',value:reason}).setTimestamp()]});
  }
};`;
const CD_ECO=`module.exports={name:'balance',async execute(interaction){
  let acc=await db.getAccount(interaction.user.id)||await db.createAccount(interaction.user.id,{wallet:100,bank:0});
  await interaction.reply({embeds:[{color:0xe8ff4d,title:interaction.user.username+"'s Balance",
    fields:[{name:'Wallet',value:'$'+acc.wallet.toLocaleString(),inline:true},{name:'Bank',value:'$'+acc.bank.toLocaleString(),inline:true}],
    footer:{text:'Earn with /work and /daily'}}]});
}};`;
const CD_AI_BOT=`const{SlashCommandBuilder}=require('discord.js');
const{GoogleGenerativeAI}=require('@google/generative-ai');
const genAI=new GoogleGenerativeAI(process.env.GEMINI_KEY);
module.exports={
  data:new SlashCommandBuilder().setName('ask').setDescription('Ask AI anything')
    .addStringOption(o=>o.setName('q').setDescription('Question').setRequired(true)),
  async execute(interaction){
    await interaction.deferReply();
    const model=genAI.getGenerativeModel({model:'gemini-2.0-flash'});
    const result=await model.generateContent(interaction.options.getString('q'));
    await interaction.editReply({embeds:[{color:0xe8ff4d,title:'AI Response',description:result.response.text().slice(0,2000)}]});
  }
};`;
const CD_PORTFOLIO=`.hero{min-height:100svh;display:grid;place-items:center;background:#0a0a0a;position:relative;overflow:hidden;}
.hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 80% 50% at 50% 0%,rgba(232,255,77,.06),transparent);}
.hero-name{font-size:clamp(3.5rem,10vw,8rem);font-weight:800;letter-spacing:-.055em;
  background:linear-gradient(135deg,#fff 30%,#e8ff4d 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}`;
const CD_DASH=`import{useState}from'react';
export function MetricCard({label,value,delta,color='#e8ff4d'}){
  return(<div className="metric-card">
    <p className="label">{label}</p>
    <p className="value"style={{color}}>{value?.toLocaleString()}</p>
    <span className={delta>=0?'up':'down'}>{delta>=0?'↑':'↓'}{Math.abs(delta)}%</span>
  </div>);
}`;
const CD_SAAS=`import Stripe from'stripe';
import{NextResponse}from'next/server';
import{auth}from'@/lib/auth';
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
export async function POST(req){
  const session=await auth();
  if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const{priceId}=await req.json();
  const checkout=await stripe.checkout.sessions.create({customer_email:session.user.email,line_items:[{price:priceId,quantity:1}],mode:'subscription',success_url:process.env.NEXT_PUBLIC_URL+'/dashboard',cancel_url:process.env.NEXT_PUBLIC_URL+'/pricing'});
  return NextResponse.json({url:checkout.url});
}`;
const CD_LANDING=`<section class="hero">
  <div class="hero-badge"><span class="dot"></span>Now in beta</div>
  <h1>Ship faster.<br><em>Scale smarter.</em></h1>
  <p class="sub">Build, deploy, and grow with confidence.</p>
  <div class="cta"><a href="/signup" class="btn-primary">Get started free</a><a href="/demo" class="btn-ghost">Watch demo</a></div>
</section>`;

const CODE_D={Music:CD_MUSIC,Moderation:CD_MOD,Economy:CD_ECO,Games:CD_ECO,AI:CD_AI_BOT,Utilities:CD_MUSIC,Leveling:CD_ECO,Tickets:CD_MOD,'Multi-purpose':CD_AI_BOT};
const CODE_W={Portfolio:CD_PORTFOLIO,Dashboard:CD_DASH,SaaS:CD_SAAS,'Landing Page':CD_LANDING,'E-commerce':CD_SAAS,Blog:CD_LANDING,Agency:CD_PORTFOLIO,Restaurant:CD_LANDING,Education:CD_DASH,Events:CD_LANDING};

const DI='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z"/></svg>';
const WI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M12 3s3.5 4 3.5 9S12 21 12 21m0-18s-3.5 4-3.5 9S12 21 12 21M3 12h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

let curCat='',allP=[],bookmarks=JSON.parse(localStorage.getItem('co3er-bm')||'[]');
let filter='all',query='',view='grid',tab='library',modalP=null,aiHistory=[];

function slug(s){return s.toLowerCase().replace(/\s+/g,'-');}
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function fmt(t){
  t=t.replace(/```(\w*)\n([\s\S]*?)```/g,(_,l,c)=>'<pre><code class="language-'+(l||'js')+'">'+esc(c.trim())+'</code></pre>');
  t=t.replace(/`([^`]+)`/g,'<code>$1</code>');
  t=t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  t=t.replace(/\*([^*]+)\*/g,'<em>$1</em>');
  t=t.replace(/\n/g,'<br>');
  return t;
}

/* PREMIUM BADGES */
function premiumBadge(tier){
  if(!tier)return'<span class="sc-free-badge">Free</span>';
  const info={basic:{label:'Basic · $9',cls:'basic'},pro:{label:'Pro · $19',cls:'pro'},elite:{label:'Elite · $39',cls:'elite'}};
  const {label,cls}=info[tier];
  return`<span class="sc-premium-badge prem-${cls}">${label}</span>`;
}

window.goPremium=function(e,name,tier,price){
  if(e&&e.stopPropagation)e.stopPropagation();
  sessionStorage.setItem('buying-project',JSON.stringify({name,tier,price}));
  if(window.navigateTo)navigateTo('buying.html');
  else window.location.href='buying.html';
};

/* CAT PICKER */
window.selectCat=function(cat){
  curCat=cat; allP=cat==='discord'?makeDiscord():makeWeb();
  sessionStorage.setItem('co3er-cat',cat);
  document.getElementById('catPicker').classList.remove('show');
  document.getElementById('mainDash').style.display='flex';
  const isD=cat==='discord',cats=isD?DC:WC;
  document.getElementById('pageTitle').textContent=isD?'Discord Bot Library':'Web Dev Library';
  document.getElementById('breadCrumb').textContent=isD?'Discord Bots':'Web Projects';
  const wb=document.getElementById('wb'); wb.className='welcome-banner'+(isD?' discord':'');
  document.getElementById('wbTitle').innerHTML=isD?'<span class="dis">Discord Bot</span> Library':'<span class="acc">Web Development</span> Library';
  document.getElementById('wbDesc').textContent=allP.length+' '+(isD?'Discord bot':'website')+' source files — browse, preview, unlock.';
  document.getElementById('wbIcon').innerHTML=isD?DI:WI;
  document.getElementById('stTotal').textContent=allP.length;
  document.getElementById('stCats').textContent=[...new Set(allP.map(p=>p.cat))].length;
  document.getElementById('stFeat').textContent=allP.filter(p=>p.feat).length;
  const stPrem=document.getElementById('stPrem'); if(stPrem)stPrem.textContent=allP.filter(p=>p.premium).length;
  document.getElementById('navAllBadge').textContent=allP.length;
  updateBmStats();
  const cn=document.getElementById('catNav');
  cn.innerHTML='<div class="dash-nav-label">'+(isD?'Bot Types':'Site Types')+'</div>';
  cats.forEach(c=>{
    const b=document.createElement('button'); b.className='dash-nav-item';
    b.onclick=()=>{switchTab('library');setFilter(slug(c));};
    b.innerHTML='<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="6.5" r="5" stroke="currentColor" stroke-width="1.2"/></svg>'+c+'<span style="margin-left:auto;font-size:10px;color:var(--ink-3);font-family:var(--font-mono)">'+allP.filter(p=>p.cat===c).length+'</span>';
    cn.appendChild(b);
  });
  const fb=document.getElementById('filterBar'),fr=fb.querySelector('.filter-right');
  Array.from(fb.children).forEach(c=>{if(!c.classList.contains('filter-right')&&c.id!=='chip-all')c.remove();});
  cats.forEach(c=>{
    const ch=document.createElement('button');
    ch.className='filter-chip'+(isD?' dc':'');
    ch.id='chip-'+slug(c); ch.textContent=c;
    ch.onclick=()=>setFilter(slug(c));
    fb.insertBefore(ch,fr);
  });
  filter='all'; query='';
  const si=document.getElementById('searchInput'); if(si)si.value='';
  renderProjects();
};
window.openCatPicker=function(){document.getElementById('catPicker').classList.add('show');document.getElementById('mainDash').style.display='none';};

/* FILTERS */
window.setFilter=function(f){
  filter=f;
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
  document.querySelectorAll('.dash-nav-item').forEach(c=>c.classList.remove('active'));
  const el=document.getElementById('chip-'+f); if(el)el.classList.add('active');
  const nm={all:'navAll',featured:'navFeat',recent:'navRecent'};
  if(nm[f]){const nav=document.getElementById(nm[f]);if(nav)nav.classList.add('active');}
  renderProjects();
};
window.doSearch=function(q){query=q.toLowerCase().trim();renderProjects();};
window.setView=function(v){
  view=v;
  document.getElementById('sourceGrid').className='source-grid'+(v==='list'?' list-view':'');
  document.getElementById('vgrid').classList.toggle('active',v==='grid');
  document.getElementById('vlist').classList.toggle('active',v==='list');
};

function getFiltered(){
  let p=allP.slice();
  if(filter==='featured')p=p.filter(x=>x.feat);
  else if(filter==='recent')p=p.filter(x=>x.recent);
  else if(filter==='premium')p=p.filter(x=>x.premium);
  else if(filter==='free')p=p.filter(x=>!x.premium);
  else if(filter!=='all'){const c=filter.replace(/-/g,' ');p=p.filter(x=>x.cat.toLowerCase()===c.toLowerCase());}
  if(query)p=p.filter(x=>[x.n,x.desc,x.cat,x.lang,x.lib,x.auth].some(v=>v.toLowerCase().includes(query)));
  const s=(document.getElementById('sortSel')||{}).value||'default';
  if(s==='stars')p.sort((a,b)=>b.stars-a.stars);
  if(s==='az')p.sort((a,b)=>a.n.localeCompare(b.n));
  if(s==='za')p.sort((a,b)=>b.n.localeCompare(a.n));
  if(s==='featured')p.sort((a,b)=>(b.feat?1:0)-(a.feat?1:0));
  return p;
}

/* TABS */
window.switchTab=function(t){
  tab=t;
  ['library','bookmarks','ai'].forEach(id=>{
    document.getElementById('tab'+id.charAt(0).toUpperCase()+id.slice(1))?.classList.toggle('active',t===id);
    const pId=id==='library'?'libPanel':id==='bookmarks'?'bmPanel':'aiPanel';
    const panel=document.getElementById(pId); if(panel)panel.style.display=t===id?'block':'none';
  });
  document.getElementById('navBm')?.classList.toggle('active',t==='bookmarks');
  document.getElementById('navAI')?.classList.toggle('active',t==='ai');
  document.getElementById('navAll')?.classList.toggle('active',t==='library'&&filter==='all');
  document.getElementById('navAIBtn')?.classList.toggle('active',t==='ai');
  if(t==='bookmarks')renderBookmarks();
  if(t==='ai'&&!aiHistory.length)showAiWelcome();
};

/* BOOKMARKS */
function bmKey(id){return id+'-'+curCat;}
function isBm(id){return bookmarks.indexOf(bmKey(id))!==-1;}
function toggleBm(id){
  const k=bmKey(id);
  if(isBm(id))bookmarks=bookmarks.filter(x=>x!==k); else bookmarks.push(k);
  localStorage.setItem('co3er-bm',JSON.stringify(bookmarks));
  updateBmStats(); return isBm(id);
}
function updateBmStats(){
  const c=bookmarks.filter(k=>k.endsWith('-'+curCat)).length;
  ['stBm','navBmBadge'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=c;});
  const b=document.getElementById('bmTabBadge'); if(b)b.textContent=c?'('+c+')':'';
}
function renderBookmarks(){
  const ids=bookmarks.filter(k=>k.endsWith('-'+curCat)).map(k=>parseInt(k));
  const ps=allP.filter(p=>ids.indexOf(p.id)!==-1);
  document.getElementById('bmCount').innerHTML='<strong>'+ps.length+'</strong> saved project'+(ps.length!==1?'s':'');
  document.getElementById('bmGrid').innerHTML=ps.length?ps.map(buildCard).join(''):'<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--ink-3)"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" style="margin:0 auto 16px;opacity:.15;display:block"><path d="M12 6h24a3 3 0 013 3v30l-15-7.5L9 39V9a3 3 0 013-3z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><h3 style="font-size:16px;color:var(--ink-2);margin-bottom:8px">No bookmarks yet</h3><p style="font-size:13px">Click the bookmark icon on any project</p></div>';
}

/* CARD */
function buildCard(p){
  const isD=p.type==='discord',bm=isBm(p.id),bmFill=bm?'currentColor':'none';
  const prem=p.premium;
  const badge=prem?premiumBadge(prem):'<span class="sc-free-badge">Free</span>';
  const actionBtn=prem
    ?`<button class="sc-action sc-action-buy" onclick="goPremium(event,'${p.n.replace(/'/g,"\\'")}','${prem}',${p.price})">
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M5.5 1.5L7 4.5l3.5.5L8 7.5l.5 3.5-3-1.5-3 1.5.5-3.5L.5 5l3.5-.5z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>Unlock
      </button>`
    :`<a class="sc-action" href="${p.url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M1 5.5h9M6 1.5l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>View
      </a>`;
  return`<div class="source-card ${isD?'dc':''} ${bm?'saved':''} ${prem?'pcard pcard-'+prem:''}" id="card-${p.id}">
    <div class="source-card-top">
      <div class="sc-icon ${isD?'di':'wi'}">${isD?DI:WI}</div>
      <div class="sc-meta"><div class="sc-title">${p.n}</div><div class="sc-author">by ${p.auth}</div></div>
      <div class="sc-acts">
        <button class="sc-btn ${bm?'on':''}" id="bmbtn-${p.id}" onclick="handleBm(event,${p.id})">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="${bmFill}"><path d="M2 1.5h9a.5.5 0 01.5.5v9.5L6.5 9.2 2.5 11.5V2a.5.5 0 01.5-.5z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>
        </button>
        <button class="sc-btn" onclick="openModal(event,${p.id})">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1.5 6.5s2-4 5-4 5 4 5 4-2 4-5 4-5-4-5-4z" stroke="currentColor" stroke-width="1.2"/><circle cx="6.5" cy="6.5" r="1.5" stroke="currentColor" stroke-width="1.2"/></svg>
        </button>
      </div>
    </div>
    <div class="sc-desc">${p.desc}</div>
    <div class="sc-tags">
      <span class="sc-tag lg">${p.lang}</span><span class="sc-tag">${p.lib}</span><span class="sc-tag">${p.cat}</span>
      ${p.feat?'<span class="sc-tag ft">Featured</span>':''}${p.recent?'<span class="sc-tag nw">New</span>':''}
    </div>
    <div class="sc-foot">
      <div style="display:flex;align-items:center;gap:8px">
        <div class="sc-stars"><svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor"><path d="M5.5 1l1.3 2.6 2.9.4-2.1 2.1.5 2.9L5.5 7.8l-2.6 1.2.5-2.9L1.3 4l2.9-.4z"/></svg>${p.stars}</div>
        ${badge}
      </div>
      <div class="sc-foot-right">
        <button class="sc-action sec" onclick="openModal(event,${p.id})">Preview</button>
        ${actionBtn}
      </div>
    </div>
  </div>`;
}

window.renderProjects=function(){
  const ps=getFiltered();
  document.getElementById('resultCount').innerHTML='Showing <strong>'+ps.length+'</strong> of <strong>'+allP.length+'</strong> projects';
  document.getElementById('sourceGrid').innerHTML=ps.length?ps.map(buildCard).join(''):'<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--ink-3)"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" style="margin:0 auto 16px;opacity:.2;display:block"><circle cx="18" cy="18" r="12" stroke="currentColor" stroke-width="1.5"/><path d="M28 28l7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><h3 style="font-size:17px;color:var(--ink-2);margin-bottom:6px">No results</h3><p style="font-size:13px">Try a different search or filter</p></div>';
};

window.handleBm=function(e,id){
  e.stopPropagation();
  const on=toggleBm(id);
  const btn=document.getElementById('bmbtn-'+id),card=document.getElementById('card-'+id);
  const f=on?'currentColor':'none';
  if(btn){btn.className='sc-btn'+(on?' on':'');btn.innerHTML='<svg width="13" height="13" viewBox="0 0 13 13" fill="'+f+'"><path d="M2 1.5h9a.5.5 0 01.5.5v9.5L6.5 9.2 2.5 11.5V2a.5.5 0 01.5-.5z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';}
  if(card)card.classList.toggle('saved',on);
};

/* MODAL */
window.openModal=function(e,id){
  e.stopPropagation();
  const p=allP.find(x=>x.id===id); if(!p)return; modalP=p;
  const bm=isBm(id);
  document.getElementById('mTitle').textContent=p.n;
  document.getElementById('mDesc').textContent=p.desc;
  document.getElementById('mLang').textContent=p.lang;
  const mLink=document.getElementById('mLink'); if(mLink)mLink.href=p.url;
  const codeEl=document.getElementById('mCode');
  const codeWrap=document.getElementById('mCodeWrap');
  const overlay=document.getElementById('mPremiumOverlay');
  codeEl.textContent=p.code;
  codeEl.className='language-'+(p.type==='discord'?'js':'css');
  if(p.premium){
    if(codeWrap)codeWrap.classList.add('blurred');
    if(overlay){overlay.style.display='flex';const t=overlay.querySelector('.mprem-tier');if(t)t.textContent=p.premium+' plan · $'+p.price;}
  } else {
    if(codeWrap)codeWrap.classList.remove('blurred');
    if(overlay)overlay.style.display='none';
  }
  document.getElementById('mMeta').innerHTML=[
    {l:'Category',v:p.cat},{l:'Language',v:p.lang},{l:'Framework',v:p.lib},
    {l:'Author',v:p.auth},{l:'Stars',v:'★ '+p.stars},{l:'Access',v:p.premium?'Premium · $'+p.price:'Free'}
  ].map(m=>'<div class="modal-meta-item"><div class="modal-meta-label">'+m.l+'</div><div class="modal-meta-val">'+m.v+'</div></div>').join('');
  const bb=document.getElementById('mBmBtn');
  bb.className='modal-bm-btn'+(bm?' on':'');
  bb.innerHTML='<svg width="14" height="14" viewBox="0 0 14 14" fill="'+(bm?'currentColor':'none')+'"><path d="M2.5 2h9a1 1 0 011 1v9.5l-5-2.5-5 2.5V3a1 1 0 011-1z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>'+(bm?'Saved':'Save');
  const viewBtn=document.getElementById('mViewBtn');
  if(viewBtn){
    if(p.premium){viewBtn.textContent='Unlock — $'+p.price;viewBtn.className='modal-view-btn modal-buy-btn';viewBtn.onclick=()=>goPremium(null,p.n,p.premium,p.price);}
    else{viewBtn.textContent='View Source';viewBtn.className='modal-view-btn';viewBtn.onclick=()=>window.open(p.url,'_blank');}
  }
  document.getElementById('projectModal').classList.add('open');
  setTimeout(()=>{if(window.hljs&&!p.premium)hljs.highlightElement(codeEl);},50);
};
window.closeModal=function(){document.getElementById('projectModal').classList.remove('open');modalP=null;};
window.modalBm=function(){
  if(!modalP)return;
  const on=toggleBm(modalP.id),f=on?'currentColor':'none';
  document.getElementById('mBmBtn').className='modal-bm-btn'+(on?' on':'');
  document.getElementById('mBmBtn').innerHTML='<svg width="14" height="14" viewBox="0 0 14 14" fill="'+f+'"><path d="M2.5 2h9a1 1 0 011 1v9.5l-5-2.5-5 2.5V3a1 1 0 011-1z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>'+(on?'Saved':'Save');
  const btn=document.getElementById('bmbtn-'+modalP.id);
  if(btn){btn.className='sc-btn'+(on?' on':'');btn.innerHTML='<svg width="13" height="13" viewBox="0 0 13 13" fill="'+f+'"><path d="M2 1.5h9a.5.5 0 01.5.5v9.5L6.5 9.2 2.5 11.5V2a.5.5 0 01.5-.5z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';}
  const card=document.getElementById('card-'+modalP.id); if(card)card.classList.toggle('saved',on);
};
window.copyCode=function(){
  if(modalP?.premium){alert('Unlock this template to copy the source code.');return;}
  navigator.clipboard.writeText(document.getElementById('mCode').textContent).then(()=>{
    const b=document.querySelector('.copy-btn'); b.textContent='Copied!'; b.style.color='var(--accent)';
    setTimeout(()=>{b.textContent='Copy';b.style.color='';},2000);
  });
};

/* AI TAB - UNIVERSAL */
const AI_SUGG=[
  {title:'Debug my code',body:'I have a bug in my JavaScript code, can you help me find it?'},
  {title:'Code review',body:'Can you review this function and suggest improvements?'},
  {title:'Explain concept',body:'Explain how async/await works in JavaScript with examples'},
  {title:'Find a template',body:'Which template should I use for a SaaS landing page?'},
  {title:'Best practices',body:'What are best practices for building a secure REST API?'},
  {title:'Generate code',body:'Write a React hook for managing form state with validation'},
];

window.initAiTab=function(mode,username){if(!aiHistory.length)showAiWelcome(username);};

function showAiWelcome(username){
  const msgs=document.getElementById('aiMessages'); if(!msgs)return;
  const name=username||(window._user?(window._user.displayName||window._user.email.split('@')[0]).split(' ')[0]:'there');
  msgs.innerHTML=`<div class="ai-welcome">
    <div class="ai-welcome-av">🤖</div>
    <div class="ai-welcome-title">Hey ${name}, I'm Co3er AI</div>
    <div class="ai-welcome-sub">Powered by <strong>Gemini 2.0 Flash</strong> — I can help with anything: code, debugging, architecture, career advice, finding templates, or just answering tech questions.</div>
    <div class="ai-sugg-grid">${AI_SUGG.map(s=>`<button class="ai-sugg" onclick="aiUseSugg('${s.body.replace(/'/g,"\\'")}')"><strong>${s.title}</strong>${s.body}</button>`).join('')}</div>
  </div>`;
}

window.aiNewChat=function(){aiHistory=[];showAiWelcome();};
window.aiUseSugg=function(t){const inp=document.getElementById('aiInput');if(inp){inp.value=t;aiSend();}};
window.aiKey=function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend();}};
window.aiResize=function(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,120)+'px';};

window.aiSend=async function(){
  const inp=document.getElementById('aiInput');
  const txt=inp?.value.trim(); if(!txt)return;
  inp.value=''; inp.style.height='auto';
  const welcome=document.getElementById('aiMessages')?.querySelector('.ai-welcome');
  if(welcome)welcome.remove();
  addAiUser(txt);
  aiHistory.push({role:'user',content:txt});
  const sendBtn=document.getElementById('aiSendBtn'); if(sendBtn)sendBtn.disabled=true;
  const tyId=addAiTyping();
  try{
    const systemPrompt=`You are Co3er AI — a knowledgeable, friendly developer assistant embedded in the Co3er Development platform (a marketplace for Discord bot and web development source code templates).

You are a UNIVERSAL assistant — you help with ANYTHING:
- Any programming language or framework
- Code generation, debugging, optimization, code review
- Architecture and system design decisions  
- Career advice for developers
- Explaining technical concepts clearly
- Recommending templates from the Co3er library
- General tech questions and discussions

Always be helpful, practical, and concise. Format code with markdown code blocks. When relevant, mention that Co3er has templates that could help.`;

    const res=await fetch('/api/chat',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({messages:aiHistory.slice(-16),systemPrompt})
    });
    const d=await res.json();
    if(!res.ok)throw new Error(d.error||'HTTP '+res.status);
    const reply=d.reply||"I couldn't process that. Please try again.";
    removeAiTyping(tyId);
    aiHistory.push({role:'assistant',content:reply});
    addAiBot(reply);
  }catch(err){
    removeAiTyping(tyId);
    addAiBot("⚠️ Connection issue. Make sure `GEMINI_API_KEY` is set in your Vercel environment variables, then redeploy.");
  }
  if(sendBtn)sendBtn.disabled=false;
};

function addAiUser(text){
  const m=document.getElementById('aiMessages'); if(!m)return;
  const initials=window._user?(window._user.displayName||window._user.email.split('@')[0]).slice(0,2).toUpperCase():'ME';
  const d=document.createElement('div'); d.className='ai-msg user';
  d.innerHTML=`<div class="ai-msg-av user">${initials}</div><div class="ai-bubble">${esc(text)}</div>`;
  m.appendChild(d); m.scrollTop=m.scrollHeight;
}
function addAiBot(text){
  const m=document.getElementById('aiMessages'); if(!m)return;
  const d=document.createElement('div'); d.className='ai-msg bot';
  d.innerHTML=`<div class="ai-msg-av bot">🤖</div><div class="ai-bubble">${fmt(text)}</div>`;
  m.appendChild(d);
  d.querySelectorAll('pre code').forEach(el=>{if(window.hljs)hljs.highlightElement(el);});
  m.scrollTop=m.scrollHeight;
}
function addAiTyping(){
  const id='aty'+Date.now();
  const m=document.getElementById('aiMessages'); if(!m)return id;
  const d=document.createElement('div'); d.className='ai-msg bot'; d.id=id;
  d.innerHTML=`<div class="ai-msg-av bot">🤖</div><div class="ai-typing"><span class="td"></span><span class="td"></span><span class="td"></span></div>`;
  m.appendChild(d); m.scrollTop=m.scrollHeight; return id;
}
function removeAiTyping(id){const el=document.getElementById(id);if(el)el.remove();}

/* NOTIFICATIONS */
window.toggleNotif=function(e){e.stopPropagation();document.getElementById('notifDrop').classList.toggle('open');};
window.clearNotifs=function(){
  document.querySelectorAll('.notif-item').forEach(i=>i.classList.remove('unread'));
  document.querySelectorAll('.ni-dot').forEach(d=>d.remove());
  const dot=document.getElementById('notifDot'); if(dot)dot.style.display='none';
  document.getElementById('notifDrop').classList.remove('open');
};

/* UI */
window.toggleUserMenu=function(e){e.stopPropagation();document.getElementById('userMenu').classList.toggle('open');};
window.toggleSidebar=function(){document.getElementById('dashSidebar').classList.toggle('open');};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();document.getElementById('searchInput')?.focus();}
  if(e.key==='Escape'){closeModal();document.getElementById('userMenu')?.classList.remove('open');document.getElementById('notifDrop')?.classList.remove('open');document.getElementById('dashSidebar')?.classList.remove('open');}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.dash-user-card'))document.getElementById('userMenu')?.classList.remove('open');
  if(!e.target.closest('#notifBtn')&&!e.target.closest('#notifDrop'))document.getElementById('notifDrop')?.classList.remove('open');
  if(!e.target.closest('.dash-sidebar')&&!e.target.closest('#sbToggle'))document.getElementById('dashSidebar')?.classList.remove('open');
});

/* DATA */
function makeDiscord(){
  const ns=['MusicMaster Pro','SoundWave Bot','GrooveBot','DJ Supreme','BeatBox','NightcoreBot','VinylBot','BasslineBot','AudioWave','HarmonyBot','ShieldBot','GuardDog','SafeSpace','Sentinel','AutoMod Pro','WatcherBot','JusticeBot','PoliceBot','GatekeeperBot','RulesBot','CoinBot','EcoWorld','GoldRush','TradeBot','WealthBot','MarketBot','InvestBot','CryptoEco','RichBot','MoneyMaker','TriviaKing','DuelBot','RPG Quest','CasinoBot','LotteryBot','BattleBot','QuestBot','HangmanBot','WordBot','ChessBot','ToolKit','HelperBot','InfoBot','StatsBot','VoiceHelper','UtilBot','CalcBot','TimeBot','WeatherHelper','URLBot','ChatGPT Bot','AIHelper','SmartBot','BrainBot','Co3erAI','GeminiBot','VisionBot','SummaryBot','TranslatorAI','AutoRespond','LevelUp','RankBot','XPMaster','ProgressBot','AchievBot','ExpBot','CardBot','TrophyBot','MilestoneBot','PrestigeBot','TicketPro','SupportBot','HelpDesk','ClaimBot','IssueTracker','PanelBot','StaffBot','RequestBot','FormBot','ReportBot','WelcomeBot','RolesBot','PollBot','GiveawayBot','AnnouncerBot','InviteBot','EventBot','VoteBot','SurveyBot','RaffleBot','LogBot','AuditBot','BackupBot','MirrorBot','SyncBot','ArchiveBot','SnapshotBot','JournalBot','ActivityBot','RecordBot','NukeBot','PruneBot','SlowMode','LockBot','TempChannel','CleanBot','PurgeBot','MuteBot','WarnBot','KickBot','TranslateBot','LangBot','PolyBot','LocaleBot','MultiLangBot','SpanishBot','FrenchBot','ArabicBot','UrduBot','ChineseBot','WeatherBot','CryptoBot','StockBot','NewsBot','QuoteBot','FactBot','JokeBot','HoroscopeBot','MovieBot','SportBot','ImageBot','MemeBot','AvatarBot','StickerBot','EmojiManager','ArtBot','FilterBot','GeneratorBot','CanvasBot','DrawBot','MinecraftBot','SteamBot','LeagueBot','ValorantBot','FortniteBot','RobloxBot','PubgBot','ApexBot','OWBot','FIFABot','OmniBot','AllInOne','MegaBot','UltraBot','CoreBot','EliteBot','ProBot','MaxBot','NexusBot','FusionBot','ReactionRoles','EmbedBuilder','FormsBot','ApplicationBot','TagBot','RoleMenuBot','CustomCmdBot','AutoRoleBot','ButtonBot','MenuBot','RemindBot','TodoBot','NotesBot','SchedulerBot','CalendarBot','AlarmBot','TaskBot','DeadlineBot','AgendaBot','PlannerBot'];
  const ds=['High-quality audio streaming with queue, filters, and Spotify/YouTube integration.','Advanced moderation with auto-mod, logging, warning systems, and appeals.','Full economy system with shops, jobs, trading, leaderboards, and daily rewards.','Fun interactive games with multiplayer support, score tracking, and rewards.','Essential server utilities including polls, giveaways, and role management.','AI-powered chatbot with Gemini integration and context memory.','XP and leveling system with rank cards, role rewards, and milestones.','Professional ticket system with categories, transcripts, and staff tools.','Complete server management — moderation, music, economy, leveling in one bot.','Multi-language translation supporting 50+ languages with auto-detect.'];
  const ls=['JavaScript','TypeScript','Python','JavaScript','TypeScript'];
  const lb=['discord.js v14','Sapphire','discord.py','Eris','discord.js v14'];
  return ns.map((n,i)=>{const cat=DC[Math.floor(i/10)%DC.length];const pt=getPremiumTier(i);return{id:i+1,n,type:'discord',cat,auth:['co3er','Zaid','Dev Team','Community','Co3er Labs'][i%5],lang:ls[i%ls.length],lib:lb[i%lb.length],desc:ds[Math.floor(i/18)%ds.length],stars:42+Math.floor(Math.abs(Math.sin(i*1.7))*60),feat:i%7===0,recent:i>=ns.length-20,code:CODE_D[cat]||CD_MUSIC,url:'https://github.com/co3er',premium:pt,price:pt?PREMIUM_PRICE[pt]:0};});
}
function makeWeb(){
  const ns=['Minimal Portfolio','Dev Portfolio','Creative Resume','3D Portfolio','Motion Portfolio','Glassmorphism CV','Brutalist Portfolio','Agency Portfolio','Designer Folio','Dark Portfolio','SaaS Landing','App Landing','Startup Hero','Product Launch','Coming Soon','Waitlist Page','PreSale Page','Beta Landing','Feature Showcase','Conversion Pro','Analytics Dash','Admin Panel','CRM Dashboard','Finance Board','Sales Tracker','Kanban Board','Project Manager','Reporting Suite','BI Dashboard','Metrics Center','Modern Shop','Fashion Store','Digital Products','Course Marketplace','SaaS Store','Dropship Pro','Luxury Store','Flash Sales','Subscription Box','Digital Downloads','Tech Blog','Personal Blog','News Portal','Magazine Layout','Travel Blog','Food Blog','Dev Journal','Photo Blog','Essay Site','Micro Blog','SaaS Starter','Auth Boilerplate','Subscription App','Billing Portal','Pricing Page','Onboarding Flow','User Settings','API Docs Site','Changelog Page','Status Page','Creative Agency','Design Studio','Marketing Agency','Digital Agency','Branding Kit','Consulting Site','Law Firm','Architecture Firm','Photo Studio','Art Gallery','Cafe Website','Restaurant Menu','Food Delivery','Bar & Grill','Bakery Site','Cloud Kitchen','Fine Dining','Street Food','Catering Co','Pop-up Resto','Online Course','Bootcamp Site','University Page','Tutor Profile','LMS Dashboard','Kids Learning','Coding School','Language Academy','Skill Platform','Workshop Site','Event Tickets','Conference Page','Festival Site','Wedding Page','RSVP App','Virtual Event','Meetup Site','Concert Page','Award Show','Hackathon Site','Real Estate','Property Listings','Map Explorer','Home Finder','Rental App','Airbnb Clone','Property Detail','Agent Profile','Mortgage Calc','Virtual Tour','Job Board','Freelance Profile','Hire Me Page','Talent Marketplace','Resume Builder','Cover Letter','LinkedIn Clone','Remote Jobs','Intern Portal','Career Page','Music Player','Podcast Site','Video Platform','Streaming Page','Radio App','Lyrics Site','Album Cover','Artist Page','DJ Portfolio','Band Website','Fitness App','Workout Tracker','Nutrition Log','Health Dashboard','Wellness Site','Yoga Studio','Gym Site','Running App','Diet Planner','Mental Health','Weather App','Todo List','Notes App','Calculator','Timer App','Habit Tracker','Expense Tracker','Pomodoro Timer','Flashcards','Mind Map','Crypto Tracker','Stock Widget','Finance Calc','Budget Planner','Invoice Generator','NFT Gallery','DeFi Dashboard','Wallet UI','Trading View','Tax Calculator','Dark Portfolio V2','Aurora Design','Neumorphic UI','3D Product Viewer','Scroll Story','Parallax Site','Interactive Map','Data Viz','Generative Art','Shader Demo'];
  const ds=['Clean responsive portfolio with animations, dark mode, and contact form.','High-converting SaaS landing page with pricing, testimonials, and CTAs.','Full admin dashboard with charts, tables, CRUD ops, and role-based access.','Modern e-commerce with product pages, cart, checkout, and Stripe integration.','SEO-optimized blog with MDX support, syntax highlighting, and newsletter.','Complete SaaS boilerplate with auth, Stripe billing, and team management.','Agency site with scroll animations, project showcase, and testimonials.','Restaurant site with online menu, reservations, and Google Maps.','EdTech platform with course catalog, video player, and progress tracking.','Event site with countdown, ticket sales, schedule, and speaker profiles.'];
  const ls=['HTML/CSS','React','Next.js','Vue.js','Svelte','HTML/CSS','React','Next.js'];
  const lb=['Tailwind','Bootstrap','Vanilla CSS','SASS','Tailwind','Material UI','Styled Components','CSS Modules'];
  return ns.map((n,i)=>{const cat=WC[Math.floor(i/10)%WC.length];const pt=getPremiumTier(i);return{id:i+1,n,type:'web',cat,auth:['co3er','Web Team','UI Lab','Community','Co3er Studio'][i%5],lang:ls[i%ls.length],lib:lb[i%lb.length],desc:ds[Math.floor(i/17)%ds.length],stars:52+Math.floor(Math.abs(Math.sin(i*1.3))*70),feat:i%8===0,recent:i>=ns.length-22,code:CODE_W[cat]||CD_PORTFOLIO,url:'https://github.com/co3er',premium:pt,price:pt?PREMIUM_PRICE[pt]:0};});
}
