/* ===== 実戦ドリル ===== */
(function(){
"use strict";
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function fmt(n){return n.toLocaleString("ja-JP");}
function sh(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function num(s){if(s==null)return NaN;s=String(s).trim().replace(/[¥,\s]/g,"").replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248);});if(s.slice(-1)==="円")s=s.slice(0,-1).trim();if(s==="")return NaN;return Number(s);}
var CATL={商:"商業簿記",工:"工業簿記",計:"計算問題",試:"試験知識"};

var SWQ=[
{"cat":"商","q":"商品600,000円を仕入れ、代金は掛けとした(三分法)。","d":[["仕入",600000]],"c":[["買掛金",600000]],"opts":["商品","売掛金","現金","支払手形","繰越商品"],"exp":"三分法では仕入勘定で記録。引取運賃などの諸掛は取得価額に加算。"},
{"cat":"商","q":"売掛金200,000円の入金があり、150,000円は当座預金に、50,000円は売上割引として処理した。","d":[["当座預金",150000],["売上割引",50000]],"c":[["売掛金",200000]],"opts":["現金","売上原価","仕入割引","買掛金","受取手形"],"exp":"売上割引は変動対価=収益の控減。対照的に仕入割引は売上原価から控除して表示。"},
{"cat":"商","q":"受取手形300,000円を裏書譲渡し、買掛金の支払に充てた(対照勘定方式)。","d":[["買掛金",300000],["受取手形裏書",300000]],"c":[["受取手形裏書",300000],["受取手形",300000]],"opts":["当座預金","売掛金","割引手形","手形借入金"],"exp":"対照勘定「受取手形裏書」を両建てで記録。裏書手形は貸倒引当金の計算対象から外れる。"},
{"cat":"商","q":"受取手形500,000円が不渡りとなり、拒絶証書作成費10,000円を当座預金から支払った。","d":[["不渡手形",510000]],"c":[["受取手形",500000],["当座預金",10000]],"opts":["貸倒損失","支払手形","売掛金","電子記録債権"],"exp":"不渡手形=額面+拒絶証書作成費。その後回収できれば「借方 当座預金/貸方 不渡手形」。"},
{"cat":"商","q":"決算にあたり、三分法を採用している当社の期末商品棚卸高400,000円を記帳した。","d":[["仕入",400000]],"c":[["繰越商品",400000]],"opts":["商品","売上原価","棚卸減耗損","有価証券"],"exp":"期末棚卸高は「借方 仕入/貸方 繰越商品」。「借方 売上原価/貸方 仕入」の当期仕入高振替とセット。"},
{"cat":"商","q":"期末商品の正味売却価額が帳簿価額より30,000円下落していた(商品評価損・売上原価に含める方法)。","d":[["商品評価損",30000]],"c":[["繰越商品",30000]],"opts":["棚卸減耗損","仕入","販売費および一般管理費","営業外費用"],"exp":"商品評価損の表示は必ず売上原価(精算表では借方 仕入/貸方 商品評価損で内訳化)。"},
{"cat":"商","q":"貸倒引当金の前期繰越残高40,000円に対し、期末の必要額は85,000円(売上債権に係るもの)。","d":[["貸倒引当金繰入",45000]],"c":[["貸倒引当金",45000]],"opts":["貸倒損失","貸倒引当金戻入","営業外費用","繰越利益剰余金"],"exp":"差額補充法:85,000−40,000=45,000を繰入。売上債権分の繰入額は販売費および一般管理費に表示。"},
{"cat":"商","q":"その他有価証券(取得原価1,000,000円・期末時価1,120,000円)を評価替えし、法定実効税率30%で税効果会計を適用した。","d":[["その他有価証券",120000]],"c":[["その他有価証券評価差額金",84000],["繰延税金負債",36000]],"opts":["その他有価証券評価損","有価証券評価差額","繰延税金資産","法人税等調整額","利益剰余金"],"exp":"評価差額120,000−繰延税金負債36,000=84,000を純資産に計上。"},
{"cat":"商","q":"期末に賞与引当金800,000円を設定した(当期必要額・前期残高なし)。","d":[["賞与引当金繰入",800000]],"c":[["賞与引当金",800000]],"opts":["給料","未払金","営業外費用","退職給付引当金繰入"],"exp":"賞与引当金繰入は販売費および一般管理費に表示。税法上損金不算入→税効果で繰延税金資産。"},
{"cat":"商","q":"ファイナンス・リース取引を開始した。利子抜き法で処理(リース料総額600,000円・見積現金購入価額540,000円)。","d":[["リース資産",540000]],"c":[["リース債務",540000]],"opts":["リース料","機械装置","未払利息","支払利息"],"exp":"利子抜き法は見積現金購入価額で計上。利子込み法ならリース料総額600,000円。"},
{"cat":"商","q":"外貨建売掛金(帳簿価額1,500,000円)を決算日レートで再換算したところ1,530,000円となった。","d":[["売掛金",30000]],"c":[["為替差益",30000]],"opts":["為替差損","有価証券評価益","特別利益","受取利息"],"exp":"円安で債権の円貨額が増加→為替差益(営業外収益)。予約があれば予約レート一発換算。"},
{"cat":"商","q":"剰余金の配当を決定した(配当金100,000円・利益準備金の積立額10,000円)。","d":[["繰越利益剰余金",110000]],"c":[["未払配当金",100000],["利益準備金",10000]],"opts":["資本金","利益剰余金","配当金","資本準備金"],"exp":"利益準備金積立は配当額の1/10(資本金の1/4に達するまで)。支払時は「借方 未払配当金/貸方 現金」。"},
{"cat":"商","q":"自己株式300,000円を取得し、代金を当座預金から支払った。","d":[["自己株式",300000]],"c":[["当座預金",300000]],"opts":["有価証券","投資その他の資産","繰延資産","その他有価証券"],"exp":"自己株式は資本の控除項目としてマイナス表示。処分益はその他資本剰余金(損益ではない)。"},
{"cat":"工","q":"材料90,000円を掛けで購入した。","d":[["材料",90000]],"c":[["買掛金",90000]],"opts":["商品","仕入","賦課賃金","現金"],"exp":"工場では商品ではなく材料を購入。引取運賃は取得価額に加算。"},
{"cat":"工","q":"材料150,000円を出庫し、すべて直接材料費として投入した。","d":[["製造",150000]],"c":[["材料",150000]],"opts":["製造間接費","賦課賃金","仕掛品","売上原価"],"exp":"直接費は「製造」へ。間接費は「製造間接費」経由(製造へ直入れは誤り)。"},
{"cat":"工","q":"材料出庫のうち30,000円は消耗品などの間接材料費だった。","d":[["製造間接費",30000]],"c":[["材料",30000]],"opts":["製造","間接材料費","販売費および一般管理費","賃金"],"exp":"間接材料費は製造間接費へ。"},
{"cat":"工","q":"賃金を消費した(直接労務費600,000円・間接労務費150,000円)。","d":[["製造",600000],["製造間接費",150000]],"c":[["賦課賃金",750000]],"opts":["賃金","給料","未払金","労務費"],"exp":"消費額は賦課賃金(内部勘定)へ。賃金勘定は借方残=前払、貸方残=未払となる。"},
{"cat":"工","q":"当月完成した製品1,200,000円を受入れた。","d":[["製品",1200000]],"c":[["製造",1200000]],"opts":["仕掛品","売上原価","材料","繰越商品"],"exp":"完成品の受入は「借方 製品/貸方 製造」。販売時は「借方 売上原価/貸方 製品」。"},
{"cat":"工","q":"製造間接費を予定配賦率150%(直接労務費基準)で配賦した(当月実際直接労務費150,000円)。","d":[["製造",225000]],"c":[["製造間接費",225000]],"opts":["製造間接費配賦差異","賦課賃金","機械装置","配賦損"],"exp":"150%×150,000=225,000。実際発生額との差は期末に配賦差異として把握。"},
{"cat":"工","q":"副産物の評価額30,000円を計上した(主産物の原価から控除)。","d":[["副産物",30000]],"c":[["売上原価",30000]],"opts":["製造","製造間接費","営業外収益","特別利益"],"exp":"副産物評価額=売却価額−販管費見積額。月末仕掛品の計算前に当月総費用から控除。"},
{"cat":"工","q":"標準原価計算で製造間接費配賦差異42,500円(不利差異)を把握した。","d":[["製造間接費配賦差異",42500]],"c":[["製造間接費",42500]],"opts":["製造","売上原価","当期純利益","繰延税金資産"],"exp":"不利差異(実際>配賦額)は借方。処理は「売上原価に賦課」or「翌期に繰り越す」。"},
{"cat":"商","q":"受取手形300,000円の期日に支払がなく更改した。利息30,000円を現金で受け取り、新手形330,000円を受け取った。","d":[["受取手形",330000],["現金",30000]],"c":[["受取手形",300000],["受取利息",30000]],"opts":["手形借入金","不渡手形","受取手形裏書","貸倒損失"],"exp":"更改=旧手形を消して新手形を計上。利息は延延期間の対価(受取側は受取利息・営業外収益)。"},
{"cat":"商","q":"給料300,000円を支給し、社会保険料22,350円と源泉所得税22,800円を天引きして現金で支払った。","d":[["給料",300000]],"c":[["預り金",45150],["現金",254850]],"opts":["法定福利費","未払金","仮受金","賞与引当金"],"exp":"天引き分は預り金(負債)。会社負担分33,525円は法定福利費で別途計上。"},
{"cat":"商","q":"1ドル=100円で計上した外貨建売掛金10,000ドルを決算日レート110円で換算した。","d":[["売掛金",100000]],"c":[["為替差益",100000]],"opts":["為替差損","為替予約","円高差益","外貨換算調整"],"exp":"債権+円安=増加=為替差益(営業外収益)。債務なら円安で為替差損。"},
{"cat":"商","q":"額面1,000,000円・年利4%の社債を980,000円で取得した(満期保有目的・利息調整を立てる)。","d":[["その他有価証券(社債)",1000000]],"c":[["当座預金",980000],["利息調整",20000]],"opts":["社債金","有価証券評価差額","前払利息","仮払金"],"exp":"アコー(割引)取得=利息調整2,000を立て、償却原価法で各期の受取利息に加算しながら額面へ。"},
{"cat":"商","q":"リース料総額440,000円・見積現金購入価額400,000円のリース開始(利子抜き法)。","d":[["リース資産",400000],["リース未実現利息",40000]],"c":[["リース債務",440000]],"opts":["リース固定資産","未払金","支払利息","割賦未実現利息"],"exp":"利子抜き法は現価400,000を資産に・総額440,000を債務に・差額40,000をリース未実現利息(負債)。各期に支払利息へ振り替える。"},
{"cat":"商","q":"割賦購入(総額440,000円・購入価額400,000円・割賦未実現利息40,000円)の初回支払220,000円を当座預金から行い、利息20,000円を認識した(2年払い)。","d":[["未払金",220000],["支払利息",20000]],"c":[["当座預金",220000],["割賦未実現利息",20000]],"opts":["リース債務","未払利息","機械装置","仮受金"],"exp":"支払で未払金220,000を消し、40,000÷2年=20,000を定額で支払利息化(割賦未実現利息から出す)。"}
];

var QAQ=[
{"cat":"試","q":"日商簿記2級の合格基準は?","ch":["総合得点70%以上","商業簿記で60%以上","工業簿記で40点以上","総合得点60%以上"],"a":"総合得点70%以上","exp":"商業簿記・工業簿記の総合得点で70%以上が合格。科目別の足切りはない。"},
{"cat":"商","q":"商品評価損の損益計算書における表示は?","ch":["売上原価の内訳","販売費および一般管理費","営業外費用","特別損失"],"a":"売上原価の内訳","exp":"商品評価損は必ず売上原価に含めて表示(精算表では仕入に振替)。"},
{"cat":"商","q":"営業外債権(貸付金など)に係る貸倒引当金繰入額の表示区分は?","ch":["営業外費用","販売費および一般管理費","売上原価","特別損失"],"a":"営業外費用","exp":"売上債権分は販売費および一般管理費、営業外債権分は営業外費用。"},
{"cat":"商","q":"貸倒引当金の必要額計算の対象に含めないのは?","ch":["裏書手形・割引手形","売掛金","受取手形","貸付金"],"a":"裏書手形・割引手形","exp":"対照勘定なので計算対象から外す。"},
{"cat":"商","q":"契約負債とは?","ch":["代金を先に受領し履行義務が未充足の負債","収益認識済みで請求権が未発生の資産","返品の見積りを示す負債","請求書発行前の売上債権"],"a":"代金を先に受領し履行義務が未充足の負債","exp":"前受金に代わる科目。履行義務の充足時に「借方 契約負債/貸方 売上」。"},
{"cat":"商","q":"返品・割戻の見積りを計上する科目は?","ch":["返金負債","契約負債","未払金","仮受金"],"a":"返金負債","exp":"収益の控減として見積計上。実際の返品時に消去。"},
{"cat":"商","q":"リースの利子込み法で計上する金額は?","ch":["リース料総額","見積現金購入価額","リース料総額−利息総額","残存価額"],"a":"リース料総額","exp":"利子抜き法は見積現金購入価額。利子込み法は支払利息を区別しない。"},
{"cat":"商","q":"利子抜き法でリース料支払日と決算日が異なる場合の処理は?","ch":["決算日に未払利息を計上","利息処理は不要","リース債務を減額","支払利息を一括計上"],"a":"決算日に未払利息を計上","exp":"利子込み法では利息を区別しないため計上不要。"},
{"cat":"商","q":"その他有価証券評価差額金(税効果適用後)の計上場所は?","ch":["純資産","損益計算書","営業外収益","利益剰余金"],"a":"純資産","exp":"評価差額−繰延税金負債を純資産に計上。売却時は消去して取得原価基準に組み戻す。"},
{"cat":"商","q":"時価が著しく下落したその他有価証券の評価損の表示は?","ch":["営業外費用","特別損失","売上原価","純資産の控除"],"a":"営業外費用","exp":"簿記検定の処理では営業外費用に表示。"},
{"cat":"商","q":"定率法の計算で使う残存価額は?","ch":["ゼロ","取得原価の10%","耐用年数に応じた額","問題ごとに指示される額"],"a":"ゼロ","exp":"償却率は表で与えられ、残存価額ゼロが前提。期中取得は月割償却。"},
{"cat":"商","q":"のれんの償却方法は?","ch":["20年以内の均等償却","償却しない","5年以内の定率償却","10年以内の生産高比例法"],"a":"20年以内の均等償却","exp":"「借方 のれん償却費/貸方 のれん」。営業外費用に表示。"},
{"cat":"商","q":"連結ののれんの計算式は?","ch":["取得価額−時価評価後純資産×親持分","取得価額−子会社資本金","時価評価後純資産×親持分","取得価額−帳簿価額の純資産"],"a":"取得価額−時価評価後純資産×親持分","exp":"子の資産負債は時価評価してから計算(帳簿価額ではない)。"},
{"cat":"商","q":"アップストリーム(子→親)の未実現利益の消去は?","ch":["親持分と非支配株主持分に按分して消去","全額親の利益剰余金から消去","全額非支配株主持分から消去","消去しない"],"a":"親持分と非支配株主持分に按分して消去","exp":"利益が子会社側に発生しているため。ダウンストリームは全額親側で消去。"},
{"cat":"商","q":"本支店の未達取引で「商品の送付」を補正する仕訳(記帳していない側)は?","ch":["借方 仕入/貸方 本店(支店)","借方 商品/貸方 支店","借方 仕入/貸方 支店","修正仕訳なし"],"a":"借方 仕入/貸方 本店(支店)","exp":"商品の未達は相手科目「仕入」。現金の未達は「当座預金」。"},
{"cat":"商","q":"税効果会計で賞与引当金・修繕引当金の繰入額に対応するのは?","ch":["繰延税金資産","繰延税金負債","その他有価証券評価差額金","繰越利益剰余金"],"a":"繰延税金資産","exp":"損金不算入→将来減算一時差異→繰延税金資産(一時差異×法定実効税率)。"},
{"cat":"商","q":"事業税の損益計算書での扱いは?","ch":["税引前当期純利益から控除して当期純利益","販売費および一般管理費","営業外費用","特別損失"],"a":"税引前当期純利益から控除して当期純利益","exp":"法人税等と並べて控除。負債は事業税引当金。"},
{"cat":"商","q":"消費税(税抜方式)で非課税売上に該当するのは?","ch":["事務所の家賃収入","商品の販売収入","加工料収入","運送収入"],"a":"事務所の家賃収入","exp":"家賃・利息などの非課税売上には仮受消費税を計上しない。"},
{"cat":"商","q":"自己株式の貸借対照表上の表示は?","ch":["資本の控除項目(マイナス)","流動資産","投資その他の資産","負債"],"a":"資本の控除項目(マイナス)","exp":"取得・処分しても損益は発生しない(処分差額はその他資本剰余金)。"},
{"cat":"商","q":"剰余金の配当に伴う利益準備金の積立額は?","ch":["配当額の1/10","配当額の1/4","配当額の1/20","配当額の1/2"],"a":"配当額の1/10","exp":"資本金の1/4に達するまで積立。財源が資本準備金なら積立先も資本準備金。"},
{"cat":"工","q":"加工費の完成品換算量の計算は?","ch":["仕掛品数量×加工進捗度","仕掛品数量そのまま","完成品数量×加工進捗度","総投入量の半分"],"a":"仕掛品数量×加工進捗度","exp":"材料費は始点投入なら数量そのまま。"},
{"cat":"工","q":"先入先出法で単価計算に使う分母は?","ch":["完成品数量−期首仕掛品換算量+月末仕掛品換算量","完成品数量+月末仕掛品換算量","当月投入数量そのまま","完成品数量+月初仕掛品換算量"],"a":"完成品数量−期首仕掛品換算量+月末仕掛品換算量","exp":"=当月投入換算量。平均法は「完成品+月末仕掛品換算量」。"},
{"cat":"工","q":"正常仕損(度外視法・工程終点で発生・評価額なし)の扱いは?","ch":["仕損分を完成品が負担(月末仕掛品は負担しない)","仕損分を月末仕掛品が負担","仕損費を営業外費用に計上","仕損を無視して計算"],"a":"仕損分を完成品が負担(月末仕掛品は負担しない)","exp":"終点未達の月末仕掛品は仕損費を負担しない。完成品原価=単価×(完成品+仕損当量)。"},
{"cat":"工","q":"副産物の評価額は?","ch":["売却価額−販売費および一般管理費の見積額","売却価額そのまま","製造原価の1/2","市場価格の2倍"],"a":"売却価額−販売費および一般管理費の見積額","exp":"当月総費用から控除してから仕掛品・完成品を配分。"},
{"cat":"工","q":"間接材料費(消耗品の出庫)の借方科目は?","ch":["製造間接費","製造","賃金","販売費および一般管理費"],"a":"製造間接費","exp":"間接費は必ず製造間接費経由。製造へ直入れは誤り。"},
{"cat":"工","q":"個別原価計算の月末仕掛品原価は?","ch":["未完成指図書に要した累計額","未完成指図書×進捗度","完成品原価を一括配分した額","常にゼロ"],"a":"未完成指図書に要した累計額","exp":"個別原価計算では進捗度を使わない。"},
{"cat":"計","q":"標準操業度1,000時間・固定費標準配賦率200円/時間。実際操業度900時間のときの操業度差異は?","ch":["20,000円 不利","20,000円 有利","10,000円 不利","25,000円 不利"],"a":"20,000円 不利","exp":"200×(1,000−900)=20,000円不利。実際操業度が標準を下回ると不利。"},
{"cat":"計","q":"固定費300,000円・限界利益率40%のときの損益分岐点売上高は?","ch":["750,000円","700,000円","800,000円","1,200,000円"],"a":"750,000円","exp":"固定費÷限界利益率=300,000÷0.4=750,000円。"},
{"cat":"計","q":"平均法:材料費360,000円、分母は完成品900個+月末仕掛品100個(材料100%)。月末仕掛品の材料費は?","ch":["36,000円","40,000円","32,400円","39,600円"],"a":"36,000円","exp":"単価360円×100個=36,000円。完成品は差額324,000円。"},
{"cat":"工","q":"直接原価計算で期末在庫に含めないのは?","ch":["固定製造間接費","直接材料費","直接労務費","変動間接費"],"a":"固定製造間接費","exp":"固定費は期間費用として当期計上。全部原価計算と利益が異なる理由。"},
{"cat":"商","q":"連結の開始仕訳とは?","ch":["これまでの連結修正仕訳を当期首の数字でやり直す仕訳","子会社株式を取得したときの個別の仕訳","グループ内の債権債務を相殺する仕訳","のれんを償却する仕訳"],"a":"これまでの連結修正仕訳を当期首の数字でやり直す仕訳","exp":"資本金・利益剰余金「当期首残高」などの科目名を使い、前期末までの状態を再現する。"},
{"cat":"商","q":"連結ののれんの償却は?","ch":["取得の翌期から20年以内(問題指定の年数)で均等償却","償却しない(減損のみ)","3年以内で定率償却","取得の当期から5年で償却"],"a":"取得の翌期から20年以内(問題指定の年数)で均等償却","exp":"借方 のれん償却/貸方 のれん。表示は販売費および一般管理費または営業外費用。"},
{"cat":"商","q":"非支配株主持分の検算方法は?","ch":["当期末の子会社純資産×非支配持分","子会社株式×親持分","のれん×非支配持分","親の純資産×持分"],"a":"当期末の子会社純資産×非支配持分","exp":"NCI=期首NCI+NCI分の当期純利益−NCI分の配当でも検算できる。"},
{"cat":"商","q":"土地売買の未実現利益の特徴は?","ch":["土地は売れない限り残るので売却益は全額未実現","翌期に半分だけ消す","原価の50%だけ消す","消去しない"],"a":"土地は売れない限り残るので売却益は全額未実現","exp":"商品と違い減価償却しないため、翌期も利益剰余金当期首残高などで消去を続ける。"},
{"cat":"商","q":"銀行勘定調整表で、未取付小切手の扱いは?","ch":["企業は記帳済みなので修正仕訳は不要","企業も未記入なので修正仕訳が必要","負債(当座借越)に振り替える","対照勘定で両建てする"],"a":"企業は記帳済みなので修正仕訳は不要","exp":"未取付小切手=振り出して渡した(記帳済み)が銀行でまだ取り付けられていない。銀行残高側で控除して調整し、修正仕訳は不要。なお未渡小切手(まだ渡していない)はまだ記帳していないので修正仕訳が必要。"},
{"cat":"商","q":"銀行勘定調整表で修正仕訳が必要なものは?","ch":["未記入預入・銀行手数料・預金利息","未渡小切手","未達取引","対照勘定"],"a":"未記入預入・銀行手数料・預金利息","exp":"企業がまだ知らない(未記入)ものだけが修正対象。原則「企業側の未記入だけ仕訳」"},
{"cat":"商","q":"償還請求権なしで売掛金300,000円を290,000円で売却(ファクタリング)したときの処理は?","ch":["借 当座預金290,000・売掛金譲渡損10,000/貸 売掛金300,000","借 当座預金290,000/貸 売掛金290,000(10,000は翌期)","対照勘定を用いる","借 当座預金300,000/貸 売掛金300,000+売掛金譲渡益10,000"],"a":"借 当座預金290,000・売掛金譲渡損10,000/貸 売掛金300,000","exp":"償還請求権なし=リスクごと売り切るので売掛金は消える。差額10,000は売掛金譲渡損(営業外費用)。"},
{"cat":"商","q":"電子記録債権の特徴として正しいのは?","ch":["手形と同様に裏書・割引・譲渡ができ対照勘定の発想を使う","不渡りの概念はないので対照勘定は使わない","資産として計上できない","すべて営業外費用で処理する"],"a":"手形と同様に裏書・割引・譲渡ができ対照勘定の発想を使う","exp":"電子記録債権も手形と同じ扱い。裏書譲渡なら「電子記録債権裏書」を対照勘定で。"},
{"cat":"商","q":"買替(交換)の際に認識するのは?","ch":["古い備品の帳簿価額と新備品の対価の差額(交換差損益)","新備品の取得価額のみ","古い備品の時価のみ","交換差損益は認識しない"],"a":"古い備品の帳簿価額と新備品の対価の差額(交換差損益)","exp":"除却(帳簿価額を消す)+新規取得の組合せ。差額がプラスなら交換差益、マイナスなら交換差損。"},
{"cat":"商","q":"割賦購入で「利息を区別しない」簡便法の処理は?","ch":["取得価額に総額を計上し支払のたびに未払金を減らす","割賦未実現利息を立てる","支払のたびに支払利息を計上","取得価額は現価のみ"],"a":"取得価額に総額を計上し支払のたびに未払金を減らす","exp":"簡便法は利息込み総額で資産計上。本命の②方式(割賦未実現利息)は現価で資産・総額との差を割賦未実現利息に。"},
{"cat":"商","q":"給与計算で、給料から天引きした社会保険料・源泉所得税の処理は?","ch":["預り金(負債)に計上","その期の費用に計上","利益剰余金から控除","未払金ではなく直接現金と相殺"],"a":"預り金(負債)に計上","exp":"天引き分は従業員に代わって預かっているだけ。納付時に預り金を消す。会社負担分は法定福利費。"},
{"cat":"工","q":"原価にならないもの(非原価)はどれ?","ch":["火災による原材料の焼失","製造用の機械の減価償却費","直接労務費","間接材料費"],"a":"火災による原材料の焼失","exp":"異常な状態を原因とするものは非原価。営業外費用または特別損失へ。"},
{"cat":"工","q":"予定消費賃率を用いたときの賃率差異の処理は?","ch":["経費(または労務費)で処理","販売費および一般管理費","特別損失","処理しない"],"a":"経費(または労務費)で処理","exp":"予定賃率×実際作業時間と実際支払額の差=賃率差異。経費で処理するのが試験の定石。"},
{"cat":"工","q":"工程の途中で追加材料を投入したとき「加工助成型」の処理は?","ch":["追加材料費を加工費に加算する","材料費の換算量に加える","非原価とする","仕損費として処理する"],"a":"追加材料費を加工費に加算する","exp":"増産型なら材料費の換算量に加算。加工助成型(塗料など)は加工費に加算。"},
{"cat":"計","q":"高低点法(最小二乗法の簡便法):操業度200時間で費用52,000円、600時間で84,000円。変動費率は?","ch":["80円/時間","130円/時間","200円/時間","260円/時間"],"a":"80円/時間","exp":"変動費率=(84,000−52,000)÷(600−200)=32,000÷400=80円。固定費=52,000−80×200=36,000円。"},
{"cat":"計","q":"直接原価計算:単価700円、変動費400円、固定費600,000円。貢献利益(限界利益)率は?","ch":["約42.9%","約57.1%","40%","85.7%"],"a":"約42.9%","exp":"限界利益300円÷単価700円=42.9%。損益分岐売上高=600,000÷0.429≈1,400,000円。"},
{"cat":"計","q":"固定予算と変動予算の違いとして正しいのは?","ch":["固定予算は操業度を1本に決めた予算","変動予算は操業度を決めない予算","固定予算は管理可能費のみ","変動予算は固定費しか予算化しない"],"a":"固定予算は操業度を1本に決めた予算","exp":"変動予算は複数の操業度段階で予算を組む(実際操業度に合わせて評価できる)。"},
{"cat":"工","q":"本社工場会計で、工場の帳簿上「本社勘定」は?","ch":["工場から見た資本(純資産)にあたる","資産にあたる","負債にあたる","対照勘定にあたる"],"a":"工場から見た資本(純資産)にあたる","exp":"本社の帳簿では「工場勘定」=資産。工場の帳簿では「本社勘定」=資本。必ず対になる(未達調整に注意)。"},
{"cat":"工","q":"販売費計算における販売費の分類に含まれないのは?","ch":["製造間接費の配賦額","受注費・販売促進費","荷送費・荷役費","売掛金回収費"],"a":"製造間接費の配賦額","exp":"製造間接費は工場(製造)原価。販売費は営業活動に関する費用(広告・荷送・回収など)。"}
];

var FQ=[
{"cat": "商", "t": "商品売買(三分法・売上原価対立法)", "a": 1, "exp": "第1問の仕訳5題の定番。決算整理(繰越商品)の知識は第3問の精算表でも使う。"},
{"cat": "商", "t": "商品評価損・棚卸減耗損", "a": 1, "exp": "評価損は売上原価へ、減耗損は原価性で区分。仕訳としては第1問。"},
{"cat": "商", "t": "契約資産・契約負債(収益認識)", "a": 1, "exp": "収益認識の仕訳は第1問の5題に入る頻出論点。"},
{"cat": "商", "t": "手形の裏書・割引・不渡り・更改", "a": 1, "exp": "対照勘定をふくむ手形の仕訳は第1問の定番。"},
{"cat": "商", "t": "電子記録債権の譲渡・売却", "a": 1, "exp": "手形と同じ扱いの仕訳問題として第1問。"},
{"cat": "商", "t": "貸倒引当金の設定(差額補充法・個別+一括)", "a": 1, "exp": "仕訳としては第1問。個別評価と一括評価の組合せは第2問レベルの計算になることも。"},
{"cat": "商", "t": "有価証券の4分類・評価・売却(勘定記入)", "a": 2, "exp": "勘定記入型の総合問題として第2問が本命。単発の仕訳なら第1問でも出る。"},
{"cat": "商", "t": "銀行勘定調整表", "a": 2, "exp": "帳簿残高と銀行残高の突合・作表は第2問型。修正仕訳の知識が土台。"},
{"cat": "商", "t": "減価償却(定率法・月割償却・期中取得)", "a": 1, "exp": "償却額の計算+仕訳は第1問の定番。"},
{"cat": "商", "t": "固定資産の総合問題(建設仮勘定・圧縮記帳・除却・貯蔵品)", "a": 2, "exp": "複数論点を1つの勘定記入にまとめて出すのが第2問型。"},
{"cat": "商", "t": "リース取引(利子込み法・利子抜き法)", "a": 1, "exp": "リースの仕訳は第1問(利子抜き法が出た回も)。"},
{"cat": "商", "t": "割賦購入(割賦未実現利息)", "a": 1, "exp": "利息の期間配分までふくむ仕訳は第1問レベル。"},
{"cat": "商", "t": "引当金(商品保証・賞与・修繕・返品調整)", "a": 1, "exp": "繰入・取崩・表示区分をふくむ仕訳は第1問。"},
{"cat": "商", "t": "法人税等・事業税の計上", "a": 1, "exp": "自社に関係する税金の計上仕訳は第1問。"},
{"cat": "商", "t": "株式発行・自己株式・配当の仕訳", "a": 1, "exp": "利益準備金の積立をふくむ仕訳は第1問。株主資本等変動計算書そのものは第2問。"},
{"cat": "商", "t": "社債(発行・利払・償還)", "a": 1, "exp": "社債の仕訳は第1問。端数利息の表示まで問われることも。"},
{"cat": "商", "t": "消費税(税込経理・税抜経理)", "a": 1, "exp": "仕入・売上の税処理の仕訳は第1問。決算整理は第3問でも使う。"},
{"cat": "商", "t": "外貨建取引・為替予約", "a": 1, "exp": "外貨の仕訳・決算換算は第1問にも出る(為替予約が第1問に出た回も)。"},
{"cat": "商", "t": "給与計算(預り金・法定福利費)", "a": 1, "exp": "給与の天引きの仕訳は第1問レベル。"},
{"cat": "連", "t": "のれんの計算・償却(連結)", "a": 2, "exp": "連結会計は第2問の個別論点。のれんの算定・償却は連結の入口。"},
{"cat": "連", "t": "連結開始仕訳・非支配株主持分", "a": 2, "exp": "連結の開始仕訳・NCI計算は第2問。"},
{"cat": "連", "t": "グループ内取引の消去(未実現利益・債権債務相殺)", "a": 2, "exp": "連結修正仕訳は第2問。ダウン・アップの使い分けまで問われる。"},
{"cat": "商", "t": "株主資本等変動計算書", "a": 2, "exp": "列ごとに増減を追う作表問題は第2問の本命論点。"},
{"cat": "商", "t": "税効果会計(繰延税金資産・負債)", "a": 2, "exp": "一時差異×法定実効税率の計算+表示は第2問。"},
{"cat": "商", "t": "勘定記入・伝票制・仕訳日計表", "a": 2, "exp": "記帳規則や伝票制の問題は第2問。"},
{"cat": "工", "t": "原価と非原価の判別", "a": 4, "exp": "工業簿記は第4問・第5問の担当。基礎理論は第4問に混在する。"},
{"cat": "工", "t": "材料費・労務費・経費の消費額計算と仕訳", "a": 4, "exp": "第4問(1)は費目別計算の仕訳3題(各4点)。ここを満点にするのが合格の型。"},
{"cat": "工", "t": "予定消費賃率と賃率差異", "a": 4, "exp": "費目別計算(労務費)は第4問(1)。"},
{"cat": "工", "t": "製造間接費の予定配賦と配賦差異", "a": 4, "exp": "配賦率の計算+差異の借方・貸方判定は第4問。"},
{"cat": "工", "t": "部門別計算(補助部門費の配賦・相互配賦法)", "a": 4, "exp": "第4問(2)の配点が高い論点。相互配賦法は計算型で出る。"},
{"cat": "工", "t": "個別原価計算(指図書別・仕損処理)", "a": 4, "exp": "第4問(2)。直接費+予定配賦の型を正確に。"},
{"cat": "工", "t": "総合原価計算(平均法・先入先出法・仕損・減損)", "a": 4, "exp": "第4問(2)の大黒柱。換算量の置き場所がすべて。"},
{"cat": "工", "t": "工程別総合原価計算(累加法)", "a": 4, "exp": "前工程費の振替をふくむ計算は第4問(2)。"},
{"cat": "工", "t": "等級別・組別総合原価計算", "a": 4, "exp": "等価係数・組別指図書の計算は第4問(2)。"},
{"cat": "工", "t": "製造原価報告書の作成", "a": 4, "exp": "第4問(2)の作成問題。『当期総製造費用→当期製品製造原価』の流れを正確に。"},
{"cat": "工", "t": "本社・工場会計(工場勘定・本社勘定)", "a": 4, "exp": "第4問(1)の費目別計算の仕訳として出た回もある。"},
{"cat": "工", "t": "追加材料(増産型・加工助成型)", "a": 4, "exp": "換算量の判定をふくむ総合原価は第4問(2)。"},
{"cat": "工", "t": "標準原価計算の差異分析(価格差異・数量差異)", "a": 5, "exp": "第5問は標準原価の差異分析・直接原価・CVPの12点。"},
{"cat": "工", "t": "CVP分析(損益分岐点・必要売上高)", "a": 5, "exp": "貢献利益で固定費を回収する計算は第5問。"},
{"cat": "工", "t": "直接原価計算(全部原価計算との利益比較)", "a": 5, "exp": "在庫増減と利益の大小関係の判定は第5問。"},
{"cat": "工", "t": "変動費・固定費の分解(高低点法)", "a": 5, "exp": "CVPの前段の計算として第5問。"}
];

var FIELDS=[["第1問","仕訳問題(商業簿記)","20点"],["第2問","個別論点(連結会計など)","20点"],["第3問","決算問題(精算表・本支店)","20点"],["第4問","工業簿記 基礎(費目別・原価計算)","28点"],["第5問","工業簿記 発展(標準原価・CVP)","12点"]];

/* ---- 分野わけドリル ---- */
var fqDeck=[],fqIdx=0,fqScore=0,fqStreak=0,fqBest=0,fqWrong=[],fqLock=false;
function fqBar(){return '<div class="qprog"><span>第 '+(fqIdx+1)+" 問 / "+fqDeck.length+" 問</span><span>正解 "+fqScore+" ・ 連続正解 "+fqStreak+"(最高 "+fqBest+")</span></div><div class=\"qbar\"><i style=\"width:"+Math.round(fqIdx/fqDeck.length*100)+"%\"></i></div>";}
function fqStart(){var cat=document.getElementById("fq-cat").value;fqDeck=FQ.filter(function(x){return cat==="all"||x.cat===cat;});sh(fqDeck);fqIdx=0;fqScore=0;fqStreak=0;fqWrong=[];fqLock=false;fqRender(null);}
function fqRender(res){
 var box=document.getElementById("fq-play");
 if(fqIdx>=fqDeck.length){fqResult(box);return;}
 var q=fqDeck[fqIdx],h=fqBar();
 h+='<p class="fqtopic">'+(fqIdx+1)+". <b>"+esc(q.t)+"</b> は、どの大問(分野)で出る?</p>";
 h+='<div class="fqgrid">';
 FIELDS.forEach(function(f,i){var n=i+1,cls="fqopt";
  if(res){if(n===q.a)cls+=" ok";else if(res.pick===n)cls+=" ng";else cls+=" dim";}
  h+='<button type="button" class="'+cls+'" data-n="'+n+'"><span class="fqn">'+f[0]+'</span><span class="fqt">'+esc(f[1])+'</span><span class="fqp">'+f[2]+"</span></button>";});
 h+='</div>';
 if(res){h+='<div class="qjudge '+(res.ok?"ok":"ng")+'">'+(res.ok?"⭕ 正解!":"❌ 正解は "+FIELDS[q.a-1][0]+"("+FIELDS[q.a-1][1]+")")+'</div><div class="qexp">💡 '+esc(q.exp)+'</div><div style="margin-top:12px"><button class="btn primary" id="fq-next">'+(fqIdx+1<fqDeck.length?"次の問題へ ▶":"結果を見る ▶")+"</button></div>";}
 box.innerHTML=h;
 if(!res){box.querySelectorAll(".fqopt").forEach(function(b){b.addEventListener("click",function(){if(fqLock)return;fqLock=true;fqJudge(parseInt(b.getAttribute("data-n"),10));});});}
 else{document.getElementById("fq-next").addEventListener("click",function(){fqIdx++;fqLock=false;fqRender(null);});}
}
function fqJudge(pick){
 var q=fqDeck[fqIdx],ok=pick===q.a;
 if(ok){q._ok=true;fqScore++;fqStreak++;if(fqStreak>fqBest)fqBest=fqStreak;if(window.showToast)showToast("連続正解 "+fqStreak+"問 🔥");}
 else{q._ok=false;fqStreak=0;fqWrong.push(q);}
 fqRender({pick:pick,ok:ok});
}
function fqResult(box){
 var pct=fqDeck.length?Math.round(fqScore/fqDeck.length*100):0;
 var h='<div class="card"><h3>結果発表 🎉</h3><p style="font-size:17px"><b>'+fqDeck.length+" 問中 "+fqScore+" 問正解("+pct+"%)</b> ・ 連続正解最高 "+fqBest+" 問</p><div class=\"qsummary\"><div class=\"stline\">";
 fqDeck.forEach(function(q,i){h+='<span class="stpill '+(q._ok?"good":"bad")+'">'+(i+1)+"問目 "+(q._ok?"○":"×")+"</span>";});
 h+='</div></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" id="fq-again">もう一度(全問)</button>';
 if(fqWrong.length)h+='<button class="btn ghost" id="fq-wrong">まちがいだけ再テスト('+fqWrong.length+"問)</button>";
 h+="</div></div>";
 box.innerHTML=h;
 document.getElementById("fq-again").addEventListener("click",fqStart);
 var w=document.getElementById("fq-wrong");
 if(w)w.addEventListener("click",function(){fqDeck=fqWrong.concat();sh(fqDeck);fqIdx=0;fqScore=0;fqStreak=0;fqWrong=[];fqLock=false;fqRender(null);if(window.showToast)showToast("まちがえた"+fqDeck.length+"問に再挑戦!");});
}
document.getElementById("fq-start").addEventListener("click",fqStart);

/* ---- 区分ドリル(P/Lのどこ?・流動か固定か?) ---- */
var KOPT={"pl":["売上原価","販売費および一般管理費","営業外収益","営業外費用","特別利益","特別損失"],"bs":["流動資産","固定資産","流動負債","固定負債"]};
var KQ=[
{"g": "pl", "q": "商品評価損", "a": "売上原価", "exp": "必ず売上原価に含めて表示(精算表では仕入に振替)。販管費・営業外費用にしない。"},
{"g": "pl", "q": "仕入割引", "a": "売上原価", "exp": "早期支払の見返りだが、売上原価の控除として表示する(売上割引は収益控除とセットで覚える)。"},
{"g": "pl", "q": "棚卸減耗損(正常なもの)", "a": "売上原価", "exp": "原価性あり=売上原価(または販管費)表示。異常なものは営業外費用・特別損失へ。"},
{"g": "pl", "q": "本社従業員の給料", "a": "販売費および一般管理費", "exp": "営業活動の人件費。工場の給料なら製造原価(工業簿記)。"},
{"g": "pl", "q": "広告宣伝費", "a": "販売費および一般管理費", "exp": "販売促進の典型費用。"},
{"g": "pl", "q": "貸倒引当金繰入額(売上債権分)", "a": "販売費および一般管理費", "exp": "売上債権の貸倒は商品販売の付随コスト=販管費。"},
{"g": "pl", "q": "貸倒引当金繰入額(営業外債権分)", "a": "営業外費用", "exp": "貸付金などの貸倒は財務活動のコスト=営業外費用。"},
{"g": "pl", "q": "貸倒損失(売掛金の回収不能)", "a": "販売費および一般管理費", "exp": "売上債権分は販管費。営業外債権分なら営業外費用。"},
{"g": "pl", "q": "商品保証引当金繰入額", "a": "販売費および一般管理費", "exp": "修理保証=売上に付随する費用。"},
{"g": "pl", "q": "賞与引当金繰入額", "a": "販売費および一般管理費", "exp": "労務費として販管費に表示。"},
{"g": "pl", "q": "返品調整引当金繰入額", "a": "販売費および一般管理費", "exp": "返品見込額の原価ぶん=販管費。"},
{"g": "pl", "q": "減価償却費(事務所の備品)", "a": "販売費および一般管理費", "exp": "営業用資産の償却は販管費。"},
{"g": "pl", "q": "支払利息", "a": "営業外費用", "exp": "「利息は営業外」——講義が最強調するルール。"},
{"g": "pl", "q": "受取利息", "a": "営業外収益", "exp": "利息は営業外。預金利息・貸付金の利息も同じ。"},
{"g": "pl", "q": "受取配当金", "a": "営業外収益", "exp": "財務的収益=営業外収益。"},
{"g": "pl", "q": "償却債権取立益", "a": "営業外収益", "exp": "貸倒れにした債権が後から回収できたときの営業外収益。"},
{"g": "pl", "q": "有価証券売却損(その他有価証券)", "a": "営業外費用", "exp": "売却損益は営業外損益。子会社株式なら特別損失。"},
{"g": "pl", "q": "為替差損(外貨建買掛金・円安)", "a": "営業外費用", "exp": "債務+円安=払う円が増える=損。営業外損益に表示。"},
{"g": "pl", "q": "為替差益(外貨建売掛金・円安)", "a": "営業外収益", "exp": "債権+円安=受け取る円が増える=益。"},
{"g": "pl", "q": "社債発行費", "a": "営業外費用", "exp": "社債発行の直接費用=営業外費用。"},
{"g": "pl", "q": "繰延資産償却費(開業費)", "a": "営業外費用", "exp": "創立費・開業費・社債発行費などの償却は営業外費用。"},
{"g": "pl", "q": "修繕引当金繰入額", "a": "営業外費用", "exp": "2〜3年に1回の大修理=営業外費用(商品保証とは逆)。"},
{"g": "pl", "q": "退職給付引当金繰入額", "a": "営業外費用", "exp": "2級では営業外費用に表示。"},
{"g": "pl", "q": "固定資産売却益", "a": "特別利益", "exp": "固定資産の売買損益=特別損益(本業でも営業外でもない非日常)。"},
{"g": "pl", "q": "固定資産除却損", "a": "特別損失", "exp": "除却損=帳簿価額をゼロにしたときの損=特別損失。"},
{"g": "pl", "q": "火災による棚卸資産の喪失", "a": "特別損失", "exp": "異常な状態を原因とする損失=特別損失(または営業外費用)。"},
{"g": "pl", "q": "投資不動産売却損", "a": "特別損失", "exp": "投資不動産の売却損益も特別損益。"},
{"g": "pl", "q": "子会社株式売却損", "a": "特別損失", "exp": "子会社・関連会社株式の売却損益は必ず特別損益(ひっかかりやすい)。"},
{"g": "pl", "q": "地震による工場の損失", "a": "特別損失", "exp": "自然災害=非日常の代表。ニュースの「特別損失を計上」の正体。"},
{"g": "bs", "q": "普通預金", "a": "流動資産", "exp": "いつでも引き出せる=流動性が高い。"},
{"g": "bs", "q": "当座預金", "a": "流動資産", "exp": "小切手決済用だが現金化は即=流動資産。"},
{"g": "bs", "q": "通知預金", "a": "流動資産", "exp": "解約すればすぐ現金化できる=流動資産。"},
{"g": "bs", "q": "定期預金(預入期間9か月)", "a": "流動資産", "exp": "1年基準:1年以内に現金化できる=流動。"},
{"g": "bs", "q": "定期預金(預入期間2年)", "a": "固定資産", "exp": "1年基準:現金化まで1年超=固定資産(投資その他の資産)。"},
{"g": "bs", "q": "売掛金", "a": "流動資産", "exp": "営業循環基準:現金→商品→売掛金→現金の輪の中。1年を超えても流動。"},
{"g": "bs", "q": "受取手形", "a": "流動資産", "exp": "営業循環基準で流動。"},
{"g": "bs", "q": "商品・繰越商品", "a": "流動資産", "exp": "棚卸資産=営業循環の中。"},
{"g": "bs", "q": "貯蔵品", "a": "流動資産", "exp": "棚卸資産として流動資産に表示(2級)。"},
{"g": "bs", "q": "前払費用", "a": "流動資産", "exp": "1年以内に費用化する未経過分=流動資産。"},
{"g": "bs", "q": "未収収益", "a": "流動資産", "exp": "すでに発生済み・翌期に受け取る=1年以内=流動。"},
{"g": "bs", "q": "短期貸付金", "a": "流動資産", "exp": "1年以内に返済が来る貸付=流動。"},
{"g": "bs", "q": "長期貸付金", "a": "固定資産", "exp": "返済が1年超先=固定資産(投資その他の資産)。"},
{"g": "bs", "q": "長期貸付金のうち1年以内に返済期限が来る分", "a": "流動資産", "exp": "1年基準で「貸付金」として流動資産へ振り替える。"},
{"g": "bs", "q": "建物・機械装置", "a": "固定資産", "exp": "有形固定資産の代表。"},
{"g": "bs", "q": "土地", "a": "固定資産", "exp": "減価償却しない有形固定資産。"},
{"g": "bs", "q": "建設仮勘定", "a": "固定資産", "exp": "建設中の資産=有形固定資産の最後に独立表示。"},
{"g": "bs", "q": "のれん・ソフトウェア", "a": "固定資産", "exp": "無形固定資産=固定資産の一区分。"},
{"g": "bs", "q": "その他有価証券", "a": "固定資産", "exp": "「その他」は原則固定資産(投資その他の資産)に分類。市場性があっても固定(ひっかけ)。"},
{"g": "bs", "q": "子会社株式・関連会社株式", "a": "固定資産", "exp": "支配・影響力目的の長期保有=固定資産(投資その他の資産)。"},
{"g": "bs", "q": "買掛金・支払手形", "a": "流動負債", "exp": "営業循環基準:仕入→買掛金→支払の輪の中。1年超でも流動負債。"},
{"g": "bs", "q": "未払金・預り金", "a": "流動負債", "exp": "概ね1年以内に支払う=流動負債。"},
{"g": "bs", "q": "前受収益・契約負債", "a": "流動負債", "exp": "翌期に収益化する(サービス提供する)=流動負債。"},
{"g": "bs", "q": "未払費用・未払法人税等", "a": "流動負債", "exp": "1年以内に支払=流動負債。"},
{"g": "bs", "q": "短期借入金", "a": "流動負債", "exp": "名前のとおり1年以内=流動負債。"},
{"g": "bs", "q": "長期借入金", "a": "固定負債", "exp": "返済が1年超先=固定負債。"},
{"g": "bs", "q": "長期借入金のうち1年以内に返済する分", "a": "流動負債", "exp": "1年基準で「要返済長期借入金」として流動負債へ。"},
{"g": "bs", "q": "社債(償還が3年後)", "a": "固定負債", "exp": "償還まで1年超=固定負債。"},
{"g": "bs", "q": "社債(1年以内に償還)", "a": "流動負債", "exp": "1年基準で流動負債へ振り替える。"},
{"g": "bs", "q": "退職給付引当金", "a": "固定負債", "exp": "支払が長期先=固定負債の代表。"},
{"g": "bs", "q": "修繕引当金", "a": "固定負債", "exp": "2〜3年に1回の大修理=1年超=固定負債。"},
{"g": "bs", "q": "賞与引当金・事業税引当金", "a": "流動負債", "exp": "翌期に支払・納付=1年以内=流動負債。"}
];
/* ---- 区分ドリル(P/L区分・流動固定) ---- */
var kDeck=[],kIdx=0,kScore=0,kStreak=0,kBest=0,kWrong=[],kLock=false;
function kBar(){return '<div class="qprog"><span>第 '+(kIdx+1)+" 問 / "+kDeck.length+" 問</span><span>正解 "+kScore+" ・ 連続正解 "+kStreak+"(最高 "+kBest+")</span></div><div class=\"qbar\"><i style=\"width:"+Math.round(kIdx/kDeck.length*100)+"%\"></i></div>";}
function kStart(){var cat=document.getElementById("kq-cat").value;var pool=KQ.filter(function(x){return cat==="all"||x.g===cat;});pool=pool.map(function(x){return x;});sh(pool);kDeck=pool;kIdx=0;kScore=0;kStreak=0;kWrong=[];kLock=false;kRender(null);}
function kRender(res){
 var box=document.getElementById("kq-play");
 if(kIdx>=kDeck.length){kResult(box);return;}
 var q=kDeck[kIdx],opts=KOPT[q.g],h=kBar();
 h+='<p class="fqtopic">'+(kIdx+1)+". <b>"+esc(q.q)+"</b> は、どこに載る?"+"</p>";
 h+='<div class="fqgrid'+(opts.length>4?" fg6":"")+'">';
 opts.forEach(function(o,i){var n=i,cls="fqopt";
  if(res){if(o===q.a)cls+=" ok";else if(res.pick===i)cls+=" ng";else cls+=" dim";}
  h+='<button type="button" class="'+cls+'" data-n="'+n+'"><span class="fqt">'+esc(o)+"</span></button>";});
 h+='</div>';
 if(res){h+='<div class="qjudge '+(res.ok?"ok":"ng")+'">'+(res.ok?"⭕ 正解!":"❌ 正解: "+esc(q.a))+'</div><div class="qexp">💡 '+esc(q.exp)+'</div><div style="margin-top:12px"><button class="btn primary" id="kq-next">'+(kIdx+1<kDeck.length?"次の問題へ ▶":"結果を見る ▶")+"</button></div>";}
 box.innerHTML=h;
 if(!res){box.querySelectorAll(".fqopt").forEach(function(b){b.addEventListener("click",function(){if(kLock)return;kLock=true;kJudge(parseInt(b.getAttribute("data-n"),10));});});}
 else{document.getElementById("kq-next").addEventListener("click",function(){kIdx++;kLock=false;kRender(null);});}
}
function kJudge(pick){
 var q=kDeck[kIdx],opts=KOPT[q.g],ok=opts[pick]===q.a;
 if(ok){q._ok=true;kScore++;kStreak++;if(kStreak>kBest)kBest=kStreak;if(window.showToast)showToast("連続正解 "+kStreak+"問 🔥");}
 else{q._ok=false;kStreak=0;kWrong.push(q);}
 kRender({pick:pick,ok:ok});
}
function kResult(box){
 var pct=kDeck.length?Math.round(kScore/kDeck.length*100):0;
 var h='<div class="card"><h3>結果発表 🎉</h3><p style="font-size:17px"><b>'+kDeck.length+" 問中 "+kScore+" 問正解("+pct+"%)</b> ・ 連続正解最高 "+kBest+" 問</p><div class=\"qsummary\"><div class=\"stline\">";
 kDeck.forEach(function(q,i){h+='<span class="stpill '+(q._ok?"good":"bad")+'">'+(i+1)+"問目 "+(q._ok?"○":"×")+"</span>";});
 h+='</div></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" id="kq-again">もう一度(全問)</button>';
 if(kWrong.length)h+='<button class="btn ghost" id="kq-wrong">まちがいだけ再テスト('+kWrong.length+"問)</button>";
 h+="</div></div>";
 box.innerHTML=h;
 document.getElementById("kq-again").addEventListener("click",kStart);
 var w=document.getElementById("kq-wrong");
 if(w)w.addEventListener("click",function(){kDeck=kWrong.concat();sh(kDeck);kIdx=0;kScore=0;kStreak=0;kWrong=[];kLock=false;kRender(null);if(window.showToast)showToast("まちがえた"+kDeck.length+"問に再挑戦!");});
}
document.getElementById("kq-start").addEventListener("click",kStart);
/* モード切替 */
var MODES=[["mode-sw","sw-box"],["mode-qa","qa-box"],["mode-fq","fq-box"],["mode-kq","kq-box"]];
MODES.forEach(function(m){
 var btn=document.getElementById(m[0]),box=document.getElementById(m[1]);
 if(!btn||!box)return;
 btn.addEventListener("click",function(){
  MODES.forEach(function(m2){
   var b2=document.getElementById(m2[0]),x2=document.getElementById(m2[1]);
   if(b2&&x2){var on=m2[0]===m[0];b2.classList.toggle("on",on);x2.style.display=on?"":"none";}
  });
 });
});

/* ---- 仕訳ドリル ---- */
var swDeck=[],swIdx=0,swScore=0,swStreak=0,swBest=0,swWrong=[];
function swOptList(q){var s=q.opts.concat();q.d.forEach(function(r){s.push(r[0]);});q.c.forEach(function(r){s.push(r[0]);});var u=[],seen={};s.forEach(function(x){if(!seen[x]){seen[x]=1;u.push(x);}});return sh(u);}
function swStart(){var cat=document.getElementById("sw-cat").value;swDeck=SWQ.filter(function(x){return cat==="all"||x.cat===cat;});sh(swDeck);swIdx=0;swScore=0;swStreak=0;swWrong=[];swRender(null);}
function swBar(){return '<div class="qprog"><span>第 '+(swIdx+1)+" 問 / "+swDeck.length+" 問</span><span>正解 "+swScore+" ・ 連続正解 "+swStreak+"(最高 "+swBest+")</span></div><div class=\"qbar\"><i style=\"width:"+Math.round(swIdx/swDeck.length*100)+"%\"></i></div>";}
function swRows(q,judged,opts){
 var h='<div class="swscroll"><div class="swgrid">';
 function group(kind){
  var arr=kind==="借方"?q.d:q.c;var jarr=judged?(kind==="借方"?judged.d:judged.c):null;
  var h2='<div class="swgroup'+(kind==="貸方"?" cr":"")+'"><div class="gh">'+kind+"</div>";
  arr.forEach(function(r,i){
   h2+='<div class="swline2'+(i===0?" f":"")+'">';
   if(judged){
    var j=jarr[i];
    h2+='<span class="ansval">'+(j.a?esc(j.a):"(無回答)")+'</span><span class="qrowmark '+(j.okA?"a":"x")+'">科目'+(j.okA?"○":"×")+'</span><span class="ansval">'+j.nShow+'</span><span class="qrowmark '+(j.okN?"a":"x")+'">金額'+(j.okN?"○":"×")+"</span>";
   }else{
    var sid=(kind==="借方"?"dA":"cA")+i,nid=(kind==="借方"?"dN":"cN")+i;
    h2+='<select class="qacc" id="'+sid+'"><option value="">科目を選択</option>'+opts.map(function(o){return '<option value="'+esc(o)+'">'+esc(o)+"</option>";}).join("")+'</select><input class="qamt" id="'+nid+'" inputmode="numeric" placeholder="金額(円)">';
   }
   h2+="</div>";
  });
  return h2+"</div>";
 }
 h+=group("借方");h+=group("貸方");
 h+="</div></div>";
 return h;
}
function swRender(judged){
 var box=document.getElementById("sw-play");
 if(swIdx>=swDeck.length){swSummary();return;}
 var q=swDeck[swIdx];
 var opts=judged?null:swOptList(q);
 var h=swBar();
 h+='<div class="card"><span class="qcat">'+(q.cat==="商"?"商業簿記":"工業簿記")+'</span><div class="qtext">'+esc(q.q)+"</div>";
 h+=swRows(q,judged,opts);
 if(!judged){
  h+='<div style="margin-top:14px"><button class="btn primary" id="sw-grade">解答する ✔</button></div>';
 }else{
  h+='<div class="qjudge '+(judged.allOk?"ok":"ng")+'">'+(judged.allOk?"⭕ 正解!":"❌ 残念!")+"</div>";
  var n=Math.max(q.d.length,q.c.length);
  h+='<div class="ans-sw"><b>正解の仕訳</b><table class="tbl"><tr><th>借方</th><th>貸方</th></tr>';
  for(var i=0;i<n;i++){h+='<tr><td>'+(q.d[i]?esc(q.d[i][0])+" "+fmt(q.d[i][1])+"円":"")+"</td><td>"+(q.c[i]?esc(q.c[i][0])+" "+fmt(q.c[i][1])+"円":"")+"</td></tr>";}
  h+="</table></div>";
  h+='<div class="qexp">💡 '+esc(q.exp)+"</div>";
  h+='<div style="margin-top:12px"><button class="btn primary" id="sw-next">'+(swIdx+1<swDeck.length?"次の問題へ ▶":"結果を見る ▶")+"</button></div>";
 }
 h+="</div>";
 box.innerHTML=h;
 if(judged){document.getElementById("sw-next").addEventListener("click",function(){swIdx++;swRender(null);});}
 else{document.getElementById("sw-grade").addEventListener("click",swGrade);}
}
function swGrade(){
 var q=swDeck[swIdx];var jd={d:[],c:[],allOk:true};
 function chk(kind){
  var arr=kind==="借方"?q.d:q.c;var tgt=kind==="借方"?jd.d:jd.c;
  arr.forEach(function(r,i){
   var a=document.getElementById((kind==="借方"?"dA":"cA")+i).value;
   var nv=document.getElementById((kind==="借方"?"dN":"cN")+i).value;
   var n=num(nv);
   var okA=a===r[0],okN=n===r[1];
   if(!okA||!okN)jd.allOk=false;
   tgt.push({a:a,n:nv,nShow:(isNaN(n)?(String(nv).trim()===""?"(無回答)":esc(String(nv).trim())+"円"):fmt(n)+"円"),okA:okA,okN:okN});
  });
 }
 chk("借方");chk("貸方");
 if(jd.allOk){swScore++;swStreak++;if(swStreak>swBest)swBest=swStreak;}else{swStreak=0;if(swWrong.indexOf(q)<0)swWrong.push(q);}
 q._ok=jd.allOk;
 swRender(jd);
}
function swSummary(){
 var box=document.getElementById("sw-play");
 if(window.showToast)showToast("仕訳ドリル完了!"+swDeck.length+"問中"+swScore+"問正解 🎉");
 var pct=swDeck.length?Math.round(swScore/swDeck.length*100):0;
 var h='<div class="card"><h3>結果発表 🎉</h3><p style="font-size:17px"><b>'+swDeck.length+" 問中 "+swScore+" 問正解("+pct+"%)</b> ・ 連続正解最高 "+swBest+" 問</p><div class=\"qsummary\"><div class=\"stline\">";
 swDeck.forEach(function(q,i){h+='<span class="stpill '+(q._ok?"good":"bad")+'">'+(i+1)+"問目 "+(q._ok?"○":"×")+"</span>";});
 h+='</div></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">';
 h+='<button class="btn primary" id="sw-again">もう一度(全問)</button>';
 if(swWrong.length)h+='<button class="btn ghost" id="sw-wrong">まちがいだけ再挑戦('+swWrong.length+"問)</button>";
 h+="</div></div>";
 box.innerHTML=h;
 document.getElementById("sw-again").addEventListener("click",swStart);
 var w=document.getElementById("sw-wrong");
 if(w)w.addEventListener("click",function(){swDeck=swWrong.concat();sh(swDeck);swIdx=0;swScore=0;swStreak=0;swWrong=[];swRender(null);if(window.showToast)showToast("まちがえた"+swDeck.length+"問に再挑戦!");});
}
document.getElementById("sw-start").addEventListener("click",swStart);

/* ---- 択一ドリル ---- */
var qaDeck=[],qaIdx=0,qaScore=0,qaStreak=0,qaBest=0,qaWrong=[],qaChs=null;
function qaStart(){var cat=document.getElementById("qa-cat").value;qaDeck=QAQ.filter(function(x){return cat==="all"||x.cat===cat;});sh(qaDeck);qaIdx=0;qaScore=0;qaStreak=0;qaWrong=[];qaRender(null);}
function qaBar(){return '<div class="qprog"><span>第 '+(qaIdx+1)+" 問 / "+qaDeck.length+" 問</span><span>正解 "+qaScore+" ・ 連続正解 "+qaStreak+"(最高 "+qaBest+")</span></div><div class=\"qbar\"><i style=\"width:"+Math.round(qaIdx/qaDeck.length*100)+"%\"></i></div>";}
function qaRender(judged){
 var box=document.getElementById("qa-play");
 if(qaIdx>=qaDeck.length){qaSummary();return;}
 var q=qaDeck[qaIdx];
 var chs=judged?qaChs:sh(q.ch.concat());
 if(!judged)qaChs=chs;
 var h=qaBar();
 h+='<div class="card"><span class="qcat">'+CATL[q.cat]+'</span><div class="qtext">'+esc(q.q)+'</div><div class="choicelist">';
 chs.forEach(function(c){
  var cls=judged?(c===q.a?"right":(c===judged.pick?"wrong":"")):"";
  h+='<button class="'+cls+'" data-c="'+esc(c)+'"'+(judged?" disabled":"")+">"+esc(c)+"</button>";
 });
 h+="</div>";
 if(judged){
  h+='<div class="qjudge '+(judged.ok?"ok":"ng")+'">'+(judged.ok?"⭕ 正解!":"❌ 不正解 — 正解: "+esc(q.a))+'</div><div class="qexp">💡 '+esc(q.exp)+'</div><div style="margin-top:12px"><button class="btn primary" id="qa-next">'+(qaIdx+1<qaDeck.length?"次の問題へ ▶":"結果を見る ▶")+"</button></div>";
 }
 h+="</div>";
 box.innerHTML=h;
 if(judged){document.getElementById("qa-next").addEventListener("click",function(){qaIdx++;qaRender(null);});}
 else{
  var btns=box.querySelectorAll(".choicelist button");
  for(var i=0;i<btns.length;i++){(function(b){b.addEventListener("click",function(){qaGrade(b.getAttribute("data-c"));});})(btns[i]);}
 }
}
function qaGrade(pick){
 var q=qaDeck[qaIdx];var ok=pick===q.a;
 if(ok){qaScore++;qaStreak++;if(qaStreak>qaBest)qaBest=qaStreak;}else{qaStreak=0;if(qaWrong.indexOf(q)<0)qaWrong.push(q);}
 q._ok=ok;
 qaRender({pick:pick,ok:ok});
}
function qaSummary(){
 var box=document.getElementById("qa-play");
 if(window.showToast)showToast("択一ドリル完了!"+qaDeck.length+"問中"+qaScore+"問正解 🎉");
 var pct=qaDeck.length?Math.round(qaScore/qaDeck.length*100):0;
 var h='<div class="card"><h3>結果発表 🎉</h3><p style="font-size:17px"><b>'+qaDeck.length+" 問中 "+qaScore+" 問正解("+pct+"%)</b> ・ 連続正解最高 "+qaBest+" 問</p><div class=\"qsummary\"><div class=\"stline\">";
 qaDeck.forEach(function(q,i){h+='<span class="stpill '+(q._ok?"good":"bad")+'">'+(i+1)+"問目 "+(q._ok?"○":"×")+"</span>";});
 h+='</div></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">';
 h+='<button class="btn primary" id="qa-again">もう一度(全問)</button>';
 if(qaWrong.length)h+='<button class="btn ghost" id="qa-wrong">まちがいだけ再テスト('+qaWrong.length+"問)</button>";
 h+="</div></div>";
 box.innerHTML=h;
 document.getElementById("qa-again").addEventListener("click",qaStart);
 var w=document.getElementById("qa-wrong");
 if(w)w.addEventListener("click",function(){qaDeck=qaWrong.concat();sh(qaDeck);qaIdx=0;qaScore=0;qaStreak=0;qaWrong=[];qaRender(null);if(window.showToast)showToast("まちがえた"+qaDeck.length+"問に再挑戦!");});
}
document.getElementById("qa-start").addEventListener("click",qaStart);
})();
