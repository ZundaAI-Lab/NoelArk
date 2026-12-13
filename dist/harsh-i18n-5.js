export const pairs=[
['浅瀬を避ける二灯台航路','A course past two lighthouses'],["浅瀬を避け、燃料の範囲内で二つの灯台を通る航路を引こう。","Draw a route past both lighthouses to the harbor, avoiding shallows and conserving fuel."],['船から港まで海図を一筆で描く。浅瀬を避け、二つの灯台の輪を通ると出航できます。短い航路ほど高得点。','Draw a continuous course from ship to harbour. Avoid shoals and pass both lighthouse rings to enable departure. Shorter routes score higher.'],['航路を出航','Sail the plotted course'],['航路を消す','Erase the course'],['浅瀬を避け、二つの灯台へ寄港しました。','You avoided the shoals and visited both lighthouses.'],
["刃と石目が重なる瞬間に叩き、八つの石を割ろう。","Strike when the blade aligns with the marked grain to split eight stones."],['石を選び、刃が石目に沿う瞬間に叩く。外すと結晶にひびが入り、四回で割れます。','Select a rock and strike as the blade follows its grain. Mistimed strikes crack the crystal; four cracks break it.'],['石目に沿って母岩を外しました。','You removed the stone along its grain.'],['結晶が割れました。石目と刃が重なる瞬間を狙おう。','The crystal broke. Wait for the blade to align with the grain.'],
['三つの高波と氷の柱','Three waves and the ice pillars'],["波が柱に到達する瞬間にタップし、三回の波から守ろう。","Tap each pillar as the wave reaches it to defend against three waves."],['三回の波は次第に速くなります。金の輪へ波が来たら柱をタップ。誤クリックは7点減点。63点以上でクリア。','Three waves get progressively faster. Tap a pillar when the crest reaches its golden ring. Wrong taps cost 7 points. Score 63 to clear.'],['三つの高波から氷柱を守りました。','You protected the ice pillars through three waves.'],['波の先端を見て、一度ずつ柱を守ろう。','Watch the wave crest and protect each pillar once.'],
['三つの水鉢の氷庭','The three-basin frost garden'],["水鉢の間で水を移し、二つの庭の水位を見本に合わせよう。","Pour water between bowls to match the target levels in both gardens."],["水の入った鉢から別の鉢へドラッグして水を移します。元の鉢が空になるか、移した先が満杯になるまで注ぎます。金の目印と水位を合わせる課題が二回あります。","Drag from a bowl containing water to another bowl. Water pours until the source is empty or the destination is full. Match the water levels to the gold marks in two rounds."],['ひと注ぎ戻す','Undo one pour'],['水を分け、二つの氷庭を育てました。','You divided the water and grew both frost gardens.'],
['氷の宿の暖かい夜','A warm night in the ice inn'],['旅人を暖め、氷壁を守って夜を過ごす。','Keep the guest warm while protecting the ice wall.'],['暖炉と冷却管の金のつまみを上下へ。旅人が緑の顔で壁が凍った時間を14秒保とう。燃料と突風にも注意。','Move the gold heating and cooling knobs vertically. Keep the guest green and the wall frozen for 14 seconds. Watch fuel and drafts.'],['旅人を暖めながら、氷の壁も守りました。','You kept the guest warm and the ice wall safe.'],['暖炉は旅人へ、冷却は氷壁へ。両方の温度を見守ろう。','Heat warms the guest; cooling protects the wall. Watch both temperatures.'],
['自分だけの六枝雪片','Your own six-branched snowflake'],['長い主枝と、離れた場所から二本の横枝を描く。','Draw a long stem and two side branches from separate points.'],["中心から外へ、主枝をまっすぐ一筆で描きます。主枝の異なる位置から横枝を左右に一本ずつ描きます。三本目を描き終えると、長さ・形・配置などが採点されます。","Draw a straight main branch outward from the center. Draw two side branches on opposite sides from different points along the main branch. After the third stroke, the lengths, shapes and arrangement are scored."],['主枝と二組の側枝から、あなたの雪片が咲きました。','Your stem and two sets of branches have grown into a snowflake.'],
["長さと向きを合わせて氷を切り、三本を溝に収めよう。","Cut the ice at the right length and angle to fit three icicles into their slots."],['上の氷の金の端をドラッグして回し、育った長さでハサミを押す。三本の溝へ収めよう。四回割ると終了。','Drag the golden tip to turn the upper ice. Press the scissors at the right length. Fill all three grooves. Four broken pieces end the round.'],['氷柱を切る','Cut the icicle'],['三本の氷が、それぞれの溝へ収まりました。','All three ice pieces fit their grooves.'],['溝の長さと向きを見比べて、氷を切ろう。','Compare the groove length and angle before cutting.'],
['突風を越える氷帆レガッタ','Ice-sail gust regatta'],["金の取っ手で帆を風向きに合わせ、ヨットで港を目指そう。","Turn the gold handle to trim the sail for the wind and reach the harbor."],['右の巻き上げ輪をドラッグして帆の角度を調節。赤い突風では帆を縮め、穏やかな風で広げよう。43秒以内に港へ。','Drag the right winch to trim the sail. Reef in red gusts and spread the sail in gentle wind. Reach the harbour in 43 seconds.'],['帆を縮める','Reef the sail'],['風を読んで帆を操り、港へ到着しました。','You read the wind, trimmed the sail and reached the harbour.'],['突風では帆を縮めよう。','Reef the sail during gusts.'],['風向きと帆の張りを見て、速さを保とう。','Watch wind direction and sail trim to maintain speed.']
];

// Round 2: readable concepts, precision and earned progress.
pairs.push(...[
  [
    "石を選び、刃が石目に沿う瞬間に叩く。四回のひびで終了。外せた八つの母岩の数で採点し、五つ以上でプレゼント。",
    "Select a rock and strike when the blade follows its grain. Four cracks end the round. Your score counts the eight pieces removed. Remove at least five for a gift."
  ],
  [
    "三回の波は次第に速くなります。金の輪へ波が来たら柱をタップ。守ると7点、誤クリックは7点減点。得点をそのまま記録し、63点以上でプレゼント。",
    "Three waves get faster. Tap a pillar when the crest reaches its golden ring. Each protection earns 7 points and each wrong tap costs 7. Keep your earned score; 63 points wins a gift."
  ],
  ["金のつまみを上下に動かし、客室と氷壁を適温にして快適時間を14秒ためよう。","Drag the gold knobs to keep both temperatures in range and build up 14 seconds of comfort."],
  [
    "暖房は客室を暖め、冷却管は氷壁を冷やします。金のつまみを上下へ動かすと開始。両方の温度が目標内の時間を14秒ためよう。快適に保てた時間で採点、70点でプレゼント。",
    "Heating warms the room; the cooling pipe chills the ice wall. Move a gold knob vertically to begin. Keep both temperatures in their target ranges for 14 seconds. Comfortable time determines your score. Earn a gift at 70 points."
  ],
  [
    "中心から主枝、違う場所から横枝を描きます。主枝の長さ40点、側枝二本で40点、根元の間隔20点。途中でも星ボタンで飾れます。70点以上でプレゼント。",
    "Draw a stem from the centre and side branches from different points. Stem length earns 40 points, two side branches 40, and spacing 20. Use the star to display an unfinished snowflake. Earn a gift at 70 points."
  ],
  [
    "上の氷の金の端をドラッグして回し、育った長さでハサミを押す。長さ±16、向き±10°まで溝に入ります。着地の印と精度を確かめ、三本の平均で65点以上を目指そう。四回割ると終了。",
    "Drag the golden tip to turn the ice, then cut at the right length. Grooves allow ±16 in length and ±10° in angle. Watch the landing marks and precision. Average at least 65 points over three pieces for a gift. Four broken pieces end the round."
  ],
  [
    "金の取っ手で帆角度を緑の向きへ。風の利用率と推進が上がると速くなります。赤い突風では帆ボタンで小さく、穏やかなら大きく。最初の操作から43秒。距離で採点し、80点でプレゼント。",
    "Turn the gold handle to align the sail with the green direction. Better wind capture and thrust increase speed. Use the sail button to reef in red gusts and spread it in light wind. You have 43 seconds from your first action. Distance determines the score; earn a gift at 80 points."
  ],
  [
    "取り出した結晶の数を記録しました。",
    "Your recovered crystals have been counted."
  ],
  [
    "快適に保てた時間を記録しました。",
    "Your comfortable time has been recorded."
  ],
  [
    "主枝・側枝・根元の間隔を評価しました。",
    "Stem length, side branches and spacing have been scored."
  ],
  [
    "氷の長さと向きの精度を記録しました。",
    "The length and angle precision of your ice has been recorded."
  ],
  [
    "港まで進んだ距離を記録しました。",
    "Your progress towards the harbour has been recorded."
  ],
  [
    "氷壁",
    "Ice wall"
  ],
  [
    "客室",
    "CABIN"
  ],
  [
    "−1 °C 以下",
    "≤ −1 °C"
  ],
  [
    "暖房",
    "Heating"
  ],
  [
    "壁の冷却",
    "Wall cooling"
  ],
  [
    "快適",
    "Comfort"
  ],
  [
    "燃料",
    "Fuel"
  ],
  [
    "冷たい風",
    "Cold draft"
  ],
  [
    "金のつまみを動かす",
    "Move a gold knob"
  ],
  [
    "主枝",
    "Stem"
  ],
  [
    "側枝",
    "Branches"
  ],
  [
    "間隔",
    "Spacing"
  ],
  [
    "長さ",
    "Length"
  ],
  [
    "向き",
    "Angle"
  ],
  [
    "風",
    "Wind"
  ],
  [
    "突風",
    "Gust"
  ],
  [
    "穏やか",
    "Light"
  ],
  [
    "風の利用",
    "Wind capture"
  ],
  [
    "帆角度",
    "Sail angle"
  ],
  [
    "緑へ合わせる",
    "Align with green"
  ],
  [
    "小さい帆",
    "Reefed sail"
  ],
  [
    "大きい帆",
    "Full sail"
  ],
  [
    "推進",
    "Thrust"
  ],
  [
    "速さ",
    "Speed"
  ],
  [
    "傾き",
    "Heeling"
  ],
  [
    "金の取っ手を回す",
    "Turn the gold handle"
  ]
]);

// Round 3
pairs.push(...[
  ["船から港まで盤面を一筆でドラッグして航路を描きます。浅瀬を避け、二つの灯台の輪を通って燃料内に収めます。条件を満たしたら出航ボタンを押します。","Drag a continuous route from the ship to the harbor. Avoid shallows, pass through both lighthouse rings and stay within the fuel budget. Press Sail when the route satisfies the conditions."],
  ["石を選び、動く刃が金の石目に重なる瞬間に叩きます。八つの石を割ることを目指します。4回失敗すると終了します。","Select a stone and strike when the moving blade aligns with the marked grain. Try to split all eight stones. Four misses end the game."],
  ["波の先端が金の輪に重なる瞬間に柱をタップします。一回の波につき各柱を一度ずつ守ります。波は三回あり、少しずつ速くなります。","Tap a pillar when the wave front reaches its gold ring. Defend each pillar once per wave. Three waves arrive, each faster than the last."],
  ["左の冷却・右の暖房のつまみを上下にドラッグします。客室を18〜24℃、氷壁を−1℃以下に保ち、快適時間を14秒ためます。温度が外れると快適時間が減ります。燃料切れや50秒経過などで終了します。","Drag the cooling knob on the left and heating knob on the right. Keep the room at 18–24°C and the ice wall at −1°C or colder to accumulate 14 seconds of comfort. Time decreases outside the target range. Running out of fuel or reaching 50 seconds can end the game."],
  ["主枝と二本の横枝を描き、雪の結晶の形を作ろう。","Draw a main branch and two side branches to create a snowflake."],
  [
    "中心から主枝を伸ばし、その左右に一本ずつ、根元を離して斜め外へ描こう。一筆戻しで直せます。星で途中の作品も飾れます。",
    "Draw a stem from the centre, then one branch on either side, starting at separate points and slanting outwards. Undo a stroke to revise. The star also displays unfinished work."
  ],
  ["氷は自動で伸びるので、金の取っ手を回して向きを合わせ、下の溝と長さが合った瞬間にハサミを押します。三本を収めることを目指し、4回失敗すると終了します。","The ice grows automatically. Drag the gold handle to set its angle and press the scissors when its length matches the slot. Fit all three icicles; four misses end the game."],
  ["金の取っ手で帆の角度を調整します。突風では帆ボタンで帆を縮め、穏やかな風では広げます。船が傾きすぎないようにしながら900m先の港を目指します。","Drag the gold handle to adjust sail angle. Reef the sail with the sail button in gusts and unfurl in calmer wind. Avoid excessive heel while sailing 900 meters to the harbor."],
  [
    "帆を広げる",
    "Spread the sail"
  ]
]);

// Round 4: visible partial feedback and retained failure causes.
pairs.push(...[
  [
    "中心から主枝を伸ばし、左右へ一本ずつ。三筆まで。上の点数を見て一筆戻しで直せます。✓で途中の作品も飾れます。",
    "Draw a stem from the centre and a branch on each side. Up to three strokes. Watch the scores and undo to revise. Use ✓ to display any finished strokes."
  ],
  [
    "飾る",
    "Display"
  ],
  [
    "中心から",
    "Start at centre"
  ],
  [
    "枝の途中から",
    "Start on a stem"
  ],
  [
    "根元を離す",
    "Space the roots"
  ],
  [
    "長く伸ばす",
    "Extend the stroke"
  ],
  [
    "まっすぐ",
    "Straighten"
  ],
  [
    "斜め外へ",
    "Slant outwards"
  ],
  [
    "反対側",
    "Other side"
  ],
  [
    "転覆の危険",
    "Capsize risk"
  ],
  [
    "転覆",
    "Capsized"
  ],
  [
    "時間切れ",
    "Time up"
  ],
  [
    "残り",
    "Remaining"
  ]
]);
