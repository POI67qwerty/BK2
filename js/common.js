/* 簿記2級 合格まとめノート — 共通スクリプト */
(function(){
"use strict";

/* サイトのページ一覧。ここに1行追加すると全ページのナビとページャーに自動反映されます */
var NAV=[
 ["index.html","🏠 ホーム"],
 ["pages/exam.html","📘 試験の全体像"],
 ["pages/sho-boki-1.html","📗 商業簿記①"],
 ["pages/sho-boki-2.html","📕 商業簿記②"],
 ["pages/sho-boki-3.html","📙 商業簿記③"],
 ["pages/ko-boki-1.html","🏭 工業簿記①"],
 ["pages/ko-boki-2.html","⚙️ 工業簿記②"],
 ["pages/ko-boki-3.html","📊 工業簿記③"],
 ["pages/drill.html","✏️ 実戦ドリル"],
 ["pages/shiwake.html","📓 仕訳問題集"],
 ["pages/term-quiz.html","🔤 用語クイズ"],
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
