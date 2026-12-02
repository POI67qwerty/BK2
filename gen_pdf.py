# -*- coding: utf-8 -*-
"""簿記2級 合格まとめノート PDF生成スクリプト"""
import re, json
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                                HRFlowable, KeepTogether, PageBreak)

pdfmetrics.registerFont(TTFont('JP', '/home/user/.fonts/MPLUS1p-Regular.ttf'))
pdfmetrics.registerFont(TTFont('JPB', '/home/user/.fonts/MPLUS1p-Bold.ttf'))

NAVY = colors.HexColor('#1e1b4b'); BLUE = colors.HexColor('#1d4ed8'); RED = colors.HexColor('#b91c1c')
GREY = colors.HexColor('#475569'); INK = colors.HexColor('#1f2937'); LINE = colors.HexColor('#cbd5e1')

S = {
 'title': ParagraphStyle('t', fontName='JPB', fontSize=19, leading=26, textColor=colors.white, backColor=NAVY, borderPadding=(10,10,8,10), spaceAfter=6),
 'sub': ParagraphStyle('s', fontName='JP', fontSize=8.5, leading=13, textColor=GREY, spaceAfter=2),
 'h1': ParagraphStyle('h1', fontName='JPB', fontSize=14, leading=20, textColor=NAVY, spaceBefore=14, spaceAfter=2),
 'h2': ParagraphStyle('h2', fontName='JPB', fontSize=11, leading=16, textColor=BLUE, spaceBefore=9, spaceAfter=2),
 'body': ParagraphStyle('b', fontName='JP', fontSize=9.5, leading=15, textColor=INK, spaceAfter=2),
 'jr': ParagraphStyle('j', fontName='JP', fontSize=9.5, leading=15, textColor=INK, leftIndent=12, spaceAfter=1.5, bulletIndent=2, bulletFontName='JPB', bulletFontSize=8),
 'bl': ParagraphStyle('bl', fontName='JP', fontSize=9.5, leading=15, textColor=INK, leftIndent=12, spaceAfter=1.5, bulletIndent=2, bulletFontName='JP'),
 'warn': ParagraphStyle('w', fontName='JP', fontSize=9, leading=14, textColor=colors.HexColor('#92400e'), backColor=colors.HexColor('#fff7ed'), borderPadding=(4,6,4,6), spaceBefore=4, spaceAfter=4),
 'tip': ParagraphStyle('tp', fontName='JP', fontSize=9, leading=14, textColor=colors.HexColor('#166534'), backColor=colors.HexColor('#f0fdf4'), borderPadding=(4,6,4,6), spaceBefore=4, spaceAfter=4),
 'fm': ParagraphStyle('f', fontName='JPB', fontSize=9.5, leading=15, textColor=INK, backColor=colors.HexColor('#f1f5f9'), borderColor=colors.HexColor('#94a3b8'), borderWidth=0.7, borderPadding=(4,6,4,6), spaceBefore=4, spaceAfter=4),
 'q': ParagraphStyle('q', fontName='JPB', fontSize=9, leading=14, textColor=INK, spaceBefore=5, spaceAfter=1),
 'ans': ParagraphStyle('a', fontName='JP', fontSize=9, leading=13.5, textColor=BLUE, leftIndent=12, spaceAfter=0.5),
 'memo': ParagraphStyle('m', fontName='JP', fontSize=8.2, leading=12, textColor=GREY, leftIndent=12, spaceAfter=2),
 'tbl': ParagraphStyle('tb', fontName='JP', fontSize=8.3, leading=11.5),
 'tblb': ParagraphStyle('tbb', fontName='JPB', fontSize=8.3, leading=11.5),
}

def journal(d, c, memo=''):
    t = '<font color="#1d4ed8"><b>借方</b></font> %s ／ <font color="#b91c1c"><b>貸方</b></font> %s' % (d, c)
    if memo:
        t += ' <font color="#64748b" size="8">— %s</font>' % memo
    return Paragraph(t, S['jr'], bulletText='▶')

def bullet(t):
    return Paragraph(t, S['bl'], bulletText='•')

def table(rows, widths, header=True, font=None):
    data = []
    for i, r in enumerate(rows):
        st = S['tblb'] if (header and i == 0) else S['tbl']
        data.append([Paragraph(str(c), st) for c in r])
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    style = [
        ('GRID', (0,0), (-1,-1), 0.5, LINE),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 2.5), ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 5), ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]
    if header:
        style.append(('BACKGROUND', (0,0), (-1,0), colors.HexColor('#e0e7ff')))
        style.append(('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#f8fafc')]))
    t.setStyle(TableStyle(style))
    return t

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont('JP', 8); canvas.setFillColor(GREY)
    canvas.drawCentredString(A4[0]/2, 22, '簿記2級 合格まとめノート — %d ページ' % doc.page)
    canvas.restoreState()

story = []
W = [60, 240, 55, 55, 60]  # 大問表
FULL = A4[0] - 96

# ============ 表紙・試験概要 ============
story.append(Paragraph('簿記2級 合格まとめノート', S['title']))
story.append(Paragraph('商業簿記・工業簿記の論点総まとめ+問題集(日商簿記2級/2026年11月時点の出題区分表に準拠。2027年3月試験まで適用)', S['sub']))
story.append(HRFlowable(width='100%', thickness=1.5, color=NAVY, spaceAfter=8))

story.append(Paragraph('① 試験の全体像', S['h1']))
story.append(table([
 ['項目','内容'],
 ['試験科目','商業簿記・工業簿記(原価計算を含む)の2科目'],
 ['試験時間/問題数','90分/大問5題以内'],
 ['合格基準','総合得点70%以上(科目別の足切りなし)'],
 ['受験料','5,500円(税込)/ネット試験は事務手数料550円別途'],
 ['実施方法','統一試験(年3回:6月・11月・2月)/ネット試験(CBT・随時、施行休止期間あり)'],
 ['合格率の目安','統一試験15〜25%程度(第173回15.1%)/ネット試験約33%'],
 ['配点の目安','商業簿記60点/工業簿記40点(仕訳問題は合計32点)'],
 [ '勉強時間の目安','約200〜500時間(3級既得なら150〜300時間)'],
], [95, FULL-95]))
story.append(Spacer(1, 5))
story.append(Paragraph('大問別の配点・時間配分・目標点', S['h2']))
story.append(table([
 ['大問','出題内容','配点','目標時間','目標点'],
 ['第1問','商業簿記:仕訳問題5題','20点','15分','16点'],
 ['第2問','商業簿記:連結会計・株主資本等変動計算書などの個別論点','20点','20分','8点'],
 ['第3問','商業簿記:精算表・財務諸表・本支店会計などの決算総合','20点','25分','12点'],
 ['第4問(1)','工業簿記:費目別計算の仕訳3題','12点','8分','12点'],
 ['第4問(2)','工業簿記:個別・総合原価計算・部門別計算など','16点','12分','14点'],
 ['第5問','工業簿記:標準原価・直接原価計算・CVP分析','12点','10分','12点'],
], W))
story.append(Paragraph('解く順番のおすすめ:第1問 → 第4問(1) → 第5問 → 第4問(2) → 第2問 → 第3問。土台で54点を固め、第2問・第3問は残り時間で部分点。', S['tip']))
story.append(Paragraph('2027年4月から区分表改定予定(手形関連の出題縮小・リースの考え方変更・級間移動)。2027年2月試験までは現行範囲。2027年6月以降は公式の新区分表を確認。', S['warn']))

# ============ 商業簿記要点 ============
story.append(Paragraph('② 商業簿記の要点', S['h1']))
story.append(HRFlowable(width='100%', thickness=1, color=BLUE, spaceAfter=4))

story.append(Paragraph('商品売買(三分法・売上原価対立法)', S['h2']))
story += [
 journal('仕入','買掛金','三分法の仕入れ(諸掛は取得価額に加算)'),
 journal('売上原価','仕入','決算整理:当期商品仕入高の振替'),
 journal('仕入','繰越商品','決算整理:期末商品棚卸高の繰越'),
 journal('商品評価損','繰越商品','評価損(表示は必ず売上原価)'),
 journal('棚卸減耗損','繰越商品','減耗(売上原価に含めるor販管費=指示に従う)'),
 journal('売掛金・売上原価','売上・繰越商品','売上原価対立法(販売のつど両方を記録)'),
 Paragraph('売上原価 = 期首商品棚卸高 + 当期商品仕入高 − 期末商品棚卸高', S['fm']),
 Paragraph('商品評価損は必ず売上原価に含めて表示(精算表では借方 仕入/貸方 商品評価損で内訳化)。仕入割戻・仕入割引は売上原価から控除表示。売上側の割戻・割引は変動対価。', S['warn']),
]

story.append(Paragraph('収益認識(契約資産・契約負債・返金負債)', S['h2']))
story += [
 journal('契約資産','売上','履行義務は充足・請求権は未発生(前段階で売掛金の代わり)'),
 journal('現金','契約負債','代金を先に受領(前受金の代わり)→提供時に借方 契約負債/貸方 売上'),
 journal('売上','返金負債','返品・割戻の見積り(実際の返品時は返金負債を消去、商品は借方 商品/貸方 売上原価)'),
]

story.append(Paragraph('手形(裏書・割引・不渡)と電子記録債権', S['h2']))
story += [
 journal('買掛金・受取手形裏書','受取手形裏書・受取手形','裏書譲渡(対照勘定を両建て。縦形式でも同じ流れで)'),
 journal('当座預金・割引料','割引手形','手形の割引(手取額=額面−割引料)'),
 journal('割引手形','受取手形','満期日に取立て済みになったら両建てを解消'),
 journal('不渡手形','受取手形・当座預金','不渡手形=額面+拒絶証書作成費'),
 journal('電子記録債権','売上','電子記録債務での支払は「借方 買掛金/貸方 電子記録債務」'),
 Paragraph('割引料 = 額面 × 割引率 × 割引日数 ÷ 365', S['fm']),
 Paragraph('裏書手形・割引手形は貸倒引当金の計算対象から外れる(対照勘定のため)。手形の更改は旧手形を下ろして新手形を計上(利息付きなら借方に支払利息)。', S['warn']),
]

story.append(Paragraph('貸倒れ・貸倒引当金(差額補充法)', S['h2']))
story += [
 journal('貸倒損失','売掛金','期中の貸倒れ(引当金があれば借方 貸倒引当金/貸方 売掛金)'),
 journal('貸倒引当金繰入','貸倒引当金','決算整理:必要額−前期繰越残高(マイナスなら戻入)'),
 Paragraph('当期繰入額 = 期末必要額 − 前期繰越残高(必要額=期末売上債権×貸倒実績率 等)', S['fm']),
 Paragraph('表示区分:売上債権分→販売費および一般管理費/営業外債権分→営業外費用。個別評価(特定債権)と一括評価(残り×実績率)の2段階計算に注意。', S['warn']),
]

story.append(Paragraph('有価証券(売買目的/その他有価証券/満期保有目的債券)', S['h2']))
story += [
 journal('有価証券','有価証券評価差額','売買目的の評価替(差額は損益計算書に表示)'),
 journal('その他有価証券','その他有価証券評価差額金・繰延税金負債','時価評価+税効果(評価差額−繰延税金負債を純資産へ)'),
 journal('その他有価証券評価損','その他有価証券','時価が著しく下落した場合(営業外費用に表示)'),
 journal('当座預金・その他有価証券評価差額金','その他有価証券・その他有価証券売却益','売却時:評価差額金を消去して取得原価基準の売却損益に'),
 journal('当座預金','受取利息・社債','満期保有目的債券のアコー分計上(償還差益年額を社債に加算)'),
 Paragraph('償還差益年額 = (額面 − 取得価額) ÷ 残存年数/受取利息 = 額面×表面利率 + 償還差益年額(アコー)', S['fm']),
 Paragraph('端数利息(経過利息)は前払利息で資産計上し、利払時に受取利息と相殺。その他有価証券の税効果は純資産側(PLの法人税等調整額に載せない)。', S['warn']),
]

story.append(Paragraph('固定資産・減価償却', S['h2']))
story += [
 journal('建物','当座預金・未払金','取得(取得価額=購入代金+付随費用。建設中は建設仮勘定)'),
 journal('減価償却費','減価償却累計額','間接法(直接法は「貸方 建物」)'),
 journal('減価償却累計額・固定資産除却損','備品','除却(除却日までの月割償却を済ませてから)'),
 journal('当座預金','備品・固定資産売却益','売却(帳簿価額と売却代金の差。売却損は借方)'),
 journal('機械装置・割賦未実現利息','未払金','割賦購入(利息総額を対照計上し、定額で支払利息へ振替)'),
 journal('圧縮損','国庫補助金','圧縮記帳(直接控除方式)。BSは圧縮後の帳簿価額で表示'),
 Paragraph('定額法:(取得原価−残存価額)÷耐用年数/定率法:期首帳簿価額×償却率(残存価額ゼロ)/生産高比例法:(取得原価−残存価額)×当期利用量÷総利用可能量/月割:年額×使用月数÷12', S['fm']),
 bullet('のれん:20年以内の均等償却(のれん償却費)。ソフトウェア(自社利用):5年以内均等、開発中はソフトウェア仮勘定。'),
 bullet('繰延資産(創立費・開業費・新株発行費・社債発行費など):新株発行費・社債発行費は3年以内、その他は5年以内の均等償却。'),
]

story.append(Paragraph('引当金', S['h2']))
story += [
 journal('商品保証引当金繰入','商品保証引当金','修理実施時は借方 商品保証引当金/貸方 現金'),
 journal('修繕引当金繰入','修繕引当金','当期必要額=修繕費見積額−前期繰越残高'),
 journal('賞与引当金繰入','賞与引当金','表示は販売費および一般管理費'),
 journal('退職給付引当金繰入','退職給付引当金','退職給付に係るもの'),
 Paragraph('表示区分:商品保証・賞与→販売費および一般管理費/修繕→営業外費用(簿記検定の処理)。賞与・修繕の繰入は税法上損金不算入→税効果で繰延税金資産。', S['warn']),
]

story.append(Paragraph('税金(法人税等・事業税・消費税)', S['h2']))
story += [
 journal('法人税等','未払法人税等','決算時の計上(納付時は未払法人税等/現金)'),
 journal('事業税','事業税引当金','税引前当期純利益から控除して当期純利益'),
 journal('仕入・仮払消費税','買掛金','税抜方式(家賃・利息など非課税売上には税を含めない)'),
 Paragraph('税引前当期純利益 − 法人税等 − 事業税 = 当期純利益', S['fm']),
 Paragraph('決算時:仮受消費税と仮払消費税を相殺。期末の仮払消費税残高は売上原価または販売費および一般管理費へ。', S['tip']),
]

story.append(Paragraph('株式会社の会計', S['h2']))
story += [
 journal('現金','株式申込証拠金','払込→登記後「借方 株式申込証拠金/貸方 資本金」'),
 journal('自己株式','当座預金','自己株式の取得(BSは資本の控除項目)'),
 journal('当座預金','自己株式・その他資本剰余金','自己株式の処分(処分益はその他資本剰余金。処分損はその他資本剰余金から控除、不足時は繰越利益剰余金)'),
 journal('資本金','自己株式・その他資本剰余金','自己株式の消却(資本金減少額と自己株式帳簿価額の差を処理)'),
 journal('繰越利益剰余金','未払配当金・利益準備金','剰余金の配当(利益準備金=配当額の1/10、資本金の1/4に達するまで)'),
 journal('売掛金・商品・建物・のれん','買掛金・資本金','吸収合併(のれん=交付株式発行価額−純資産の時価評価額)'),
 Paragraph('のれん = 交付株式発行価額 − 被合併会社純資産の時価評価額', S['fm']),
]

story.append(Paragraph('リース取引(借手・権限移転基準)', S['h2']))
story.append(table([
 ['','利子込み法','利子抜き法(定額法)'],
 ['計上額','リース料総額','見積現金購入価額(総額−利息総額)'],
 ['支払時','借方 リース債務(全額)/貸方 現金(利息を区別しない)','借方 リース債務・支払利息(定額配分)/貸方 現金'],
 ['償却の基礎','リース料総額','見積現金購入価額'],
], [60, 180, 162]))
story += [
 journal('リース資産','リース債務','開始時(利子抜き法:見積現金購入価額で計上)'),
 journal('リース資産減価償却費','リース資産','償却(残存価額ゼロ・耐用年数はリース期間)'),
 Paragraph('利子抜き法で支払日≠決算日なら決算日に「借方 支払利息/貸方 未払利息」(利子込み法は不要)。', S['warn']),
]

story.append(Paragraph('外貨建取引', S['h2']))
story += [
 journal('為替差損','売掛金','決算時の再換算(円高で債権減)。円安なら借方 売掛金/貸方 為替差益'),
 journal('為替差損','売掛金','予約締結済み(振当処理):予約レート一発で換算'),
 Paragraph('換算差額は為替差損益(営業外損益)に表示。2級では予約差額の期間配分をしない。', S['tip']),
]

story.append(Paragraph('銀行勘定調整表', S['h2']))
story += [
 bullet('修正仕訳は帳簿側の未記入取引のみ(未記入預入・利息・手数料など)。'),
 bullet('未取付小切手は銀行残高から控除(帳簿には記帳済みなので修正しない)。未渡小切手=まだ渡していない分は記帳していないので修正必要。'),
 bullet('当座借越(マイナス残高)の場合は振替仕訳に注意。'),
]

story.append(Paragraph('連結会計', S['h2']))
story += [
 journal('固定資産','利益剰余金','子の資産・負債を時価に評価替'),
 journal('子会社資本金・子会社利益剰余金・のれん','子会社株式・非支配株主持分','資本連結(親の投資と子の資本を相殺)'),
 journal('買掛金','売掛金','グループ内の債権債務の相殺'),
 journal('仕入','商品','未実現利益の消去(ダウンストリーム:親→子の期末在庫利益)'),
 Paragraph('のれん = 取得価額 − 時価評価後純資産 × 親持分/非支配株主持分 = 時価評価後純資産 × 非支配株主持分比率', S['fm']),
 Paragraph('アップストリーム(子→親)の未実現利益は親持分(子会社利益剰余金)と非支配株主持分に按分して消去。', S['warn']),
 Paragraph('のれんの償却:取得の翌期から20年以内(問題指定の年数)で均等償却 → 借方 のれん償却/貸方 のれん', S['jr'], bulletText='▶'),
 Paragraph('開始仕訳(2年目以降):資本金・利益剰余金「当期首残高」・のれん ⇄ 子会社株式・非支配株主持分当期首残高・利益剰余金当期首残高(前期までの調整の親持分分)。NCIと のれんはタイムテーブルで検算。', S['jr'], bulletText='▶'),
 Paragraph('子会社利益の振替:借方 非支配株主に帰属する当期純損益(NCI分)/貸方 非支配株主持分当期変動額。子の配当修正:借方 剰余金の配当/貸方 受取配当金・非支配株主持分当期変動額。', S['jr'], bulletText='▶'),
]

story.append(Paragraph('株主資本等変動計算書・本支店会計・税効果会計', S['h2']))
story += [
 bullet('株主資本等変動計算書:純資産の増減を項目別・事由別に表示(2級は株主資本とその他有価証券評価差額金に限定)。自己株式の処分は「自己株式(帳簿価額)→その他資本剰余金(処分差額)」、評価差額金は税効果込み。'),
 journal('支店','商品','本支店間取引(本店帳簿)。支店帳簿では「借方 仕入/貸方 本店」'),
 bullet('合併財務諸表の3つの調整:①本店勘定と支店勘定の相殺 ②未達取引の補正(商品の未達は「仕入」、現金の未達は「当座預金」) ③内部利益の控除(借方 仕入/貸方 商品)。'),
 journal('繰延税金資産','法人税等調整額','将来減算一時差異(引当金の繰入額など)×法定実効税率'),
 journal('法人税等調整額','繰延税金負債','将来加算一時差異(税務償却超過・その他有価証券の含み益など)×法定実効税率'),
 Paragraph('繰延税金資産 = 将来減算一時差異 × 法定実効税率/繰延税金負債 = 将来加算一時差異 × 法定実効税率', S['fm']),
]

story.append(Paragraph('決算(精算表)の手順と区分表示', S['h2']))
story += [
 bullet('手順:①決算整理事項を整理記入欄へ(商品→貸倒引当金→減価償却→引当金の順) ②損益計算書欄へ移記 ③貸借対照表欄へ移記 ④純利益で貸借バランス ⑤縦合計の一致を確認。'),
 bullet('商品評価損=売上原価(仕入に振替)/棚卸減耗損=売上原価or販管費/貸倒引当金繰入=売上債権は販管費・営業外債権は営業外費用/商品保証・賞与引当金繰入=販管費/修繕引当金繰入=営業外費用/固定資産売却益=特別利益・除却損=特別損失。'),
 bullet('自己株式は資本の控除項目。減価償却累計額・貸倒引当金は対応資産から控除表示。引当金は1年以内=流動負債・1年超=固定負債。'),
]

# ============ 工業簿記要点 ============
story.append(Paragraph('商業簿記講義ノートの要点(動画35回の要約)', S['h2']))
story += [
 bullet('銀行勘定調整表:原因は未記入預入/未取付小切手/銀行手数料/預金利息など。修正仕訳が必要なのは「企業が未記入」のものだけ。未渡小切手(まだ渡していない)は記帳前なので必要、未取付小切手(渡してある)は不要。作り方は両者区分調整法・企業残高基準法・銀行残高基準法の3パターンだが、調整後残高はすべて同じ。'),
 bullet('当座借越になるときは、残高を当座預金から当座借越(負債)へ振り替えてから調整する。'),
 bullet('売掛金の譲渡:償還請求権あり=リスクが残る/なし=売掛金を消して売掛金譲渡損(ファクタリング)。電子記録債権も手形と同じく裏書・割引・譲渡ができ、対照勘定の発想を使う。'),
 bullet('買替(交換)=古い資産の除却+新規取得。帳簿価額との差を交換差損益で認識。貯蔵品は「預けた側だけが資産計上」。'),
 bullet('資本的支出(資産計上)vs収益的支出(修繕費)は「性能アップか、壊れたから直したか」。火災未決算は火災未決算勘定で暫定記帳。'),
 bullet('割賦購入の3方式:①利息込み一括(簡便)②割賦未実現利息(本命)③経過利息を決算で計上。'),
 bullet('役務業会計:提供済み分だけ収益、未提供分は前受収益(契約負債)。原価は役務原価。'),
 bullet('有価証券の端数利息(前払利息)は流動資産表示。利払時に受取利息と相殺。'),
 bullet('償却債権取立益=貸倒れにした後の回収(営業外収益)。引当金残高の調整は貸倒引当金戻入と区別。'),
 bullet('給与計算:天引き分は預り金(負債)、会社負担分は法定福利費。'),
]

story.append(Paragraph('③ 工業簿記の要点', S['h1']))
story.append(HRFlowable(width='100%', thickness=1, color=colors.HexColor('#0d9488'), spaceAfter=4))

story.append(Paragraph('原価の流れと費目別計算', S['h2']))
story += [
 Paragraph('原価 = 直接費(直接材料費・直接労務費・直接経費)+ 間接費(製造間接費:間接材料費・間接労務費・間接経費)', S['fm']),
 journal('材料','買掛金','材料の購入(引取運賃は加算)'),
 journal('製造','材料','直接材料費の投入(出庫伝票)'),
 journal('製造間接費','材料','間接材料費(消耗品・副資材)。製造へ直入れは誤り'),
 journal('賃金','当座預金','賃金の支払(消費時に賦課賃金へ振替)'),
 journal('製造・製造間接費','賦課賃金','直接労務費と間接労務費の消費'),
 journal('製品','製造','完成品の受入。販売時は借方 売上原価/貸方 製品'),
 Paragraph('賃金勘定は借方残=前払、貸方残=未払。間接費は必ず「製造間接費」経由。', S['tip']),
]

story.append(Paragraph('本社工場会計・製造原価報告書', S['h2']))
story += [
 journal('材料(工場帳簿)','本社(工場帳簿)','工場が購入し本社が支払い(本社帳簿は借方 工場/貸方 買掛金)'),
 journal('本社(工場帳簿)','製造(工場帳簿)','決算時:当期総製造費用の振替(本社帳簿は借方 売上原価/貸方 工場)'),
 Paragraph('当期製品製造原価 = 材料期首棚卸高 + 当期材料仕入高 − 期末材料棚卸高 + 労務費 + 経費 + 期首仕掛品棚卸高 − 期末仕掛品棚卸高', S['fm']),
]

story.append(Paragraph('部門別計算・製造間接費の配賦', S['h2']))
story += [
 bullet('直接配賦法:補助部門間の配賦を無視して製造部門へ。相互配賦法:補助部門同士も配賦してから製造部門へ(合計は同一)。共通費は配賦基準(面積・人員・機械台数など)で先に配賦。'),
 journal('製造','製造間接費','予定配賦率 × 当月の配賦基準量'),
 journal('製造間接費配賦差異','製造間接費','期末:配賦不足(実際>配賦額)。超過なら逆仕訳'),
 Paragraph('予定配賦率 = 予想製造間接費発生額 ÷ 予想操業度', S['fm']),
 Paragraph('配賦差異の処理:①原価差異として当期の売上原価に賦課 ②翌期に繰り越す(指示に従う)。', S['warn']),
]

story.append(Paragraph('個別原価計算', S['h2']))
story += [
 Paragraph('完成品原価 = 期首仕掛品原価 + 当月投入原価 − 月末仕掛品原価(未完成指図書の累計額)', S['fm']),
 bullet('指図書ごとに集計。進捗度は使わない(未完成指図書に実際に要した額がそのまま月末仕掛品)。部門別個別原価計算では部門ごとの予定配賦率で製造間接費を配賦。'),
]

story.append(Paragraph('総合原価計算(平均法・先入先出法)', S['h2']))
story += [
 Paragraph('平均法:月末仕掛品原価 =(期首仕掛品原価+当月製造費用)÷(完成品数量+月末仕掛品換算量)×月末仕掛品換算量', S['fm']),
 Paragraph('先入先出法:月末仕掛品原価 = 当月製造費用 ÷(完成品数量−期首仕掛品換算量+月末仕掛品換算量)×月末仕掛品換算量', S['fm']),
 bullet('手順:①数量整理(ボックス図)②完成品換算量(材料費=始点投入なら数量そのまま/加工費=数量×進捗度)③単価計算 ④月末仕掛品を先に計算し完成品は差額。'),
]

story.append(Paragraph('仕損・副産物', S['h2']))
story += [
 Paragraph('正常仕損(度外視法):単価 =(期首仕掛品原価+当月製造費用)÷(完成品+仕損+月末仕掛品の換算量)/完成品原価 = 単価 ×(完成品+仕損の換算量)', S['fm']),
 bullet('仕損品に評価額(売却価額−販管費の見積額)があれば控除して計算。工程終点で発生した仕損は、終点未達の月末仕掛品は負担しない。'),
 Paragraph('副産物の評価額 = 売却価額 − 販売費および一般管理費の見積額(月末仕掛品の計算前に当月総費用から控除)', S['fm']),
 journal('副産物','売上原価','副産物評価額の計上'),
]

story.append(Paragraph('工程別・等級別・組別総合原価計算', S['h2']))
story += [
 bullet('工程別:材料費は第1工程の始点投入として全体で一度計算。第2工程では第1工程の完成品原価を「前工程費」として材料費と同様に扱う(第2工程の月末仕掛品に材料費・前工程費は100%含め、加工費のみ進捗度で換算)。'),
 bullet('等級別:各等級の完成品換算量=完成品数量×等価係数。総費用を換算量の割合で按分(月末仕掛品がある場合はその分も含める)。'),
 bullet('組別:組ごとに仕掛品勘定(仕掛品A組など)を設け、共通費は配賦基準で配賦。'),
]

story.append(Paragraph('標準原価計算(差異分析)', S['h2']))
story += [
 Paragraph('材料費差異:価格差異 =(標準価格−実際価格)×実際消費量/数量差異 =(標準消費量−実際消費量)×標準価格', S['fm']),
 Paragraph('労務費差異:賃率差異 =(標準賃率−実際賃率)×実際作業時間/時間差異 =(標準作業時間−実際作業時間)×標準賃率', S['fm']),
 Paragraph('製造間接費差異(3分法):予算差異 = 実際発生額−実際操業度の許容予算額/操業度差異 = 固定費標準配賦率×(標準操業度−実際作業時間)/能率差異 = 標準配賦率×(実際作業時間−標準作業時間)', S['fm']),
 Paragraph('不利差異(実際>標準)は借方。4分法は予算差異を変動費予算差異と固定費予算差異に分ける。差異の把握は「借方 製造間接費配賦差異(不利)/貸方 製造間接費」。', S['warn']),
]

story.append(Paragraph('直接原価計算・CVP分析', S['h2']))
story += [
 Paragraph('損益分岐点売上高 = 固定費 ÷ 限界利益率/損益分岐点販売量 = 固定費 ÷ 単位当たり限界利益', S['fm']),
 Paragraph('目標利益達成売上高 =(固定費+目標利益)÷ 限界利益率(税引後は目標利益÷(1−税率))/安全余裕率 =(売上高−損益分岐点売上高)÷ 売上高', S['fm']),
 bullet('直接原価計算:原価を変動費と固定費に分け、限界利益=売上高−変動費を計算。期末在庫には変動費のみ含め、固定製造間接費は期間費用として当期計上。'),
]

story.append(Paragraph('工業簿記講義ノートの要点(動画35回の要約)', S['h2']))
story += [
 bullet('学習順は「はじめの一歩→基礎17本を番号順(部門別計算は最後)→総合原価・標準原価・CVP・直接原価→過去問」。'),
 bullet('原価と非原価:「営業活動に関連するか・正常か」で判別。火災損失・寄付・利息・法人税等は非原価。'),
 bullet('予定消費賃率で消費賃金を計算し、賃率差異は経費(または労務費)で処理。'),
 bullet('製造間接費は予定配賦率=予定間接費÷予定配賦基準量で配賦。配賦不足(実際>予定)は借方・配賦超過は貸方。'),
 bullet('仕損:正常なら仕損費を計算(評価額を差し引く)、異常なら非原価。減損は評価額が生じないのが基本。'),
 bullet('部門別計算は「費目別→部門別→製品別」の3段階の真ん中。補助部門費は直接配賦/相互配賦/連続配賦。'),
 bullet('追加材料:増産型なら材料費の換算量に、加工助成型なら加工費に加算。'),
 bullet('工程別は累加法(前工程費として次工程へ)、組別は指図書ごと、等級別は等級係数で換算。'),
 bullet('標準原価:価格差異=実際数量×(実際価格−標準価格)、数量差異=(実際数量−標準数量)×標準価格。共通基準は「実際数量×標準価格」。'),
 bullet('CVPは「限界利益で固定費を回収」の1発想。高低点法の変動費率=Δ費用÷Δ操業度。'),
 bullet('直接原価計算:在庫が増えた期は全部原価計算の利益のほうが大きい(固定費が在庫に潜る)。財務諸表には使えない。'),
 bullet('本社工場会計:本社の「工場勘定」(資産)と工場の「本社勘定」(資本)が必ず対になる。'),
]

# ============ ひっかけリスト ============
story.append(Paragraph('④ ひっかけ・落とし穴チェックリスト', S['h1']))
story.append(HRFlowable(width='100%', thickness=1, color=colors.HexColor('#7c3aed'), spaceAfter=4))
pitfalls = [
 '売上原価対立法か三分法か、問題の指示を最初に確認する。',
 '商品評価損は売上原価へ(精算表では仕入に振替)。棚卸減耗損は売上原価or販管費。',
 '貸倒引当金繰入の表示:売上債権→販管費/営業外債権→営業外費用。',
 '貸倒引当金の計算対象に割引手形・裏書手形(対照勘定)は含めない。',
 'その他有価証券の評価差額は税効果込み。売却時には評価差額金を消去して取得原価基準に組み戻す。',
 '定率法は残存価額ゼロ。期中取得・除却は月割償却。除却・売却前に償却漏れチェック。',
 '割賦購入は「割賦未実現利息」を利息総額で計上し、定額で支払利息へ。',
 'リース利子抜き法:支払日≠決算日なら未払利息を計上(利子込み法は不要)。',
 '税効果:引当金→繰延税金資産/減価償却(税務償却>会計償却)・その他有価証券の含み益→繰延税金負債。',
 'その他有価証券の税効果は純資産側(評価差額金から控除)。PLの法人税等調整額に載せない。',
 '事業税は税引前当期純利益から控除して当期純利益(法人税等と並列)。',
 '消費税:家賃・利息など非課税売上に税を含めない。期末は仮受・仮払を相殺。',
 '自己株式は資本の控除項目。処分益はその他資本剰余金。',
 '剰余金の配当時に利益準備金へ配当額の1/10を積立(資本金の1/4に達するまで)。',
 '連結ののれん = 取得価額 − 時価評価後純資産 × 親持分(帳簿価額ではない)。',
 'アップストリームの未実現利益は親持分と非支配株主持分に按分して消去。',
 '本支店の未達取引は4パターン。「商品」の未達相手科目は仕入、「現金」は当座預金。',
 '工業簿記:間接費を「製造」に直接入れない(製造間接費経由)。',
 '総合原価計算は材料費と加工費を別々に換算(始点投入なら材料は数量そのまま)。',
 '先入先出法の分母 = 完成品数量 − 期首仕掛品換算量 + 月末仕掛品換算量。',
 '正常仕損は度外視法:数量表に仕損をそのまま含め、単価×(完成品+仕損当量)を完成品原価に。',
 '副産物評価額は月末仕掛品の計算前に当月総費用から控除。',
 '個別原価計算では進捗度を使わない(未完成指図書の累計額がそのまま仕掛品)。',
 '標準原価の差異:不利差異=借方。操業度差異=固定費率×(標準操業度−実際作業時間)。',
 'CVP:損益分岐点売上高=固定費÷限界利益率/安全余裕率=(売上−分岐点)÷売上高。',
]
for p in pitfalls:
    story.append(bullet('☑ ' + p))

# ============ 精算表の例 ============
story.append(Paragraph('⑤ 8桁精算表の例(単位:千円)', S['h1']))
story.append(Paragraph('決算整理事項:(1)期末商品棚卸高100千円 (2)貸倒引当金を売掛金の5%に設定(前期繰越なし) (3)備品の減価償却18千円 (4)賞与引当金8千円', S['sub']))
keisan_rows = [
 ['勘定科目','残高借','残高貸','整理借','整理貸','PL借','PL貸','BS借','BS貸'],
 ['現金','50','','','','','50','' ,''],
]
# build manually
rows = [
 ('現金',50,'','','','','',50,''),
 ('売掛金',120,'','','','','',120,''),
 ('繰越商品',80,'','',100,'','',100,''),
 ('備品',200,'','','','','',200,''),
 ('減価償却累計額','',40,'',18,'','',58,''),
 ('買掛金','',90,'','','','',90,''),
 ('資本金','',250,'','','','',250,''),
 ('繰越利益剰余金','',20,'','','','',20,''),
 ('売上','',600,'','','',600,'',''),
 ('仕入',400,'',100,400,'','','',''),
 ('給料',120,'','','',120,'','',''),
 ('支払家賃',30,'','','',30,'','',''),
 ('売上原価','','',400,'',400,'','',''),
 ('貸倒引当金繰入','','',6,'',6,'','',''),
 ('減価償却費','','',18,'',18,'','',''),
 ('賞与引当金繰入','','',8,'',8,'','',''),
 ('貸倒引当金','','','',6,'','','',6),
 ('賞与引当金','','','',8,'','','',8),
 ('純利益','','','','',18,'','',18),
 ('合計','1,000','1,000','532','532','600','600','470','470'),
]
def fnum(v):
    if v == '': return ''
    if isinstance(v, str): return v
    return str(v)
kt = []
kt.append(['勘定科目','残高借','残高貸','整理借','整理貸','PL借','PL貸','BS借','BS貸'])
for r in rows:
    kt.append([r[0]] + [fnum(v) for v in r[1:]])
story.append(table(kt, [72] + [53]*8, header=True))
story.append(Paragraph('商品の整理は「借方 売上原価400/貸方 仕入400」+「借方 仕入100/貸方 繰越商品100」の順。売上原価を先に作ってから期末棚卸高を繰り越すと安全。', S['tip']))

# ============ 付録:問題+解答 ============
story.append(PageBreak())
story.append(Paragraph('⑥ 付録:実戦ドリル問題+解答', S['h1']))
story.append(Paragraph('サイトの「実戦ドリル」ページ(js/quiz.js)で入力式・4択として解ける問題と同じものです。まず答えを隠して解き、確認しましょう。', S['sub']))
story.append(HRFlowable(width='100%', thickness=1, color=NAVY, spaceAfter=4))

qsrc = open('/home/user/js/quiz.js', encoding='utf-8').read()
swq = json.loads(re.search(r'var SWQ\s*=\s*(\[.*?\]);\n', qsrc, re.S).group(1))
qaq = json.loads(re.search(r'var QAQ\s*=\s*(\[.*?\]);\n', qsrc, re.S).group(1))
fq = json.loads(re.search(r'var FQ\s*=\s*(\[.*?\]);\n', qsrc, re.S).group(1))
kq = json.loads(re.search(r'var KQ\s*=\s*(\[.*?\]);\n', qsrc, re.S).group(1))

story.append(Paragraph('A. 仕訳問題(%d問)' % len(swq), S['h2']))
for i, q in enumerate(swq, 1):
    d = '、'.join('%s %s円' % (a, n) for a, n in q['d'])
    c = '、'.join('%s %s円' % (a, n) for a, n in q['c'])
    story.append(KeepTogether([
        Paragraph('[%s] (%s)' % (q['q'], '商業簿記' if q['cat']=='商' else '工業簿記'), S['q']),
        Paragraph('借方 %s ／ 貸方 %s' % (d, c), S['ans']),
        Paragraph('MEMO:%s' % q['exp'], S['memo']),
    ]))

story.append(Paragraph('B. 択一問題(%d問)' % len(qaq), S['h2']))
CATL2 = {'商':'商業簿記','工':'工業簿記','計':'計算問題','試':'試験知識'}
for i, q in enumerate(qaq, 1):
    story.append(KeepTogether([
        Paragraph('[%s] (%s)' % (q['q'], CATL2[q['cat']]), S['q']),
        Paragraph('正解:%s' % q['a'], S['ans']),
        Paragraph('MEMO:%s' % q['exp'], S['memo']),
    ]))

story.append(Paragraph('C. 分野わけドリル — この論点はどの大問で出る?(%d問)' % len(fq), S['h2']))
story.append(Paragraph('本試験の大問:第1問 仕訳(商業簿記20点)/第2問 個別論点(連結会計など20点)/第3問 決算問題(精算表・本支店20点)/第4問 工業簿記 基礎(28点)/第5問 工業簿記 発展(12点)', S['sub']))
FDL = {1:'第1問 仕訳(商業簿記・20点)',2:'第2問 個別論点(連結会計など・20点)',3:'第3問 決算問題(精算表・本支店など・20点)',4:'第4問 工業簿記 基礎(費目別・原価計算・28点)',5:'第5問 工業簿記 発展(標準原価・直接原価・CVP・12点)'}
CATL3 = {'商':'商業簿記','連':'連結会計','工':'工業簿記'}
for i, q in enumerate(fq, 1):
    story.append(KeepTogether([
        Paragraph('[%d] %s(%s) → %s' % (i, q['t'], CATL3[q['cat']], FDL[q['a']]), S['q']),
        Paragraph('MEMO:%s' % q['exp'], S['memo']),
    ]))

story.append(Paragraph('D. 区分ドリル — これはP/Lのどこ?流動?固定?(%d問)' % len(kq), S['h2']))
story.append(Paragraph('P/L区分:売上原価/販売費および一般管理費/営業外収益/営業外費用/特別利益/特別損失 — BS区分:流動資産/固定資産/流動負債/固定負債', S['sub']))
CATLK = {'pl':'P/L区分','bs':'BS流動・固定'}
for i, q in enumerate(kq, 1):
    story.append(KeepTogether([
        Paragraph('[%d] %s(%s) → %s' % (i, q['q'], CATLK[q['g']], q['a']), S['q']),
        Paragraph('MEMO:%s' % q['exp'], S['memo']),
    ]))

# ============ 用語辞典(glossary_src) ============
import sys as _sys, html as _html
_sys.path.insert(0, '/home/user/glossary_src')
from glib import G as _G, CATS as _CATS
import gl_sho as _gs, gl_ko as _gk  # noqa
story.append(PageBreak())
story.append(Paragraph('⑦ 用語辞典 — 2級で初めて出る用語(全%d語)' % len(_G), S['h1']))
story.append(Paragraph('[3級] は3級で習った語のうち2級で使い方が広がるもの。それ以外はすべて2級で初めて出る用語。サイトの用語集ではひらがな検索・講義ノートへのリンクが使えます。', S['sub']))
for _k, _lab, _g, _ic in _CATS:
    _xs = [x for x in _G if x['cat'] == _k]
    if not _xs:
        continue
    story.append(Paragraph('%s(%d語)' % (_lab, len(_xs)), S['h2']))
    _rows = [['用語(よみ)', '意味・表示区分・仕訳']]
    for x in _xs:
        _n = '<b>%s</b>%s<br/><font size="6.8" color="#64748b">%s</font>' % (_html.escape(x['name']), ' <font size="6.8" color="#1d4ed8">[3級]</font>' if x['v'] == 3 else '', _html.escape(x['yomi']))
        _d = _html.escape(x['d'])
        if x['k']:
            _d += ' <font color="#64748b">【%s】</font>' % _html.escape(x['k'])
        if x['j']:
            _d += '<br/><font color="#1d4ed8">仕訳:%s</font>' % _html.escape(x['j'])
        _rows.append([_n, _d])
    story.append(table(_rows, [128, 371]))

doc = SimpleDocTemplate('/home/user/簿記2級合格まとめノート.pdf', pagesize=A4,
                        leftMargin=48, rightMargin=48, topMargin=46, bottomMargin=40,
                        title='簿記2級 合格まとめノート', author='合格まとめノート')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print('PDF built')
