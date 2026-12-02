# -*- coding: utf-8 -*-
"""講義ノート2ページを lecture_src/*.py のデータから再生成する。
元ページのhead/topbar/用語ミニ辞典(sword/kword)/総まとめ以降はテンプレートとして保存し維持。"""
import os, re, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from lib import card, CHK_SCRIPT
import sho_a, sho_b, sho_c, ko_a, ko_b, ko_c

CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟'

CHIP = {'sl-16': '無形・研究開発費', 'sl-23': '配当・計数変動', 'sl-30': '株主資本等変動', 'sl-31': '保証債務ほか',
 'kl-13': '部門別①基礎', 'kl-14': '部門別②予定配賦', 'kl-15': '総合①平均法', 'kl-16': '総合②先入先出',
 'kl-17': '総合③度外視法', 'kl-18': '仕損品評価額', 'kl-19': '発生点不明', 'kl-22': '組別・等級別',
 'kl-23': '原価非原価(発展)', 'kl-27': 'シングル/パーシャル', 'kl-30': '感度分析', 'kl-12': '仕損(個別)', 'kl-02': '入門'}

def short(L):
    nums = [int(x) for x in re.findall(r'\d+', L['no'])]
    if len(nums) == 2 and '〜' in L['no']:
        nums = list(range(nums[0], nums[1] + 1))
    head = ''.join(CIRC[n - 1] for n in nums)
    if L['id'] in CHIP:
        return head + CHIP[L['id']]
    t = L['title'].split(' — ')[0]
    t = re.sub(r'[((].*?[))]', '', t).strip()
    if len(t) > 9:
        t = t[:9] + '…'
    return head + t

def build(page, kind, lessons, wordid, finalid, label, total_vids):
    tpl = os.path.join(HERE, 'tpl_' + page)
    src = os.path.join(ROOT, 'pages', page)
    if not os.path.exists(tpl):
        shutil.copy(src, tpl)
    t = open(tpl, encoding='utf-8').read()
    a = t.index('<div class="chips">')
    pre = t[:a]
    w0 = t.index('<div class="card acc" id="%s">' % wordid)
    w1 = t.index('<div class="card acc"', w0 + 10)
    word = t[w0:w1]
    f0 = t.index('<div class="card acc" id="%s">' % finalid)
    tail = t[f0:]
    pre = re.sub(r'<p class="lead">.*?</p>',
        '<p class="lead">YouTube「%s」(ふくしままさゆき氏・全35回)を<b>1回=1ページ</b>のつもりで追った詳説版です(前編・後編に分かれた回は1枚にまとめています)。各回とも「🎯ゴール → 📖用語ミニ辞典 → 🧭講義の流れ → 💡なぜ? → ✍️仕訳・計算の型 → 📝例題 → 🚫ひっかけ → 📌3行まとめ」の順。動画を見る前の予習にも、見た後の復習にも使えます。各回の ▶ リンクから動画へ移動できます(<span class="lbadge m">メンバー限定</span>はチャンネルメンバー向け)。</p>' % label,
        pre, count=1, flags=re.S)
    chips = '<div class="chips">\n<a href="#%s">用語</a>' % wordid + ''.join('<a href="#%s">%s</a>' % (L['id'], short(L)) for L in lessons) + '<a href="#%s">総まとめ</a>\n</div>\n' % finalid
    prog = '<div class="lprog" data-kind="%s"><span>📈 復習の進み具合</span><span class="lbar"><i></i></span><b>0 / %d</b></div>\n' % (kind, len(lessons))
    body = '\n\n'.join(card(L, kind) for L in lessons)
    tail = tail.replace('<div class="pager" data-pager></div>', CHK_SCRIPT + '\n\n<div class="pager" data-pager></div>', 1)
    out = pre + prog + chips + '\n' + word + body + '\n\n' + tail
    open(src, 'w', encoding='utf-8').write(out)
    nv = sum(len(L['vids']) for L in lessons)
    print(page, 'cards', len(lessons), 'videos', nv, 'chars', len(out))
    assert nv == total_vids, (page, nv)

SHO = sho_a.LESSONS + sho_b.LESSONS + sho_c.LESSONS
KO = ko_a.LESSONS + ko_b.LESSONS + ko_c.LESSONS
build('sho-lecture.html', 'sho', SHO, 'sword', 'sfinal', '簿記2級 商業簿記(連結会計以外)\'26年度版', 35)
build('ko-lecture.html', 'ko', KO, 'kword', 'kfinal', '簿記2級 工業簿記\'26年度版', 35)
