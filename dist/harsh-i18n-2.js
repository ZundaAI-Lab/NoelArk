import {harshRevisions2} from './harsh-games-2.js';
export const pairs=[
['一度きりの灯台通信','One glimpse of the lighthouse'],
['一度だけ光る合図を覚え、同じ長短で船を呼ぼう。','Watch one signal, then repeat its short and long flashes to guide the ship.'],
['目の印では見て覚える。手の印になったら灯りを長押し・短押しで再現。船ごとに合図が長くなります。','Watch while the eye is shown. When the hand appears, hold or tap the lamp to repeat the flashes. Each of the three ships has a longer signal.'],
['光の順番をもう一度、耳と目で覚えよう。','Watch and listen to the order of flashes, then try again.'],
['三隻の船が、覚えた灯りを頼りに帰港しました。','All three ships followed your remembered signal into port.'],
['潮待ちの真珠採り','Pearl diving on the tide'],
['開いた貝から真珠を採り、船へ三つ持ち帰ろう。','Collect pearls from open clams and bring three back to the boat.'],
['押した場所へ潜水士が泳ぎます。貝が開いたら近づいて真珠を採り、船の下へ運びます。船の下で空気も補給。岩と潮に注意。','Hold to guide the diver. Approach an open clam to collect its pearl, then return beneath the boat to unload and refill air. Watch the rocks and current.'],
['三つの真珠を船へ運びました。','You brought all three pearls safely back to the boat.'],
['船の下で空気を補給して、もう一度。','Refill your air beneath the boat and try another dive.'],
['川を渡す三角の橋','Triangles across the river'],
['十一部材以内で荷車を支える橋を組もう。','Build a bridge that supports the cart with at most eleven beams.'],
['破線をタップして梁を追加・撤去。三角形をつなぐと橋が安定し、荷車のボタンが使えます。実際の荷重で橋がたわみます。','Tap dashed beams to add or remove them. Join triangles into a stable structure to enable the cart. Its load bends the bridge as it crosses.'],
['試験走行','Test the bridge'],
['梁が荷重を支えきれませんでした。','The beams could not support the load.'],
['三角形の骨組みで、荷車を対岸へ渡しました。','Your triangular framework carried the cart across the river.'],
['彗星の次の夜','The comet tomorrow night'],
['四夜の観測から、五夜目の彗星を予想しよう。','Use four observations to predict the comet on the fifth night.'],
['金の照準を上下に動かし、望遠鏡で次の夜を観測。三回中二回以上、照準の中に捉えれば成功。点の間隔と曲がりが手掛かり。','Drag the gold sight vertically, then use the telescope. Catch the comet at least twice in three predictions. Watch how the gaps and curve change.'],
['次の観測位置を決める','Observe the next night'],
['観測した動きから、次の夜を捉えました。','You used the observed motion to predict the next night.'],
['観測点の間隔と曲がりを見て、次の夜を予想しよう。','Watch the spacing and curve of the observations to predict the next night.'],
['灯りを生む水の物語','How water lights the lamp'],
["電灯が点いた場面を左端に置き、時間をさかのぼって六枚の絵を並べよう。","Arrange six pictures from left to right, tracing the lit lamp back to its cause."],
["絵をドラッグするか二枚を順にタップして入れ替えます。左から右へ、電灯が点いた結果から雪が積もった原因までさかのぼるように並べます。六枚が正しい順番になると完成です。","Drag a picture or tap two pictures in succession to swap them. From left to right, trace the chain backward from the light turning on to snow accumulating. Arrange all six in the correct order to finish."],
['結果から、原因へ','From effect to cause'],
['雪が積もる','Snow gathers'],['雪が溶ける','Snow melts'],['水が流れる','Water flows'],['水車が回る','Wheel turns'],['発電する','Power flows'],['電灯が点く','Lamp lights'],
['水と電気のつながりを、灯りから雪まで遡りました。','You traced the flow of water and electricity from the lamp back to snow.'],
['障害物を越える結晶光路','A crystal path around the rocks'],
["三枚の結晶面で光を反射させ、受光口へ届けよう。","Reflect light from all three crystal surfaces into the receiver."],
["三枚の結晶面の金の取っ手をドラッグして回転させます。石を避け、光がすべての結晶面を反射して右端の受光口に入る状態を保ちます。","Drag the gold handles to rotate the three crystal surfaces. Avoid the rocks and maintain a light path that reflects off all three surfaces into the receiver on the right."],
['三枚の結晶面で光を折り返し、障害物の向こうへ届けました。','Three crystal faces carried the light around the obstacles.'],
['雪夜の単線発車係','Winter single-track dispatcher'],
['二つのホームから、十本の列車を送り出そう。','Dispatch ten trains from two platforms onto one shared track.'],
['緑の信号か列車アイコンで一編成ずつ発車。単線が空くまで次の発車はできません。残り時間の短い列車を先に送り、赤い帯が尽きる前に出発。','Tap a green signal or train icon to dispatch one train. The next departure is locked until the single track is clear. Send trains with less time remaining before their red bar runs out.'],
['上の列車を発車','Dispatch upper train'],['下の列車を発車','Dispatch lower train'],
['待ち時間の長い列車から、順番に発車しよう。','Dispatch the trains that have waited longest first.'],
['十本の列車を、単線区間へ安全に送り出しました。','All ten trains passed safely through the shared track.'],
['耳でほどく弦のうなり','Tune away the beating strings'],
['調律ペグを回し、二つの音のうなりを消そう。','Turn the tuning pegs until the two tones stop beating.'],
['金のペグを上下にドラッグ。基準音と弦の音を重ねて聴き、うなりが遅くなる方へ調整。音を消しているときは下の波のくびれを見ます。三本を調律。','Drag a gold peg up or down. Listen to the reference and string together and make their beats slower. With sound off, watch the narrowing of the wave below. Tune all three strings.'],
['基準弦と調整中の弦を聴く','Listen to reference and string'],
['三本の弦のうなりが消え、澄んだ和音になりました。','The beats faded from all three strings into a clear chord.']
];

// Round two: short necessary labels and explicit score conditions.
pairs.push(...[
  [
    "三隻の合図を覚えて再現。正しい長短の数が得点。",
    "Repeat the signals for three ships. Every correct short or long flash earns points."
  ],
  [
    "目の印では見て覚え、手の印になったら灯りを短押し・長押し。間違えても三問すべて答えられます。全12合図の正答数で採点、9個以上でプレゼント。",
    "Watch when the eye is shown; tap or hold the lamp when the hand appears. Play all three rounds even after mistakes. Score depends on the 12 signals; nine correct signals earn a gift."
  ],
  [
    "90秒以内に真珠を船へ。二つでプレゼント、三つは速さも評価。",
    "Bring pearls aboard within 90 seconds. Two earn a gift; all three also earn a speed bonus."
  ],
  [
    "押した場所へ泳ぎ、開いた貝の真珠を一つずつ船の下へ運びます。船の下で空気を補給。最初の操作から90秒。回収一つ25点、全回収には速さで最大25点を加算。",
    "Hold to swim. Collect one pearl from an open clam and return under the boat, where air also refills. The first input starts 90 seconds. Each delivered pearl earns 25 points; delivering all three adds up to 25 points for speed."
  ],
  [
    "九部材以内で、荷車が渡れる三角の橋を組もう。",
    "Build a triangular bridge with at most nine beams to carry the cart across."
  ],
  [
    "破線をタップして梁を追加・撤去。使う上の接点を選び、三角形をつないで支えます。未完成でも荷車で試せます。足りない支えや大きなたわみは試走で確かめよう。",
    "Tap dashed beams to add or remove them. Choose which upper joints to use and join triangles for support. You may test an unfinished bridge. The cart reveals missing supports and excessive bending."
  ],
  ["観測記録から彗星の五夜目の位置を三回予測しよう。","Predict the comet’s position on the fifth night in three rounds."],
  [
    "金の照準を上下に動かして望遠鏡を押します。最初は直線、次は曲線、最後は四夜目を隠します。予測の近さを三回分採点。65点以上でプレゼント。",
    "Move the gold sight vertically, then press the telescope. First predict a line, then a curve; the last forecast hides the fourth night. Three forecasts score by accuracy. Earn a gift at 65 points."
  ],
  ["列車六本を締切に間に合う順に並べ、右下の信号で出発させよう。","Put all six trains in order to meet their deadlines, then tap the lower-right signal."],
  [
    "上の列車を二つ選ぶかドラッグして順番を交換。表の「出発可」より早くは出られず、走行中は次を出せません。色の棒が予定、金の線が締切。計画中は時計が止まります。信号で運行し、六本中五本でプレゼント。",
    "Select two trains or drag to swap their order. A train cannot leave before its Ready time or while another is travelling. Colored bars show the plan; gold marks show deadlines. The clock stops while planning. Start with the signal; five of six on-time trains earn a gift."
  ],
  ["金の針を緑の帯に合わせ、45秒以内に三本の弦を調律しよう。","Align the gold needle with the green band to tune three strings in 45 seconds."],
  [
    "金のペグを上下に引くか、下の目盛りを直接動かします。緑の帯に1.25秒保つと一本完成。最初の操作から45秒で、完成した弦の数を採点。二本でプレゼント。",
    "Drag the gold peg up or down, or move the lower scale directly. Hold the needle in green for 1.25 seconds to tune a string. The first input starts 45 seconds. Score by tuned strings; two earn a gift."
  ],
  [
    "覚えた合図の正答数で採点しました。",
    "Your score counts correctly remembered signals."
  ],
  [
    "船へ届けた真珠の数で採点しました。",
    "Your score counts pearls delivered to the boat."
  ],
  [
    "三夜の予測の近さで採点しました。",
    "Your score reflects the accuracy of three forecasts."
  ],
  [
    "運行をはじめる",
    "Start the timetable"
  ],
  [
    "運行中",
    "Trains running"
  ],
  [
    "列車を入れ替えて、到着時刻を計画",
    "Swap trains to plan their arrival times"
  ],
  [
    "出発可",
    "Ready"
  ],
  [
    "走行",
    "Travel"
  ],
  [
    "到着まで",
    "Deadline"
  ],
  [
    "間に合った列車の数で採点しました。",
    "Your score counts trains that arrived on time."
  ],
  [
    "調律できた弦の数で採点しました。",
    "Your score counts the strings you tuned."
  ],
  [
    "低い",
    "Flat"
  ],
  [
    "ぴったり",
    "In tune"
  ],
  [
    "高い",
    "Sharp"
  ],
  [
    "金の針を緑の帯へ",
    "Move the gold needle into green"
  ]
]);

// Round three: concise instructions.
pairs.push(...[["三隻の灯りの合図を覚え、短押し・長押しで再現しよう。","Memorize the three ships' signals and repeat them with short and long presses."],["目の印が出ている間に灯りの短い点滅・長い点滅の順番を覚えます。手の印が出たら灯りを短押し・長押しして再現します。三回の合図、全12個の点滅の正解数が得点になります。","While the eye icon is visible, memorize the short and long flashes. When the hand icon appears, reproduce them with short and long presses. Your score depends on correct flashes across all 12 signals in three rounds."],["海に潜り、90秒以内に三つの真珠を船へ運ぼう。","Dive and bring three pearls to the boat within 90 seconds."],["盤面を押すと、その場所へ向かって泳ぎます。開いた貝から真珠を一つずつ取り、船の下まで運びます。船の下で空気を補給できます。最初の操作から90秒以内に三つ届けます。","Press the board to swim toward that point. Collect pearls from open shells one at a time and carry them beneath the boat, where you can also replenish air. Deliver three pearls within 90 seconds of the first input."],["右の金の照準を上下にドラッグし、五夜目の位置を予測して望遠鏡ボタンを押します。最初は直線、次は曲線、最後は三夜分だけの記録から予測します。三回の予測精度が得点になります。","Drag the gold crosshair vertically to predict the fifth night's position, then press the telescope button. The first path is straight, the next curved, and the last shows only three nights of observations. Your score reflects all three predictions."],["上の列車を二つ選ぶかドラッグして順番を交換します。列車は出発可能時刻以降に一台ずつ出発します。予定を示す色の棒と締切の金の線を見比べて、信号ボタンで運行を始めます。","Select or drag two trains to swap their order. Trains depart one at a time after their earliest departure time. Compare the colored schedule bars with the gold deadlines, then press the signal button to run the schedule."],["金のペグを上下にドラッグするか、下の金の針を左右に動かします。針を緑の帯に1.25秒保つと次の弦へ進みます。三本を最初の調整操作から45秒以内に合わせます。音は確認用です。","Drag the gold peg vertically or move the gold needle on the lower gauge horizontally. Keep the needle in the green band for 1.25 seconds to advance to the next string. Tune all three within 45 seconds of the first adjustment. Sound is optional."]]);

// Round four: bridge construction and local inspection.
pairs.push(['八部材以内で、荷車が渡れる三角の橋を組もう。','Build a triangular bridge that carries the cart with at most eight beams.'],['破線を押して梁を追加・撤去。八部材で三角形をつないで支えます。未完成でも荷車で試走。赤くたわむ場所を観察し、工具で同じ橋を直せます。','Tap dashed lines to add or remove beams. Connect triangles within eight beams. Test even an unfinished bridge. Watch where it bends red; use the tools to repair the same bridge.'],['荷車で試す','Test with the cart'],['橋を直す','Repair the bridge']);

// R5: visible material and asymmetric supports.
pairs.push(...[["点を結んで橋を架け、荷車を渡そう。梁はタップで外せます。","Connect the dots to build a bridge for the cart. Tap a beam to remove it."],["点から点へドラッグして梁を張り、梁をタップして外します。木材は23までで、長い梁ほど多く消費し、圧縮で曲がりやすくなります。緑の固定支点を活用して橋を試走し、失敗したら工具で修正します。","Drag between joints to add beams and tap beams to remove them. You have 23 units of timber; longer beams cost more and buckle more easily under compression. Use the green fixed supports, test the bridge and repair it with the tool if needed."],["木材","Timber"],["梁の最長","Max. span"],["点を結ぶ · 梁を押すと外す","Join pins · Tap beams to remove"]]);

// Player-review revisions: keep instructions tied to the current rules.
for(const [id,goal,rules] of [
 ['parcel-22','Hold to swim and bring three pearls to the boat within 60 seconds.','Hold the board to swim toward that point. Collect pearls from slowly moving open clams and carry them beneath the boat to unload and refill oxygen. Moving jellyfish drain oxygen on contact. Deliver all three within 60 seconds of your first input.'],
 ['parcel-27','Reflect light with three crystal mirrors and guide it into the receiver.','Drag the gold handles to turn the three crystal mirrors. Look at the rocks and gaps to plan each reflection toward the receiver on the right. Keep the receiver glowing green to complete the puzzle.'],
 ['parcel-29','Put all six trains in order to meet their deadlines, then tap the lower-right signal.','Select or drag two trains to swap their order. Trains depart one at a time from left to right, never before the departure time on their card. Make every arrival meet its deadline, then press the signal at the lower right of the board. Each arrival time and result appears only after that train has crossed the track.'],
 ['parcel-30','Move the gold pegs up or down to tune three strings within 45 seconds.','Drag the gold pegs at the top of the harp vertically to tune each string. Compare the reference waveform above with the string waveform below. When the beating settles and the green ring completes a circle, advance to the next string. Tune all three within 45 seconds of your first input. You can also check by listening.']
])pairs.push([harshRevisions2[id].goal,goal],[harshRevisions2[id].rules,rules]);
pairs.push(
 ['選んだ結晶を回す','Rotate selected mirror'],['光を通す','Send light'],['結晶をドラッグで配置・選んで回転','Drag to place; select to rotate'],['受光口','Receiver'],
 ['方向変更は＋2分・接続は到着の2分後','Turnaround +2 min; connection +2 min'],['列車 / 出発可 / 所要 / 接続元','Train / Ready / Travel / Feeder'],['予想到着と締切','Arrival and deadline'],['接続待ち','Waiting for feeder'],['棒の右端が金の締切線を越えない順番を探そう','Find an order that meets every gold deadline'],['運行をはじめる','Run schedule'],['接続元の列車を先に到着させてください。','Arrange the feeder train to arrive first.'],
 ['見本と弦の音を聴く','Listen to reference and string'],['弦','String'],['ダイヤルを回して、波の間隔をそろえる','Turn the dial to match the wave spacing'],['重なっています','Waveforms aligned'],['三本の弦の波形が、見本と重なりました。','All three strings match their reference waveforms.'],
 ['酸素','Oxygen'],['長押しで泳ぐ','Hold to swim'],['クラゲに接触！ 酸素が減りました。','Jellyfish contact! Oxygen lost.'],['三つの真珠を船へ届けました。','All three pearls delivered to the boat.'],['酸素がなくなりました。','You ran out of oxygen.'],['制限時間です。','Time is up.']
);

pairs.push(['金のペグを上下に動かす','Move the gold peg vertically'],['列車を入れ替え、全車を締切までに到着させよう','Reorder trains so every arrival meets its deadline'],["出発順 →","Departure order →"],['順番が決まったら信号を押す','Press the signal when your order is ready'],['遅れ','Late'],['締切に間に合った列車の数を記録しました。','The trains arriving on time have been counted.']);

pairs.push(['見本','Reference'],['基準弦と調整中の弦を聴く','Listen to reference and current string']);
