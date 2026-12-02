# -*- coding: utf-8 -*-
"""pages/glossary.html を glossary_src のデータから生成する。"""
import os, sys, re, html, collections
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'lecture_src'))
from glib import G, CATS
import gl_sho, gl_ko  # noqa: F401  (データ登録)
import sho_a, sho_b, sho_c, ko_a, ko_b, ko_c

LNO = {}
for L in sho_a.LESSONS + sho_b.LESSONS + sho_c.LESSONS:
    LNO[L['id']] = ('sho-lecture.html', '商簿講義 ' + L['no'])
for L in ko_a.LESSONS + ko_b.LESSONS + ko_c.LESSONS:
    LNO[L['id']] = ('ko-lecture.html', '工簿講義 ' + L['no'])
ren = open(os.path.join(ROOT, 'pages', 'renketsu.html'), encoding='utf-8').read()
for rid in re.findall(r'class="card acc" id="(r\d+)"', ren):
    LNO[rid] = ('renketsu.html', '連結 第%s回' % rid[1:])

# 重複チェック
cnt = collections.Counter(x['name'] for x in G)
dup = [k for k, v in cnt.items() if v > 1]
assert not dup, dup
for x in G:
    if x['l']:
        assert x['l'] in LNO, (x['name'], x['l'])

GL = {k: (lab, g, ic) for k, lab, g, ic in CATS}
E = html.escape


def term(x):
    g = GL[x['cat']][1]
    s = (x['name'] + ' ' + x['yomi'] + ' ' + re.sub('<[^>]+>', '', x['d']) + ' ' + (x['k'] or '') + ' ' + (x['j'] or ''))
    tags = []
    if x['v'] == 2:
        tags.append('<span class="gb n">🧾 2級で初登場</span>')
    else:
        tags.append('<span class="gb r">📘 3級の語・2級で拡張</span>')
    if x['k']:
        tags.append('<span class="gb k">%s</span>' % E(x['k']))
    o = ['<div class="gterm" data-g="%s" data-v="%d" data-y="%s" data-s="%s">' % (g, x['v'], E(x['yomi']), E(s))]
    o.append('<div class="gt-h"><b class="gt-n">%s</b><span class="gt-y">%s</span></div>' % (E(x['name']), E(x['yomi'])))
    o.append('<div class="gt-tags">%s</div>' % ''.join(tags))
    o.append('<p class="gt-d">%s</p>' % E(x['d']))
    if x['j']:
        o.append('<p class="gt-j"><span>仕訳</span>%s</p>' % E(x['j']))
    if x['l']:
        href, lab = LNO[x['l']]
        o.append('<a class="gt-l" href="%s#%s">▶ %s で詳しく</a>' % (href, x['l'], lab))
    o.append('</div>')
    return ''.join(o)


n_all = len(G)
n_new = sum(1 for x in G if x['v'] == 2)
by = collections.OrderedDict((k, []) for k, *_ in CATS)
for x in G:
    by[x['cat']].append(x)
gcount = collections.Counter(GL[x['cat']][1] for x in G)

parts = []
parts.append('<h2><span class="chip g">用語集</span> 簿記2級 用語辞典(全%d語)</h2>' % n_all)
parts.append('<p class="lead">2級で<b>初めて出てくる用語をすべて</b>集めました(<span class="gb n">🧾 2級で初登場</span> %d語)。3級で習った語のうち2級で使い方が広がるもの(<span class="gb r">📘</span> %d語)も入れています。各用語には「どこに表示されるか(BS・PLの区分)」「仕訳の形」と、講義ノートの該当回へのリンクをつけました。<b>ひらがなで検索</b>できます(例:しかかりひん、のれん、さい)。</p>' % (n_new, n_all - n_new))
parts.append('''<div class="gtools">
<input class="search" id="gq" type="search" placeholder="用語・よみ・説明で検索(例:しかかりひん、のれん、差異)" autocomplete="off">
<div class="grow">
<div class="gseg" id="gg"><button data-g="all" class="on">すべて <i>%d</i></button><button data-g="sho">商業簿記 <i>%d</i></button><button data-g="ren">連結 <i>%d</i></button><button data-g="ko">工業簿記 <i>%d</i></button></div>
<label class="gnew"><input type="checkbox" id="gn"> 🧾 2級で初登場だけ</label>
<div class="gseg" id="gs"><button data-s="cat" class="on">分野順</button><button data-s="aiu">あいうえお順</button></div>
</div>
<p class="gcount" id="gc">%d語を表示中</p>
</div>''' % (n_all, gcount['sho'], gcount['ren'], gcount['ko'], n_all))
parts.append('<div class="chips" id="gchips">' + ''.join('<a href="#g-%s">%s %s</a>' % (k, GL[k][2], GL[k][0]) for k in by if by[k]) + '</div>')
parts.append('<div id="glist">')
for k, xs in by.items():
    if not xs:
        continue
    lab, g, ic = GL[k]
    grp = {'sho': '商業簿記', 'ren': '商業簿記・連結', 'ko': '工業簿記'}[g]
    parts.append('<div class="gcat" id="g-%s" data-g="%s"><h3 class="gcat-h"><span class="gcat-i">%s</span>%s<small>%s ・ %d語</small></h3><div class="gterms">' % (k, g, ic, lab, grp, len(xs)))
    parts.append('\n'.join(term(x) for x in xs))
    parts.append('</div></div>')
parts.append('</div>')
parts.append('<div class="gterms" id="gaiu" hidden></div>')
parts.append('<p class="gnone" id="g0" hidden>見つかりませんでした。ひらがなや別の言い方でも検索してみてください。</p>')

JS = r'''<script>
(function(){
var q=document.getElementById('gq');if(!q)return;
var list=document.getElementById('glist'),aiu=document.getElementById('gaiu'),none=document.getElementById('g0'),cnt=document.getElementById('gc');
var terms=Array.prototype.slice.call(document.querySelectorAll('#glist .gterm'));
terms.forEach(function(t){t._home=t.parentNode;});
var st={g:'all',n:false,s:'cat',q:''};
function norm(s){s=(s||'').normalize?s.normalize('NFKC'):s;return s.toLowerCase().replace(/[\u30a1-\u30f6]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60);}).replace(/[\s・()()、。]/g,'');}
terms.forEach(function(t){t._s=norm(t.getAttribute('data-s'));});
function apply(){
 var qq=norm(st.q),n=0;
 terms.forEach(function(t){
  var ok=(st.g==='all'||t.getAttribute('data-g')===st.g)&&(!st.n||t.getAttribute('data-v')==='2')&&(!qq||t._s.indexOf(qq)>=0);
  t.hidden=!ok;if(ok)n++;
 });
 if(st.s==='aiu'){
  if(aiu.hidden){
   terms.slice().sort(function(a,b){return a.getAttribute('data-y').localeCompare(b.getAttribute('data-y'),'ja');}).forEach(function(t){aiu.appendChild(t);});
   aiu.hidden=false;list.hidden=true;
  }
 }else if(!aiu.hidden){
  terms.forEach(function(t){t._home.appendChild(t);});aiu.hidden=true;list.hidden=false;
 }
 document.querySelectorAll('#glist .gcat').forEach(function(c){
  var v=c.querySelectorAll('.gterm:not([hidden])').length;c.hidden=(v===0);
 });
 document.querySelectorAll('#gchips a').forEach(function(a){
  var c=document.getElementById(a.getAttribute('href').slice(1));a.hidden=!c||c.hidden||st.s==='aiu';
 });
 cnt.textContent=n+'語を表示中'+(st.q?'(「'+st.q+'」で検索)':'');
 none.hidden=n>0;
}
q.addEventListener('input',function(){st.q=q.value.trim();apply();});
document.querySelectorAll('#gg button').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('#gg button').forEach(function(x){x.classList.toggle('on',x===b);});st.g=b.getAttribute('data-g');apply();});});
document.querySelectorAll('#gs button').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('#gs button').forEach(function(x){x.classList.toggle('on',x===b);});st.s=b.getAttribute('data-s');apply();});});
document.getElementById('gn').addEventListener('change',function(e){st.n=e.target.checked;apply();});
document.querySelectorAll('#gchips a').forEach(function(a){a.addEventListener('click',function(e){
 var el=document.getElementById(a.getAttribute('href').slice(1));if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth',block:'start'});}});});
apply();
})();
</script>'''

src = os.path.join(ROOT, 'pages', 'glossary.html')
tpl = os.path.join(HERE, 'tpl_glossary.html')
if not os.path.exists(tpl):
    import shutil
    shutil.copy(src, tpl)
p = open(tpl, encoding='utf-8').read()
a = p.index('<nav class="crumb">')
a = p.index('</nav>', a) + len('</nav>')
b = p.index('<div class="pager"')
out = p[:a] + '\n' + '\n'.join(parts) + '\n' + JS + '\n' + p[b:]
out = re.sub(r'<title>.*?</title>', '<title>用語集(2級の新出用語 全%d語) | 簿記2級 合格まとめノート</title>' % n_all, out)
open(src, 'w', encoding='utf-8').write(out)
print('glossary terms', n_all, 'new2', n_new, 'groups', dict(gcount), 'chars', len(out))
