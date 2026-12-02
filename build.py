# -*- coding: utf-8 -*-
"""分割ファイルから allinone.html(全ページ1ファイル版)を生成します。

使い方: python3 build.py
ページを追加したら build.py の PAGES にも追加してください。
"""
import re, os

ROOT = os.path.dirname(os.path.abspath(__file__))

css = open(os.path.join(ROOT, 'css/style.css'), encoding='utf-8').read()
common = open(os.path.join(ROOT, 'js/common.js'), encoding='utf-8').read()
quiz = open(os.path.join(ROOT, 'js/quiz.js'), encoding='utf-8').read()
termquiz = open(os.path.join(ROOT, 'js/termquiz.js'), encoding='utf-8').read()

# (ファイル名, タブID, ラベル)
PAGES = [
 ('exam.html',      'exam',  '📘 試験の全体像'),
 ('fig.html',       'fig',   '📊 図解センター'),
 ('sho-boki-1.html','c1',    '📗 商業簿記①'),
 ('sho-boki-2.html','c2',    '📕 商業簿記②'),
 ('renketsu.html',  'renketsu','🔗 連結会計'),
 ('sho-boki-3.html','c3',    '📙 商業簿記③'),
 ('sho-lecture.html','sl',    '📝 商簿講義ノート'),
 ('ko-boki-1.html', 'k1',    '🏭 工業簿記①'),
 ('ko-boki-2.html', 'k2',    '⚙️ 工業簿記②'),
 ('ko-boki-3.html', 'k3',    '📊 工業簿記③'),
 ('ko-lecture.html','kl',    '📝 工簿講義ノート'),
 ('drill.html',     'drill', '✏️ 実戦ドリル'),
 ('shiwake.html',   'shiwake','📓 仕訳問題集'),
 ('term-quiz.html', 'termq', '🔤 用語クイズ'),
 ('mock.html',      'mock',  '🏆 本試験形式模試'),
 ('strategy.html',  'plan',  '🎯 合格戦略'),
 ('glossary.html',  'word',  '📖 用語集'),
]

exam = open(os.path.join(ROOT, 'pages/exam.html'), encoding='utf-8').read()
topbar = re.search(r'<div class="topbar">(.*?)</div>', exam, re.S).group(1)
footer = re.search(r'<footer>(.*?)</footer>', exam, re.S).group(1)


def page_body(fname):
    p = open(os.path.join(ROOT, 'pages', fname), encoding='utf-8').read()
    m = re.search(r'<main>(.*)</main>', p, re.S).group(1)
    m = re.sub(r'<nav class="crumb">.*?</nav>', '', m, flags=re.S)
    m = re.sub(r'<div class="pager"[^>]*>.*?</div>', '', m, flags=re.S)
    return m.strip()


secs = []
buttons = []
for i, (fname, sid, label) in enumerate(PAGES):
    body = page_body(fname)
    act = ' class="active"' if i == 0 else ''
    secs.append('<section id="%s"%s>%s</section>' % (sid, act, body))
    buttons.append('<button data-t="%s"%s>%s</button>' % (sid, act, label))

TABJS = '''(function(){
"use strict";
var btns=document.querySelectorAll('nav.tabs button');
function show(id){
 var secs=document.querySelectorAll('main > section');
 for(var i=0;i<secs.length;i++){secs[i].classList.toggle('active',secs[i].id===id);}
 for(var j=0;j<btns.length;j++){btns[j].classList.toggle('active',btns[j].getAttribute('data-t')===id);}
 window.scrollTo({top:0,behavior:'smooth'});
}
for(var k=0;k<btns.length;k++){(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-t'));});})(btns[k]);}
})();'''

TPL = '''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>簿記2級 合格まとめノート(1ファイル版)</title>
<style>
__CSS__
</style>
</head>
<body>
<div class="topbar">__TOPBAR__</div>
<nav class="tabs">__TABS__</nav>
<main>
__SECS__
</main>
<footer>__FOOTER__</footer>
<script>
__COMMON__
</script>
<script>
__TABJS__
</script>
<script>
__QUIZ__
</script>
<script>
__TERMQ__
</script>
</body>
</html>
'''

html = (TPL.replace('__CSS__', css)
           .replace('__TOPBAR__', topbar)
           .replace('__TABS__', '\n'.join(buttons))
           .replace('__SECS__', '\n\n'.join(secs))
           .replace('__FOOTER__', footer)
           .replace('__COMMON__', common)
           .replace('__TABJS__', TABJS)
           .replace('__QUIZ__', quiz)
           .replace('__TERMQ__', termquiz))

out = os.path.join(ROOT, 'allinone.html')
open(out, 'w', encoding='utf-8').write(html)
print('allinone.html generated:', len(html), 'bytes')
