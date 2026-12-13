export const pairs=[
 ['三声を聴く','Listen to the three voices'],
 ['三つの和音が響く旋律を編みました。','You wove three melodies into complete chords.'],
 ['針が継ぎ目を越え、旋律が戻りました。','The needle crossed every seam and the melody returned.'],
 ['次は鈴を隠した役者の足取りを追おう。','Try following the footsteps of the actor hiding the bell.'],
 ['リボンを巻き戻す','Rewind the ribbon'],
 ['一本のリボンが、柱を避けて輪をくぐりました。','One unbroken ribbon threaded the hoops around the pillars.'],
 ['横風に合わせて、糸の支えを少しずつ戻そう。','Use small corrections at the string bar to counter the crosswind.'],
 ['揺れる人形を、糸でまっすぐ支えました。','You steadied the swaying puppet with its strings.'],
 ['三つの庭に、雪玉を届けました。','You delivered snowballs to all three gardens.'],
 ['壁の高さと横風を見て、もう一度狙おう。','Aim again with the wall heights and crosswind in mind.'],
 ['三声を響かせる和音織り','Weaving Three Voices'],
 ['二つの旋律帯を動かし、三声の音が重ならない和音へ。','Move two melody strips so each chord contains three different pitches.'],
 ['下二段の音符帯を横へドラッグすると旋律がずれます。右の取っ手は上下に動かして音の高さを変えます。各列に三つの異なる音がそろえば次の曲へ。','Drag the lower two strips sideways to shift their melodies. Drag each right-hand grip vertically to change its pitch. Put three different pitches in every column to reach the next piece.'],
 ['六枚のかけらを継ぐレコード','The Six-Piece Record'],
 ["円盤のかけらを交換し、三本の溝を一周つなごう。","Swap record segments to connect all three grooves around the disc."],
 ["円盤のかけらを二つタップして位置を交換します。隣り合うかけらの溝を見比べ、三本の溝が途切れず一周するように並べます。正しくつながると針が一周して完成します。","Tap two record segments to swap their positions. Compare neighboring grooves and arrange the segments so all three grooves run continuously around the disc. When correctly connected, the needle completes a revolution."],
 ['鈴を隠した仮面の役者','The Actor Hiding the Bell'],
 ["仮面が入れ替わっても、鈴を持つ役者を四回見つけよう。","Find the bell-carrying actor in four rounds, even as masks change."],
 ['最初に鈴を持つ役者を覚え、入れ替わる足取りを追います。手の印になったら役者をタップ。四幕のうち三幕で見つけよう。','Remember who holds the bell, then follow their footsteps as the actors trade places. Tap an actor when the hand appears. Find the bell in three of four acts.'],
 ['三太鼓の跳ねる拍','Bouncing Beats on Three Drums'],
 ['落ちる拍を太鼓で打ち返す。赤い休符は見送る。','Strike falling beats with the drums. Let red rests pass.'],
 ['音符が金の線に来たら、その下の太鼓をタップ。赤い×は打たない。空打ちと見逃しを減らし、七割以上の演奏を目指そう。','Tap the drum when a note reaches its gold line. Do not strike red crosses. Avoid extra taps and missed notes to score at least 70 percent.'],
 ['柱を縫う一本のリボン','One Ribbon Around the Pillars'],
 ['一本のリボンを、柱を避けて三つの輪へ通す。','Thread one ribbon through three hoops without crossing the pillars.'],
 ['リボンの先から描き、光る輪を順にくぐって旗へ。柱や自分の布は横切れません。途中から続けられ、巻き戻しでやり直せます。下の帯は残りの長さ。','Draw from the ribbon tip through each glowing hoop to the flag. You cannot cross pillars or your own ribbon. Continue from the tip or rewind to retry. The lower bar shows remaining length.'],
 ['横風の操り人形','The Crosswind Marionette'],
 ["糸の支えを動かし、人形をまっすぐ保つ時間を10秒ためよう。","Move the string support to accumulate ten seconds of upright balance."],
 ['金の横木をつかみ、左右へ少しずつ動かします。人形が右へ倒れたら左へ支え、戻る勢いも抑えよう。まっすぐな時間を十八秒ためる。','Grab the gold bar and make small sideways corrections. Counter a rightward lean from the left, then damp the return swing. Accumulate eighteen steady seconds.'],
 ['雪玉砲と三つの庭','Snowball Cannon and Three Gardens'],
 ["雪玉を発射し、8発以内に三つの籠へ届けよう。","Launch snowballs into three baskets within eight shots."],
 ['砲台から斜め上へドラッグし、離して発射。方向と引いた距離で飛び方が変わります。横風にも注意。八発以内に三つの庭へ。','Drag upward from the cannon and release to fire. Direction and drag distance set the shot. Allow for crosswinds. Reach all three gardens in eight shots.'],
 ['風で彩る紙吹雪の旗','Confetti Flags in the Wind'],
 ["送風機を操作し、十八枚の紙吹雪をそれぞれ同じ色の旗へ運ぼう。","Use the fans to guide eighteen pieces of confetti to matching flags."],
 ['送風機を長押しすると向かい側へ風が吹きます。青い風の帯にある紙だけを押し、下では勢いで進みます。十八枚のうち十三枚を同じ色へ。','Hold a fan to blow towards the other side. Wind pushes paper only inside the blue band; below it, paper coasts with momentum. Sort thirteen of eighteen sheets into matching colors.']
];

for(let n=0;n<=4;n++)pairs.push(['鈴の役者を '+n+' / 4 回、見つけました。','Found the bell bearer '+n+' / 4 times.']);
for(let n=0;n<=18;n++)pairs.push([n+' / 18 枚が、同じ色の旗を彩りました。',n+' / 18 sheets decorated matching flags.']);

pairs.push(...[
  ["音符の帯と音の高さを調整し、各列にド・ミ・ソをそろえよう。","Adjust note strips and pitches so each column contains Do, Mi and Sol."],
  ["下二段の帯を左右にドラッグするか矢印でずらし、右のつまみで音の高さを切り替えます。各列にド・ミ・ソが一つずつそろうと次の曲へ進みます。三曲あり、音を消していても遊べます。","Drag the lower two strips horizontally or use the arrows, and adjust pitch with the knobs on the right. Match one Do, Mi and Sol in every column to advance. There are three songs and sound is optional."],
  [
    "最初に鈴を持つ役者を覚え、移動する体を追います。途中で二人の仮面が入れ替わるので、色や形だけでは見つかりません。手の印で回答。正解一幕25点、三幕でプレゼント。",
    "Remember the bell bearer and track their moving body. Two actors exchange masks during a move, so color and shape alone will mislead you. Tap when the hand appears. Each correct act earns 25 points; three earn a gift."
  ],
  ["金の線に音符が重なったら太鼓を打ち、休符（⊘）は見送ろう。","Hit the drum as notes reach the gold line. Skip the rests (⊘)."],
  [
    "音符が金の線に来たら下の太鼓をタップ。四角い⊘は休む印です。正しい音符一つ5点、空打ちと休符への打撃は2点減点。最後まで演奏し、70点でプレゼント。",
    "Tap a drum when a note reaches the gold line. Square ⊘ symbols mean rest. Each correct note earns 5 points; extra taps and struck rests cost 2. Play the whole piece. Earn a gift at 70 points."
  ],
  [
    "一本のリボンを、柱を避けて番号順に輪へ通す。",
    "Thread one ribbon through the numbered hoops around the pillars."
  ],
  [
    "リボンの先から描き、四つ、次は五つの輪を番号順にくぐって旗へ。柱や自分の布は横切れません。後で通る道も残して計画しよう。途中から続けられ、巻き戻せます。下の帯は残りの長さ。",
    "Draw from the tip through four hoops, then five, in numbered order to the flag. Do not cross pillars or your ribbon. Leave room for the later route. Continue from the tip or rewind. The lower bar shows remaining length."
  ],
  [
    "金の横木をつかみ、左右へ少しずつ動かします。人形が右へ倒れたら左へ支え、戻る勢いも抑えよう。支えてまっすぐに保った時間で採点。10秒で100点、60点でプレゼント。",
    "Grab the gold bar and make small sideways corrections. Counter a rightward lean from the left and damp the return. Earn points for time kept steady under control: 10 seconds earns 100, and 60 points earns a gift."
  ],
  [
    "砲台から斜め上へドラッグし、離して発射。方向と距離で飛び方が変わります。横風にも注意。8発で、届いた庭が一つ33点、二つ67点、三つ100点。二つでプレゼント。",
    "Drag upward from the cannon and release. Direction and distance set the shot; allow for crosswinds. Eight shots: one garden earns 33, two 67, and three 100 points. Two gardens earn a gift."
  ],
  [
    "送風機を長押しすると向かい側へ風が吹きます。青い帯で紙を押し、下では勢いで進みます。六枚を逃すと終了。正しく分類した枚数で採点、十八枚中十三枚でプレゼント。",
    "Hold a fan to blow across the blue band; below it, paper coasts with momentum. Six misses end the run. Score by correctly sorted sheets. Thirteen of eighteen earn a gift."
  ],
  [
    "縦に ド・ミ・ソ を一つずつ",
    "One Do, Mi and Sol per column"
  ],
  [
    "音の高さ",
    "Pitch"
  ],
  [
    "音は確認用・無音でも解けます",
    "Listening is optional; solve in silence"
  ],
  [
    "ド",
    "Do"
  ],
  [
    "ミ",
    "Mi"
  ],
  [
    "ソ",
    "Sol"
  ],
  [
    "♪ 打つ　⊘ 休む",
    "♪ Strike   ⊘ Rest"
  ],
  [
    "まっすぐ支えた時間を記録しました。",
    "Your steady time has been recorded."
  ],
  [
    "届けた庭の数を記録しました。",
    "The number of gardens reached has been recorded."
  ]
]);

pairs.push(...[
  ["最初に鈴を持つ役者を覚え、動く役者の体を追います。途中で仮面が入れ替わるので、仮面の色や形だけで判断しないようにします。手の印が出たら役者を選び、四回の正解数を競います。","Memorize the actor holding the bell and track their moving body. Masks swap during the round, so do not rely on mask color or shape. Select the actor when the hand icon appears; your score depends on four answers."],
  ["音符が金の線に重なる瞬間に下の太鼓をタップします。四角い⊘は休符なので打たずに見送ります。空打ちを避けて最後まで演奏し、正確さで得点を競います。","Tap the drum as a note crosses the gold line. A square ⊘ is a rest, so let it pass without striking. Avoid extra strikes and play through the performance to earn a score based on accuracy."],
  ["上の金の横木を左右にドラッグします。人形が右へ倒れたら左へ支えるように動かし、戻る勢いにも注意します。まっすぐな状態を保った時間を10秒ためると完成です。","Drag the gold crossbar at the top left or right. Move it left to counter a rightward lean, and account for the returning momentum. Accumulate ten seconds of upright balance to finish."],
  ["砲台から斜め上へドラッグし、手を離して雪玉を発射します。ドラッグの向きと距離で飛び方が変わります。壁や横風を考慮して、8発以内に三つの籠へ届けます。","Drag diagonally upward from the launcher and release to fire a snowball. Drag direction and distance determine its flight. Account for walls and crosswinds to reach all three baskets within eight shots."],
  ["送風機を長押しして向かい側へ風を送ります。青い帯の中で紙吹雪の横方向の動きを変え、下では慣性で進ませます。十八枚を同じ色の旗へ運ぶことを目指し、六枚逃すと終了します。","Hold a fan to blow toward the opposite side. Steer confetti horizontally within the blue zone; below it, pieces continue by inertia. Guide eighteen pieces to matching flags; missing six ends the game."]
]);
pairs.push(
 ['リボンを一手戻す','Undo one ribbon step'],
 ['交差点は一度だけ','Use each junction once'],
 ['通路に一本のリボンを引き、輪を番号順にくぐって旗へ。','Draw one ribbon along the paths, through the numbered rings to the flag.'],
 ['先端から通路をなぞります。輪は番号順、同じ交差点は一度だけ。近道で後の通り道を塞がないように。↶で一手ずつ戻せます。二つの庭を完成させよう。','Trace a path from the ribbon tip. Visit rings in order and each junction only once. Keep later routes open when choosing shortcuts. Use ↶ to undo one step. Complete both gardens.']
);

pairs.push(['交差点を縫う一本のリボン','One Ribbon Through the Junctions']);
pairs.push(
 ["リボンを描き、障害物を避けながら番号順に輪を通して旗へ届けよう。","Draw the ribbon through numbered rings to the flag without crossing obstacles."],
 ["リボンの先端からドラッグし、番号順に輪を通して旗へつなぎます。箱・枠・自分のリボンは横切れません。途中で手を離して続けたり、一手戻したりできます。二つの課題を完成させます。","Drag from the ribbon tip through the rings in numerical order to the flag. Do not cross boxes, the border or your own ribbon. You can release to continue later or undo. Complete both routes."]
);
