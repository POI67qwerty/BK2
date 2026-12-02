/* 簿記2級 合格まとめノート — 共通スクリプト */
(function(){
"use strict";

/* サイトのページ一覧。ここに1行追加すると全ページのナビとページャーに自動反映されます */
var NAV=[
 ["index.html","🏠 ホーム"],
 ["pages/exam.html","📘 試験の全体像"],
 ["pages/fig.html","📊 図解センター"],
 ["pages/sho-boki-1.html","📗 商業簿記①"],
 ["pages/sho-boki-2.html","📕 商業簿記②"],
 ["pages/renketsu.html","🔗 連結会計","動画10回"],
 ["pages/sho-boki-3.html","📙 商業簿記③"],
 ["pages/sho-lecture.html","📝 商簿講義ノート","動画35回"],
 ["pages/ko-boki-1.html","🏭 工業簿記①"],
 ["pages/ko-boki-2.html","⚙️ 工業簿記②"],
 ["pages/ko-boki-3.html","📊 工業簿記③"],
 ["pages/ko-lecture.html","📝 工簿講義ノート","動画35回"],
 ["pages/drill.html","✏️ 実戦ドリル"],
 ["pages/shiwake.html","📓 仕訳問題集"],
 ["pages/term-quiz.html","🔤 用語クイズ"],
 ["pages/mock.html","🏆 本試験形式模試","自動採点"],
 ["pages/strategy.html","🎯 合格戦略"],
 ["pages/glossary.html","📖 用語集"]
];

/* グローバルナビ(data-root付きのnav.tabsがあればリンクを自動生成) */
var nav=document.querySelector('nav.tabs[data-root]');
if(nav){
 var root=nav.getAttribute('data-root')||"";
 var cur=nav.getAttribute('data-current')||"";
 var h="";
 for(var i=0;i<NAV.length;i++){
  var n=NAV[i];
  var active=(cur===n[0])||(cur===""&&n[0]==="index.html");
  h+='<a href="'+root+n[0]+'"'+(active?' class="active"':'')+'>'+n[1]+'</a>';
 }
 nav.innerHTML=h;
}

/* 前後ページへのページャー */
var pg=document.querySelector('[data-pager]');
if(pg){
 var f=(location.pathname.split('/').pop()||"index.html");
 var idx=-1;
 for(var j=0;j<NAV.length;j++){if(NAV[j][0]==="pages/"+f)idx=j;}
 if(idx>-1){
  var r=(nav&&nav.getAttribute('data-root'))||"";
  var out="";
  if(idx>0){out+='<a href="'+r+NAV[idx-1][0]+'"><span>← 前のページ</span>'+NAV[idx-1][1]+'</a>';}
  else{out+='<a class="dis"><span>　</span>最初のページ</a>';}
  if(idx<NAV.length-1){out+='<a href="'+r+NAV[idx+1][0]+'"><span>次のページ →</span>'+NAV[idx+1][1]+'</a>';}
  else{out+='<a href="'+r+'index.html"><span>トップへ →</span>ホーム</a>';}
  pg.innerHTML=out;
 }
}

/* 用語集の絞り込み検索 */
var gf=document.getElementById('gf');
if(gf){
 gf.addEventListener('input',function(e){
  var q=e.target.value.trim().toLowerCase();
  var terms=document.querySelectorAll('#terms .term');
  for(var k=0;k<terms.length;k++){
   terms[k].style.display=(terms[k].textContent.toLowerCase().indexOf(q)>-1)?"":"none";
  }
 });
}

/* 読書進捗バー + トップへ戻るボタン */
var pbar=document.createElement('div');pbar.className='pbar';document.body.appendChild(pbar);
var tt=document.createElement('button');tt.className='totop';tt.title='トップへ戻る';tt.textContent='↑';
tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
document.body.appendChild(tt);
window.addEventListener('scroll',function(){
 var st=window.scrollY||document.documentElement.scrollTop;
 var dh=document.documentElement.scrollHeight-window.innerHeight;
 pbar.style.width=(dh>0?Math.min(100,st/dh*100):0)+'%';
 if(st>400){tt.classList.add('show');}else{tt.classList.remove('show');}
},{passive:true});

/* 浮動目次(カード見出しから自動生成。全inoneでは表示中のセクションだけ) */
var floatoc=document.createElement('aside');floatoc.className='floatoc';document.body.appendChild(floatoc);
function buildTOC(){
 var scope=document.querySelectorAll('main > section.active .card');
 if(!scope.length){scope=document.querySelectorAll('main .card');}
 var h='<p class="ft-title">このページの目次</p>';
 var count=0;
 scope.forEach(function(card){
  if(!card.id)return;
  var t=card.querySelector('.cardhead h3');
  if(!t)return;
  count++;
  h+='<a href="#'+card.id+'">'+t.textContent+'</a>';
 });
 floatoc.innerHTML=count>1?h:'';
}
buildTOC();
/* タブ切替のあるページ(allinone)では切替時に再構築 */
document.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('nav.tabs button'):null;
 if(b){setTimeout(buildTOC,50);}
});

/* ===== ハンバーガーメニュー + ドロワー(モバイル) ===== */
/* モバイルタブバー(下固定・主要セクションへの切替UI) */
var TABBAR=[
 ["index.html","🏠","ホーム"],
 ["pages/sho-boki-1.html","📗","商簿"],
 ["pages/ko-boki-1.html","🏭","工簿"],
 ["pages/drill.html","✏️","ドリル"],
 ["pages/mock.html","🏆","模試"]
];
/* allinone.html(1ファイル版)では pages/X.html へのリンクをセクション切替に変換する */
var SECID={"index.html":"exam","pages/exam.html":"exam","pages/fig.html":"fig","pages/sho-boki-1.html":"c1","pages/sho-boki-2.html":"c2","pages/renketsu.html":"renketsu","pages/sho-boki-3.html":"c3","pages/sho-lecture.html":"sl","pages/ko-boki-1.html":"k1","pages/ko-boki-2.html":"k2","pages/ko-boki-3.html":"k3","pages/ko-lecture.html":"kl","pages/drill.html":"drill","pages/shiwake.html":"shiwake","pages/term-quiz.html":"termq","pages/mock.html":"mock","pages/strategy.html":"plan","pages/glossary.html":"word"};
var RROOT=nav?nav.getAttribute('data-root')||"":"";
var IS_ALLINONE=document.querySelector('nav.tabs button[data-t]')!==null;
var curPath=nav?nav.getAttribute('data-current')||"":"";

function gotoAllinone(id){
 var secs=document.querySelectorAll('main > section');
 var hit=false;
 for(var i=0;i<secs.length;i++){var on=secs[i].id===id;secs[i].classList.toggle('active',on);if(on)hit=true;}
 var btn=document.querySelector('nav.tabs button[data-t="'+id+'"]');
 if(btn)btn.click();
 if(hit)window.scrollTo({top:0,behavior:'smooth'});
}
function navJump(e){
 var a=e.target.closest('a[data-href]');if(!a)return;
 var href=a.getAttribute('data-href');
 if(!IS_ALLINONE)return; /* 通常ページは本来のリンクで遷移 */
 e.preventDefault();
 var id=SECID[href]||'exam';
 gotoAllinone(id);
 closeDrawer();
}
document.addEventListener('click',navJump);
/* allinone:本文中の「ページ名.html#id」リンクもセクション切替+該当カードへスクロールに変換 */
document.addEventListener('click',function(e){
 if(!IS_ALLINONE||e.defaultPrevented)return;
 var a=e.target.closest?e.target.closest('main a[href]'):null;if(!a||a.hasAttribute('data-href'))return;
 var h=a.getAttribute('href')||'';
 var m=h.match(/^(?:\.\.\/)?(?:pages\/)?([\w-]+)\.html(?:#([\w-]+))?$/);if(!m)return;
 var key=m[1]==='index'?'index.html':'pages/'+m[1]+'.html';
 var id=SECID[key];if(!id)return;
 e.preventDefault();
 gotoAllinone(id);
 if(m[2]){setTimeout(function(){var el=document.getElementById(m[2]);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(function(){el.classList.remove('flash');},1600);}},350);}
});

/* ドロワー本体を生成 */
var dOv=document.createElement('div');dOv.className='drawer-ov';
var dEl=document.createElement('aside');dEl.className='drawer';dEl.setAttribute('aria-hidden','true');
var GROUPS=[
 ["はじめに",1,2],
 ["商業簿記",3,7],
 ["工業簿記",8,11],
 ["演習",12,14],
 ["テスト・直前対策",15,17]
];
var dh='<div class="drawer-head"><span class="flogo">簿</span> 目次からえらぶ<button class="drawer-x" aria-label="閉じる">×</button></div><div class="drawer-body">';
dh+='<a href="'+RROOT+'index.html" data-href="index.html" class="dhome'+(curPath==="index.html"?" act":"")+'">🏠 ホーム</a>';
for(var gi=0;gi<GROUPS.length;gi++){
 dh+='<p class="dgroup">'+GROUPS[gi][0]+'</p>';
 for(var ni=GROUPS[gi][1];ni<=GROUPS[gi][2];ni++){
  var it=NAV[ni];
  dh+='<a href="'+RROOT+it[0]+'" data-href="'+it[0]+'"'+(curPath===it[0]?' class="act"':'')+'>'+it[1]+(it[2]?'<span class="nbadge">'+it[2]+'</span>':'')+'</a>';
 }
}
dh+='</div>';
dEl.innerHTML=dh;
document.body.appendChild(dOv);document.body.appendChild(dEl);
var burger=document.createElement('button');burger.className='navburger';burger.type='button';burger.setAttribute('aria-label','メニューを開く');burger.setAttribute('aria-expanded','false');burger.innerHTML='<span></span><span></span><span></span>';
document.body.appendChild(burger);
function openDrawer(){dEl.classList.add('open');dOv.classList.add('show');burger.classList.add('on');burger.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
function closeDrawer(){dEl.classList.remove('open');dOv.classList.remove('show');burger.classList.remove('on');burger.setAttribute('aria-expanded','false');document.body.style.overflow='';}
burger.addEventListener('click',function(){dEl.classList.contains('open')?closeDrawer():openDrawer();});
dOv.addEventListener('click',closeDrawer);
dEl.querySelector('.drawer-x').addEventListener('click',closeDrawer);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawer();});

/* モバイルタブバー(下固定)を生成 */
var tb=document.createElement('nav');tb.className='tabbar';
var tbh='';
for(var ti=0;ti<TABBAR.length;ti++){
 var t2=TABBAR[ti];
 tbh+='<a href="'+RROOT+t2[0]+'" data-href="'+t2[0]+'"'+(curPath===t2[0]?' class="act"':'')+'><span class="tbi">'+t2[1]+'</span><span class="tbl2">'+t2[2]+'</span></a>';
}
tb.innerHTML=tbh;
document.body.appendChild(tb);

/* ===== フローティング図解ボタン ===== */
var fj=document.createElement('a');fj.className='figjump';fj.textContent='📊 図解を見る';
fj.href=RROOT+'pages/fig.html';fj.setAttribute('data-href','pages/fig.html');
document.body.appendChild(fj);

/* ===== トースト(操作フィードバック) ===== */
window.showToast=function(msg){
 var t=document.querySelector('.toast');
 if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t);}
 t.textContent=msg;
 t.classList.add('show');
 clearTimeout(t._h);
 t._h=setTimeout(function(){t.classList.remove('show');},2600);
};

/* ===== スクロールリビール(カードが入場時にふわっと浮上) ===== */
(function(){
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce||!('IntersectionObserver' in window))return;
 var els=document.querySelectorAll('.card,.pagecard,.stat,.flowstep,.sw-ex,.example,.hero');
 if(!els.length)return;
 var io=new IntersectionObserver(function(entries){
  entries.forEach(function(en){
   if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
  });
 },{threshold:.06,rootMargin:'0px 0px -8% 0px'});
 for(var i=0;i<els.length;i++){
  var el=els[i];
  el.classList.add('rv');
  el.style.transitionDelay=((i%8)*40)+'ms';
  io.observe(el);
 }
})();
})();
