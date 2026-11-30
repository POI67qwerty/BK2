# 簿記2級 合格まとめノート(分割版サイト)

商業簿記・工業簿記の論点まとめ + 実戦ドリル + 用語集の学習サイトです。

## ファイル構成

```
├── index.html                  … トップページ(各ページへの導線カード)
├── allinone.html               … 全ページ1ファイル版(ビルド生成物・プレビュー/配布用)
├── css/
│   └── style.css               … 共通スタイルシート
├── js/
│   ├── common.js               … 共通スクリプト(ナビ・ページャー・用語検索)
│   └── quiz.js                 … 実戦ドリルの問題データ+採点エンジン
├── pages/
│   ├── exam.html               … 試験の全体像
│   ├── sho-boki-1.html         … 商業簿記① 仕訳の基礎力
│   ├── sho-boki-2.html         … 商業簿記② 連結・本支店・税効果
│   ├── sho-boki-3.html         … 商業簿記③ 決算(精算表)
│   ├── ko-boki-1.html          … 工業簿記① 基礎・費目別
│   ├── ko-boki-2.html          … 工業簿記② 原価計算
│   ├── ko-boki-3.html          … 工業簿記③ 標準原価・CVP
│   ├── drill.html              … 実戦ドリル(横並び仕訳入力21問+4択30問)
│   ├── shiwake.html            … 仕訳問題集(空欄記入式40問・印刷可)
│   ├── term-quiz.html          … 用語クイズ(4択42問)
│   ├── strategy.html           … 合格戦略
│   └── glossary.html           … 用語集
├── build.py                    … 分割ファイル→allinone.html 再生成
├── gen_pdf.py                  … PDF(簿記2級合格まとめノート.pdf)再生成
└── 簿記2級合格まとめノート.pdf  … 印刷用PDF(要点+ドリル問題付録)
```

## 使い方

- **ローカルで見る**:フォルダごとダウンロードして `index.html` をブラウザで開く(相対パスで css/js を読み込みます)
- **公開する**:GitHub Pages 等にフォルダごとアップロードすればそのまま動きます(外部依存ゼロ)
- **1ファイルで配る**:`python3 build.py` で生成される `allinone.html` が便利です

> ⚠️ Arenaのワークスペース内プレビューはサンドボックスのため `link`/`script` の相対読み込みができず、
> index.html や pages/ 配下はスタイルなし表示になります。**プレビューで確認するときは allinone.html を開いてください。**
> ダウンロード/公開後は分割版も完全に動作します。

## ページを追加する

1. `pages/` に既存ページ(例:`exam.html`)をコピーして中身(`main`内)を書き換える
2. `js/common.js` の **NAV 配列に1行追加** → 全ページのナビ・ページャーに自動反映
3. `index.html` の cardgrid にカードを追加(任意)
4. `python3 build.py` で allinone.html を更新

## 例題ブロックの書き方(css/style.css の .example)

```html
<div class="example">
<div class="ex-head"><span class="ex-tag">例題</span><b>例題のタイトル</b></div>
<div class="ex-body">
<p class="ex-q">問題文(条件)</p>
<details class="ansbox"><summary>解答・解説を見る</summary>
<div class="ansbox-body">
<ol class="ex-step">
<li>手順1</li><li>手順2</li>
</ol>
<div class="formula">計算式(必須)</div>
<table class="sw">…仕訳(必要なら)…</table>
<p class="ex-ans">答えのまとめ</p>
<p class="ex-why">なぜそうなるのか</p>
</div>
</details>
</div>
</div>
```
答えは `<details>` のアコーディオンで隠れるので、自力で解いてから開けます。

## 数量整理のボックス図(ko-boki-2.html で使用)

```html
<div class="boxfig">
<div class="bf-col"><div class="bf-box in">月初仕掛品 200個</div><div class="bf-box in">当月投入 1,000個</div></div>
<div class="bf-mid">→</div>
<div class="bf-col"><div class="bf-box">完成品 1,000個</div><div class="bf-box wip">月末仕掛品 200個</div></div>
</div>
```

## 問題を追加する

`js/quiz.js` の配列に追記します(カンマ区切りで1オブジェクト=1問)。

仕訳問題(入力式)は `SWQ` へ:
```js
{"cat":"商", "q":"問題文", "d":[["借方科目",金額]], "c":[["貸方科目",金額]],
 "opts":["誤答として出す科目","..."], "exp":"解説"}
```
- `cat` は `商` / `工`(絞り込み用)。借方・貸方とも複数行可 `[["現金",100],["売上割引",50]]`
- `opts` は科目の選択肢に混ぜる誤答(正解科目は自動で追加されます)

択一問題は `QAQ` へ、用語の4択は `js/termquiz.js` の `TQ` へ(書式は同じ):
```js
{"cat":"商", "q":"問題文", "ch":["選択肢1","選択肢2","選択肢3","選択肢4"], "a":"正解の選択肢", "exp":"解説"}
```
- `cat` は quiz.js では `商` / `工` / `計`(計算問題)/ `試`(試験知識)、termquiz.js では `商` / `工`

仕訳問題集の問題は `pages/shiwake.html` 内のリストに追記(カテゴリごとに
`("問題文",[["借方科目",金額]],[["貸方科目",金額]],"解説")` のタプルを追加)。

追記後は `python3 build.py` で allinone.html、`python3 gen_pdf.py` でPDFの問題付録も更新されます。

## PDFを再生成する

```
python3 gen_pdf.py
```
(要 reportlab / M+フォントは `.fonts/` から読み込み)
# BK2
