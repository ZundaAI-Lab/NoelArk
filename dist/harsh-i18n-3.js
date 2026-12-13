import {revisions3} from './harsh-games-3.js';
const english=[
 ["Seven-colour candy rollers","Reorder three ribbons at a time to make the seven-colour pattern.","Drag a round lower roller sideways. The three connected ribbons cycle and light up while you move them. Match the upper pattern within 12 moves. Undo is available."],
 ['Fruit cross-section patisserie','Position the knife, cut and match three reference cross-sections.','Turn the gold knife tip and slide its middle. Press the knife icon on the board to reveal and score the cross-section. After showing the result, the next cake appears automatically. Your score is the average of three cuts.'],
 ["Four ovens, two-sided cookies","Bake both sides golden and move six cookies to the tray.","The first tap starts baking. Tap to flip; drag to the tray when both rims are gold. The round ends after 60 seconds or three burns."],
 ['Three equal puffs','Pipe three puffs to the same size.','Hold beneath a piping bag, then release at the gold ring. Tap an oversized puff to remake it. Three matching puffs finish automatically.'],
 ["A crystal in the whirlpool","Keep a gentle current and the right temperature to grow a crystal.","Turn the spoon at the rim and reverse when the current leans to one side. Keep temperature and flow in green."],
 ['Two irons and shades of toast','Overlap the irons to match every shade in the baked pattern.','Drag the gold and blue handles and use the rotation icons to turn the irons. Overlap makes a darker mark. The upper right is the target; the lower right is your current imprint.'],
 ["An unbroken scoop of snow","Carve the ice outline while preserving the gold circle.","Carve from the outer edge around the gold ring and green band. Removed ice cannot return. Use the check to finish at any time."],
 ["Nectar for the central hive","Deliver nine nectar to the central hive within your flight distance.","Drops show nectar, the upper-right slots show capacity, and the upper-left slots show deliveries. Select flowers and the hive, then press the bee to depart. Avoid ponds and flowerbeds. The wind blows right: tailwinds speed up flights and headwinds slow them down. The upper green gauge shows flight distance left; the lower gold gauge shows your planned cost. A plan longer than the green gauge turns red. Deliver everything within the budget to clear. Plan several trips together, or return with a partial load. The undo arrow removes one planned stop; with no plan, it reverses your last flight."],
 ["Three pots, soil and water","Keep soil moisture in green until all three plants bloom.","Hold a watering can above a pot to water it. Keep soil gauges in green. Hold the upper-right tap to refill."],
 ["A network for four mushrooms","Use water to grow fungal roots and connect four mushrooms.","Tap adjacent cells to grow branches from the central fungal root. Soil costs one water and grey rocks cost two. Share branches to save water and connect all four mushrooms. The layout and water budget change every game. Undo is available."]
];
export const pairs=Object.values(revisions3).flatMap((r,i)=>[[r.title,english[i][0]],[r.goal,english[i][1]],[r.rules,english[i][2]]]).concat([
 ['一手戻す','Undo one move'],['金の鉄型を回す','Rotate gold iron'],['青い鉄型を回す','Rotate blue iron'],['飛び立つ','Take off'],
 ['七色の帯が、一本の飴になりました。','Seven ribbons have become one candy.'],['ローラーは三本ずつ帯を入れ替えます。','Each roller cycles three ribbons.'],
 ['三つの切り口に、異なる果実の花が咲きました。','Three different fruit patterns appeared in the slices.'],
 ['六枚のクッキーが、両面こんがり焼けました。','Six cookies are golden on both sides.'],['表と裏の焼き色を見て、裏返そう。','Watch the colour on both sides and flip the cookies.'],
 ['三つの絞り菓子が、同じ大きさにそろいました。','All three puffs are the same size.'],
 ['澄んだ流れの中で、六角の結晶が育ちました。','A six-sided crystal grew in the clear current.'],['速すぎる渦は結晶を傷つけます。','A fast or unbalanced whirlpool damages the crystal.'],
 ['重なる焼き目の濃淡まで、見本にそろいました。','Every overlapping shade matches the sample.'],
 ['削った氷は戻りません。輪郭を残して仕上げよう。','Removed ice cannot return. Preserve the outline as you carve.'],['欠けのない、丸い雪のひと匙ができました。','You carved a round scoop of snow without a chip.'],
 ['六つの花の蜜を、三往復で巣へ届けました。','Nectar from six flowers reached the hive in three trips.'],
 ['土の水分を保ち、三鉢すべてに花が咲きました。','All three pots bloomed with balanced soil moisture.'],['乾き方の違う土を見て、水を分けよう。','Share the water according to how quickly each soil dries.'],
 ['菌糸の枝が、二本の木と二つの共生点を結びました。','The fungal branches connect two trees and both symbiotic patches.']
]);

pairs.push(...[
  [
    "左右に引く",
    "Drag sideways"
  ],
  [
    "タップで焼き始める",
    "Tap to start baking"
  ],
  [
    "焼き上がったクッキーを記録しました。",
    "Your baked cookies have been counted."
  ],
  [
    "育てた結晶の大きさを記録しました。",
    "Your largest crystal has been measured."
  ],
  [
    "作品を仕上げる",
    "Finish the sculpture"
  ],
  [
    "輪郭の精度",
    "Outline accuracy"
  ],
  [
    "削り上げた輪郭の精度を記録しました。",
    "Your carved outline has been scored for accuracy."
  ],
  [
    "花２つ → 巣",
    "2 flowers → hive"
  ],
  [
    "葉を経由して岩を避ける",
    "Use leaves to avoid rocks"
  ],
  [
    "水タンク",
    "Water tank"
  ],
  [
    "補充",
    "Refill"
  ],
  [
    "じょうろを長押し",
    "Hold a watering can"
  ],
  [
    "水を届けて育った花を記録しました。",
    "Growth of the plants you watered has been recorded."
  ],
  [
    "土 1",
    "Soil 1"
  ],
  [
    "岩 2",
    "Rock 2"
  ],
  [
    "水場 +3",
    "Pool +3"
  ],
  [
    "菌糸",
    "Roots"
  ]
]);

pairs.push(['巣','Hive']);

// Current game instructions: full-sentence translations for goal and play rules.
pairs.push(["ローラーを左右に引き、12手以内に七色の帯を見本に合わせよう。","Drag the rollers left or right to match the seven colors within 12 moves."],
["下のローラーを左右にドラッグすると、対応する三本の帯が巡回します。上の見本と七色の順番が一致するように調整します。12手以内に完成させ、一手戻すこともできます。", "Drag a lower roller left or right to cycle its three connected strips. Match the seven-color order to the sample above. Finish within 12 moves; you can undo the previous move."],
["刃の角度は金の取っ手で、位置は中央で調整。三つの断面を見本に合わせよう。","Drag the gold handle to angle the blade and its center to move it. Match all three slices."],
["刃の金の取っ手をドラッグして角度を変え、刃の中央をドラッグして位置をずらします。果実の切り口の大きさと並びが見本に合うと次の課題へ進みます。三つの切り口を完成させます。", "Drag the gold handle to change blade angle and drag the middle of the blade to shift its position. Match the size and order of the fruit cross-sections to the sample to advance. Complete three rounds."],
["タップで裏返して両面を焼き、60秒以内にクッキー六枚をトレーへ運ぼう。","Tap to flip the cookies. Bake both sides and move six to the tray in 60 seconds."],
["最初の操作で焼き始めます。クッキーをタップすると裏返します。両面の縁が金色になったら右のトレーへドラッグします。六枚を届けるか、60秒経過・三枚の焦げで終了します。", "The first input starts baking. Tap a cookie to flip it. Drag it to the tray on the right when both sides have golden edges. The game ends after six deliveries, 60 seconds or three burned cookies."],
["絞り袋で三つの菓子を見本の大きさにそろえよう。", "Pipe three sweets to match the target size."],
["各絞り袋の下を長押しすると菓子が大きくなります。金の輪に大きさが合ったら離します。大きすぎた菓子はタップして作り直せます。", "Hold beneath each piping bag to grow a sweet. Release when its size matches the gold ring. Tap an oversized sweet to start it again."],
["かき混ぜ方を調整し、適温と穏やかな渦で結晶を育てよう。", "Control your stirring to grow a crystal at the right temperature and swirl."],
["鉢の縁にあるスプーンをドラッグしてかき混ぜます。速さを加減し、渦が片側に寄ったら逆向きに回します。温度と渦を緑の範囲に保ち、48秒以内に結晶を育てます。", "Drag the spoon around the bowl. Adjust stirring speed and reverse direction if the swirl builds up to one side. Keep the temperature and swirl in the green zones to grow the crystal within 48 seconds."],
["二つの鉄型を重ね、見本の焼き目と濃淡を再現しよう。", "Overlap two molds to reproduce the sample's pattern and shading."],
["金と青の丸い取っ手をドラッグして鉄型を移動し、回転ボタンで向きを変えます。重なる部分は濃く焼けるため、右下の焼き目を右上の見本に濃淡まで合わせます。", "Drag the gold and blue round handles to move the molds and use the rotation controls to turn them. Overlapping areas bake darker. Match the lower-right pattern to the upper-right sample, including its shading."],
["氷の外側を削り、金の円に近い輪郭を作ろう。", "Carve the ice to match the golden circular outline."],
["氷の外側からドラッグして少しずつ削り、金の円と緑の幅を目安に輪郭を整えます。削った氷は戻せません。十分に一致すると自動で完成し、チェックボタンでも採点できます。", "Drag inward from the outer edge of the ice to carve it toward the gold circle and green tolerance band. Removed ice cannot be restored. A close match finishes automatically, or press the check button to score your work."],
["蜜蜂の航路を決め、体力の範囲内で六つの花を巡ろう。", "Plan a route for the bee to visit all six flowers within its energy budget."],
["花・葉・巣を順に選び、蜜蜂の航路を予約します。桃色と青色の花を一つずつ訪ねて巣へ戻る往復を三回行います。岩を避け、体力3200以内の航路を作ってから出発します。", "Select flowers, leaves and the hive in order to plan the bee's route. Make three trips, visiting one pink and one blue flower before returning to the hive each time. Avoid rocks and plan a route within the 3200 energy budget before departure."],
["じょうろを長押しして土の水分を緑の範囲に保ち、三鉢の花を咲かせよう。","Hold the watering cans to keep moisture in the green and make all three pots bloom."],
["各鉢のじょうろを長押しして水を与え、右上の蛇口を長押しして水を補充します。土の水分を緑の範囲に保つと花が育ちます。水切れ・与えすぎに注意し、42秒以内に三鉢を咲かせます。", "Hold each watering can to water its pot and hold the tap at the upper right to refill. Flowers grow while soil moisture stays in the green zone. Avoid dry or overwatered soil and bloom all three pots within 42 seconds."],
["水を使って菌糸を伸ばし、キノコ二つと木二本をつなごう。", "Use water to grow mycelium and connect two mushrooms and two trees."],
["白い菌糸に隣接するマスをタップして伸ばします。土は水を1、灰色の岩は2消費し、水場では3補充できます。四つの目標をすべてつなぎます。一手戻すこともできます。", "Tap a cell next to the white mycelium to extend it. Soil costs one unit of water, gray rock costs two, and water sources replenish three. Connect all four targets. You can undo the previous move."]);

pairs.push(['切る','Cut'],['次へ','Next'],['切断面','Cross-section'],['切ると断面が現れます','Cut to reveal the cross-section'],['「次へ」で結果を確定','Press Next to confirm'],['金の取っ手で角度・刃の中央で位置を調整','Drag gold tip to rotate; blade centre to slide'],['三つの切り口の一致度を記録しました。','The similarity of your three cuts has been scored.'],['花と巣を順に選び、蜜を9集める航路を作ろう','Select flowers and hive to collect nine nectar'],['蜜を9集めて、巣へ届けました。','Nine nectar collected and delivered to the hive.'],['土 1 ・ 岩 2','Soil 1 · Rock 2'],['枝を共有し、水の範囲内で4つのキノコを結ぶ','Share branches to connect four mushrooms within the water budget'],['四つのキノコが菌糸のネットワークでつながりました。','All four mushrooms are connected by the fungal network.']);

pairs.push(['合計3まで持てます · 1や2でも巣へ戻れます','Carry up to 3 · You may return with 1 or 2']);

pairs.push(['蜜を9集めて、巣へ届けました。短い航路ほど高得点です。','Nine nectar delivered. Shorter routes earn higher scores.']);

pairs.push(['飛行距離を使い切りました。近い花を組み合わせて運びましょう。','Your flight distance ran out. Try grouping nearby flowers into trips.']);
