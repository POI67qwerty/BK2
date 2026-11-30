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
{"cat":"工","q":"標準原価計算で製造間接費配賦差異42,500円(不利差異)を把握した。","d":[["製造間接費配賦差異",42500]],"c":[["製造間接費",42500]],"opts":["製造","売上原価","当期純利益","繰延税金資産"],"exp":"不利差異(実際>配賦額)は借方。処理は「売上原価に賦課」or「翌期に繰り越す」。"}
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
{"cat":"工","q":"直接原価計算で期末在庫に含めないのは?","ch":["固定製造間接費","直接材料費","直接労務費","変動間接費"],"a":"固定製造間接費","exp":"固定費は期間費用として当期計上。全部原価計算と利益が異なる理由。"}
];

/* モード切替 */
var ms=document.getElementById("mode-sw"),mq=document.getElementById("mode-qa");
var sb=document.getElementById("sw-box"),qb=document.getElementById("qa-box");
ms.addEventListener("click",function(){ms.classList.add("on");mq.classList.remove("on");sb.style.display="";qb.style.display="none";});
mq.addEventListener("click",function(){mq.classList.add("on");ms.classList.remove("on");qb.style.display="none";sb.style.display="";});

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
