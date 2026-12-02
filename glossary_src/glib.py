# -*- coding: utf-8 -*-
G = []
CATS = [
 # key, label, group, icon
 ('kin', '現金・預金', 'sho', '🏦'),
 ('shohin', '商品売買・収益認識', 'sho', '📦'),
 ('saiken', '債権・債務・手形', 'sho', '📄'),
 ('kotei', '有形固定資産', 'sho', '🏢'),
 ('mukei', '無形固定資産・リース・研究開発', 'sho', '💡'),
 ('yuka', '有価証券', 'sho', '📈'),
 ('hikiate', '貸倒れ・引当金', 'sho', '🛡️'),
 ('jun', '純資産・株式会社', 'sho', '🏛️'),
 ('gaika', '外貨換算', 'sho', '💱'),
 ('zei', '税金・税効果会計', 'sho', '🧮'),
 ('kessan', '決算・財務諸表の表示', 'sho', '📊'),
 ('honshi', '本支店・合併・給与', 'sho', '🏬'),
 ('ren', '連結会計', 'ren', '🔗'),
 ('kkiso', '工業簿記の基礎', 'ko', '🏭'),
 ('hi', '材料費・労務費・経費', 'ko', '🧱'),
 ('seikan', '製造間接費・部門別計算', 'ko', '⚙️'),
 ('kobetsu', '個別原価計算', 'ko', '📋'),
 ('sogo', '総合原価計算', 'ko', '🔄'),
 ('hyojun', '標準原価計算', 'ko', '🎯'),
 ('cvp', 'CVP分析・直接原価計算', 'ko', '📉'),
 ('koujo', '本社工場会計・営業費', 'ko', '🏗️'),
]
_cur = [None]


def c(key):
    assert key in [k for k, *_ in CATS], key
    _cur[0] = key


def t(name, yomi, d, l=None, k=None, j=None, v=2):
    G.append(dict(name=name, yomi=yomi, d=d, l=l, k=k, j=j, v=v, cat=_cur[0]))
