import {revisions4} from './harsh-games-4.js';
const english={
 'parcel-41':['A Folded Garden in the Rain','Tilt the paper leaf to water all three flowers.',"Tilt the golden handle to direct fifteen drops. Deliver two drops to each pot."],
 'parcel-42':['Quieting the Swinging Bells','Pull the three ropes to settle the swinging bells.',"Drag rope handles against the swing and release near the centre. Keep all three bells still for two seconds."],
 'parcel-43':['Two Dies, Three Metal Reliefs','Press the metal down to the green cross-section.','Choose the two- or three-column die, move it sideways, then pull it down to press. Each press lowers those columns one step. Plan overlapping strikes to finish three plates.'],
 'parcel-44':['The Gardener’s Skyward Move','Move the flowerpot to balance the walking gardener.',"Drag the flowerpot opposite the gardener to keep the platform level for twenty-six seconds."],
 'outer-0-0':['Five Gates for a Thermal Airship','Heat the air to rise and vent it to sink through five gates.',"Hold the flame to rise or the right vent to descend. The first hold starts the journey. Plan ahead for heat and momentum."],
 'outer-0-1':['Steam Power for the City','Balance water, fire and steam to light five homes.',"Toggle fire, water and steam. Watch water and pressure, and keep the wheel needle in the green band to light five homes."],
 'outer-0-2':['The Copper Claw Toy Rescue','Collect a pile of toys with just three scoops.',"Drag the trolley or hold left/right. Lower the claw to scoop up to four nearby toys and deliver them automatically. Study the pile and choose three scoops."],
 'outer-0-3':['Three Harbours of the Waterwheel Canal','Use the waterwheel gates to route rafts to matching harbours.',"Tap wheel handles to redirect the current. Match each bright boat sign to its harbour. Nearby boats lock a gate."],
 'outer-0-4':['Three Depths of Buoyancy','Pump ballast in or out to stop at each glowing depth.',"Hold left to fill ballast and sink, or right to drain and rise. Hover at each glowing layer to collect a sample. Buoyancy changes with depth."],
 'outer-0-5':['Airways from Mould to Sky','Rotate the pipes to vent all three moulds outside.','Tap a pipe to rotate it. Connect every open end and the three outlets on the right. Casting begins automatically once the air network is complete.']
};
export const pairs=Object.entries(english).flatMap(([id,values])=>['title','goal','rules'].map((key,i)=>[revisions4[id][key],values[i]])).concat([
 ['三輪に水が届き、紙の庭が咲きました。','All three flowers bloomed in the paper garden.'],
 ['折り目の傾きで、しずくの飛ぶ向きが変わります。','The leaf’s fold changes the droplets’ direction.'],
 ['引く力で揺れの勢いを消し、三つの鐘が静まりました。','Your counter-pulls settled all three bells.'],
 ['揺れと反対へ短く引き、中心では力を抜こう。','Pull briefly against the swing and release near the centre.'],
 ['プレスを下ろす','Lower the press'],['一打戻す','Undo one strike'],
 ['三つの金属板に、狙った深さの浮き彫りができました。','All three metal plates match their relief profiles.'],
 ['鉢を動かすと、歩く庭師の重さを釣り合わせられます。','Move the pot to counterbalance the walking gardener.'],
 ['庭師を乗せた花壇を、水平を保って運びました。','The flowerbed and gardener arrived safely.'],
 ['炎で空気を温め、弁で冷まして、高度を保とう。','Heat the air with the flame or cool it with the vent to control altitude.'],
 ['雲の街の五つの門を通り抜けました。','You passed the cloud city’s five gates.'],
 ['水・火・蒸気は、釜と車輪につながっています。','Water, fire and steam directly drive the boiler and wheel.'],
 ['変わる荷重に合わせ、蒸気の力で街を灯しました。','Steam power lit the city through changing loads.'],
 ['つかむ','Grab'],['三つのおもちゃを、爪で持ち上げて箱へ届けました。','The claw delivered all three toys to the box.'],
 ['爪の揺れが落ち着いてから、おもちゃの上へ下ろそう。','Let the claw settle before lowering it over a toy.'],
 ['バラストの水を出し入れして、浮く力と沈む力を釣り合わせよう。','Add or drain ballast water to balance rising and sinking forces.'],
 ['浮力を抑え、三つの深さで標本を静かに採集しました。','You held the submarine steady at all three sampling depths.'],
 ['深い水ほど、バラストを少なくして浮力を調整します。','Deeper water requires less ballast to keep the submarine steady.'],
 ['空気の逃げ道がつながり、三つの鋳型が満たされました。','The airways opened and all three moulds filled.']
]);

pairs.push(...[["届いたしずくの数を記録しました。","Your delivered drops have been counted."],["手で鎮めた鐘の揺れを得点にしました。","Your damping work has been scored."],["水平に保って運べた時間を記録しました。","Your level transport time has been scored."],["長押しで出発","Hold to depart"],["通り抜けた門の数を記録しました。","Your untouched gates have been counted."],["水位","Water"],["圧力","Pressure"],["停止","Stopped"],["回転が遅い","Too slow"],["回転が速い","Too fast"],["安定した回転","Steady rotation"],["負荷","Load"],["火","Fire"],["給水","Water feed"],["蒸気","Steam"],["街へ送った蒸気の力を記録しました。","Your useful steam supply has been scored."],["← つかむ範囲 →","Scoop area"],["3回で集めよう","Three scoops"],["集めたおもちゃの得点です。","Points from your collected toys."],["採集できた標本の数を記録しました。","Your collected samples have been counted."],["点灯 0 / 5","Homes lit 0 / 5"],["点灯 1 / 5","Homes lit 1 / 5"],["点灯 2 / 5","Homes lit 2 / 5"],["点灯 3 / 5","Homes lit 3 / 5"],["点灯 4 / 5","Homes lit 4 / 5"],["点灯 5 / 5","Homes lit 5 / 5"]]);

// Current game instructions: full-sentence translations for goal and play rules.
pairs.push(["紙の葉を傾け、三つの鉢にしずくを二滴ずつ届けよう。", "Tilt the paper leaves to deliver two drops to each of the three pots."],
["金の取っ手をドラッグして紙の葉を傾けます。落ちてくるしずくを三つの鉢へ振り分け、各鉢に二滴ずつ届けます。使えるしずくは15滴です。", "Drag the gold handles to tilt the paper leaves. Guide the falling drops into the three pots, two per pot. You have 15 drops available."],
["綱を引いて揺れを抑え、三つの鐘を2秒間静かに保とう。", "Pull the ropes to damp the motion and keep all three bells still for two seconds."],
["下の綱の取っ手を左右にドラッグし、鐘の揺れを打ち消すように引きます。三つすべてが静かな状態を2秒間保つと完成し、65秒で終了します。", "Drag the rope handles left or right to counter the bells' motion. Keep all three still for two seconds to finish; the game ends after 65 seconds."],
["金型を使って金属を押し下げ、三枚の見本の断面を作ろう。", "Press the metal with dies to reproduce three sample profiles."],
["幅二列・三列の金型を選び、上の金型を横に動かして位置を決め、下へ引いてプレスします。押した列が一段ずつ下がります。見本と同じ深さにそろえ、三枚の金属板を完成させます。", "Choose a two- or three-column die. Move it horizontally into position and pull downward to press. Each press lowers the covered columns by one step. Match the sample depths on all three metal plates."],
["鉢を動かして庭師の重さを釣り合わせ、26秒間花壇を支えよう。", "Move the pots to balance the gardener and support the garden for 26 seconds."],
["花の鉢を左右にドラッグし、移動する庭師と釣り合うように重さを配分します。26秒間の航行で水平に保てた時間が得点になります。大きな傾きが続くと終了します。", "Drag the flowerpots left or right to counterbalance the moving gardener. Your score reflects how long the garden stays level during the 26-second trip. Sustained excessive tilt ends the game."],
["炎を長押しで上昇、弁を長押しで下降。飛行船で五つの門をくぐろう。","Hold the flame to rise or the valve to descend. Fly through five gates."],
["炎を長押しすると上昇し、右の弁を長押しすると下降します。最初の長押しで出発し、慣性を考えて門の手前から高度を調整します。3回衝突すると終了します。", "Hold the flame to rise and the right vent to descend. The first press starts the flight; adjust altitude before reaching each gate to account for inertia. Three collisions end the game."],
["火・給水・蒸気を調整し、五軒の家に灯りをともそう。", "Control fire, water and steam to light five houses."],
["火・給水・蒸気のボタンを押してオン・オフを切り替えます。水位と圧力を管理し、蒸気を出しながら回転の針を緑に保ちます。60秒以内に五軒を点灯させます。水切れや圧力の上がりすぎで終了します。", "Toggle the fire, water supply and steam controls. Manage water and pressure while releasing steam and keeping the speed needle in the green zone. Light five houses within 60 seconds; running low on water or excessive pressure ends the game."],
["クレーンを操作し、三回のつかみ取りでおもちゃを集めよう。", "Operate the crane to collect toys in three grabs."],
["台車をドラッグするか左右のボタンを長押しして位置を調整します。爪を下ろすと近くのおもちゃを最大4個つかみ、自動で箱へ運びます。三回のつかみ取りで得点を競います。", "Drag the trolley or hold the left and right buttons to position it. Lower the claw to grab up to four nearby toys and deliver them to the box automatically. Score as much as possible in three grabs."],
["水門を切り替え、十二隻の荷舟をそれぞれ同じ印の港へ導こう。", "Switch the water gates to guide twelve boats to their matching harbors."],
["水車の上の取っ手をタップして水門を切り替えます。舟の札と同じ印の港へ向かうよう流れを選びます。舟が近い水門は操作できず、十二隻が到着すると終了します。", "Tap the handles above the water wheels to switch the gates. Choose routes that lead each boat to the harbor with its matching symbol. Gates cannot be switched when a boat is nearby; the game ends after twelve arrivals."],
["水を出し入れして潜水艇の深さを調整し、三つの標本を採ろう。", "Adjust the submarine's ballast to collect three samples at different depths."],
["左のボタンを長押しして水を入れると沈み、右で水を抜くと浮きます。光る目標層で艇の動きを1.8秒間静めると自動採集します。55秒以内に三つの標本を採ります。", "Hold the left button to add ballast and sink, or the right to drain it and rise. Stay nearly still in the highlighted depth for 1.8 seconds to collect automatically. Collect three samples within 55 seconds."],
["管を回して空気の逃げ道をつなぎ、三つの鋳型を満たそう。", "Rotate pipes to vent air and fill all three molds."],
["管をタップして回転させ、管の端同士をつなぎます。右の三つの排気口へ空気が抜けるように配管します。必要な経路がつながると自動で鋳込みが始まります。", "Tap pipes to rotate them and connect their ends. Route air to the three exhaust vents on the right. Casting begins automatically when the required paths are connected."]);
