# -*- coding: utf-8 -*-
"""講義ノート(1回=1ページ)生成用の部品。
各回のデータ(dict)を共通テンプレートでHTMLカードに変換する。
"""
import html as _h

YT = 'https://www.youtube.com/watch?v='


def yen(v):
    if v is None or v == '':
        return ''
    if isinstance(v, (int, float)):
        return '¥{:,}'.format(int(v))
    return str(v)


def sw(rows, note=None):
    """仕訳テーブル。rows=[(借方科目,金額,貸方科目,金額),...] 空欄は ''"""
    o = ['<table class="sw">', '<tr><th class="dh" colspan="2">借方</th><th class="ch" colspan="2">貸方</th></tr>']
    for d, da, c, ca in rows:
        o.append('<tr><td class="dept">%s</td><td class="amt">%s</td><td class="credt">%s</td><td class="amt">%s</td></tr>' % (d, yen(da), c, yen(ca)))
    if note:
        o.append('<tr><td colspan="4" style="background:#fafaf7;font-size:12px;color:#585d63">%s</td></tr>' % note)
    o.append('</table>')
    return '\n'.join(o)


def tbl(head, rows):
    o = ['<table class="tbl">', '<tr>' + ''.join('<th>%s</th>' % x for x in head) + '</tr>']
    for r in rows:
        o.append('<tr>' + ''.join('<td>%s</td>' % x for x in r) + '</tr>')
    o.append('</table>')
    return '\n'.join(o)


def F(t):
    return '<div class="formula">%s</div>' % t


def tip(t):
    return '<div class="tip">💡 %s</div>' % t


def warn(t):
    return '<div class="warn">⚠️ %s</div>' % t


def H(t):
    return '<h4>%s</h4>' % t


def P(t):
    return '<p>%s</p>' % t


def ul(items):
    return '<ul>' + ''.join('<li>%s</li>' % x for x in items) + '</ul>'


def ex(title, q, steps, calc, ans, why):
    """例題:問題→手順→計算式→答え→なぜ?(アコーディオン)"""
    o = ['<div class="example">',
         '<div class="ex-head"><span class="ex-tag">例題</span><b>%s</b></div>' % title,
         '<div class="ex-body">',
         '<p class="ex-q">%s</p>' % q,
         '<details class="ansbox"><summary>解答・解説を見る</summary>',
         '<div class="ansbox-body">',
         '<p class="ex-lbl">① 手順</p>',
         '<ol class="ex-step">' + ''.join('<li>%s</li>' % s for s in steps) + '</ol>']
    if calc:
        o.append('<p class="ex-lbl">② 計算式</p>')
        o.append(calc if calc.startswith('<') else F(calc))
    o.append('<p class="ex-lbl">③ 答え</p>')
    o.append('<p class="ex-ans">%s</p>' % ans)
    o.append('<p class="ex-why"><b>④ なぜ?</b> %s</p>' % why)
    o += ['</div>', '</details>', '</div>', '</div>']
    return '\n'.join(o)


def card(L, kind):
    """L: dict  kind: 'sho' or 'ko'"""
    vids = L.get('vids', [])
    links = []
    for v in vids:
        vid, label, length, member = v
        badge = '<span class="lbadge m">メンバー限定</span>' if member else '<span class="lbadge f">無料</span>'
        links.append('<a href="%s%s" target="_blank" rel="noopener">▶ %s</a> <span class="llen">⏱ %s</span> %s' % (YT, vid, label, length, badge))
    o = ['<div class="card acc lec%s" id="%s">' % (' ind' if kind == 'ko' else '', L['id']),
         '<div class="cardhead"><h3><span class="lno">%s</span> %s</h3><span class="freq %s">%s</span></div>' % (L['no'], L['title'], L.get('freq', 's2'), L.get('freqlabel', '')),
         '<div class="lmeta">' + '<br>'.join(links) + '</div>',
         '<div class="lgoal"><b>🎯 この回のゴール</b><span>%s</span></div>' % L['goal']]
    if L.get('terms'):
        o.append(H('📖 用語ミニ辞典'))
        o.append('<dl class="ldict">' + ''.join('<dt>%s</dt><dd>%s</dd>' % (a, b) for a, b in L['terms']) + '</dl>')
    if L.get('flow'):
        o.append(H('🧭 講義の流れ(この回で扱う順番)'))
        o.append('<ol class="steps">' + ''.join('<li>%s</li>' % s for s in L['flow']) + '</ol>')
    if L.get('why'):
        o.append(H('💡 なぜ?(理屈)'))
        o.append(L['why'])
    if L.get('body'):
        o.append(H('✍️ 仕訳・計算の型'))
        o.append('\n'.join(L['body']))
    if L.get('ex'):
        o.append(H('📝 例題(問題→手順→計算式→答え→なぜ?)'))
        o.append('\n'.join(L['ex']))
    if L.get('traps'):
        o.append(H('🚫 ひっかけ・よくあるミス'))
        o.append('<div class="warn"><ul class="ltrap">' + ''.join('<li>%s</li>' % t for t in L['traps']) + '</ul></div>')
    if L.get('summary'):
        o.append('<div class="lsum"><b>📌 3行まとめ</b><ol>' + ''.join('<li>%s</li>' % s for s in L['summary']) + '</ol></div>')
    nx = L.get('next', '')
    rel = L.get('rel', [])
    if nx or rel:
        o.append('<p class="lnext">' + ('➡ <b>次回へ</b>:' + nx if nx else '') + (' 　🔗 関連:' + ' / '.join('<a href="%s">%s</a>' % r for r in rel) if rel else '') + '</p>')
    o.append('<label class="lchk"><input type="checkbox" data-lid="%s-%s"> この回を復習した(チェックはこの端末に保存)</label>' % (kind, L['id']))
    o.append('</div>')
    return '\n'.join(o)


CHK_SCRIPT = '''<script>
(function(){
var KEY='boki2-lec-done';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return {};}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
function upd(){
 document.querySelectorAll('.lprog').forEach(function(p){
  var kind=p.getAttribute('data-kind');
  var boxes=document.querySelectorAll('.lchk input[data-lid^="'+kind+'-"]');
  var n=0;boxes.forEach(function(b){if(b.checked)n++;});
  p.querySelector('b').textContent=n+' / '+boxes.length;
  p.querySelector('i').style.width=(boxes.length?Math.round(n/boxes.length*100):0)+'%';
 });
}
var st=load();
document.querySelectorAll('.lchk input:not([data-bound])').forEach(function(b){
 b.setAttribute('data-bound','1');
 var id=b.getAttribute('data-lid');
 b.checked=!!st[id];
 b.addEventListener('change',function(){var o=load();o[id]=b.checked;save(o);upd();if(b.checked&&window.showToast)showToast('復習済みにしました ✅');});
});
upd();
})();
</script>'''
