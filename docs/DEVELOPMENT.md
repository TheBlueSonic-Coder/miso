# Developing Porto Miao

## Clay Edition C12 · The Secret Courtyard · 23 December 2026

[Play C12](../outputs/clay/Porto%20Miao.html) · [Courtyard postcards](../work/qa-clay-c12/Postcards.html) · [Player guide](../README.md#a-first-visit-to-the-courtyard) · [C11.9 rollback](../outputs/clay-c119/Porto%20Miao.html)

The local clay branch builds both identical standalone files under `outputs/clay/`. The [public site](https://thebluesonic-coder.github.io/miso/) stays on its separate publishing branch. The earlier C11 commands and measurements below are historical.

### How the courtyard works

- **Map and doors.** `addresses.js` holds the coast outline, playable boundary, the awning and skylight, door prompts and paired arrivals. `courtyard.js` connects Pescatori and Sunset Terrace to the washbasin, striped awning and fig garden. `engine.js` checks the new coastline alongside the earlier shore. On a 0.25-unit grid with a player radius of 0.324, outdoor land increases from 5,398.0625 to 5,844.75 square units, a gain of **446.6875 (8.27%)**. That count includes the whole eastern cliff of Faro and building footprints. Furniture, indoor floors, roofs and wall clearance have separate checks.
- **Interior scenes.** `rooms.js` opens Caffè Sole, Il Forno, Aldo’s workshop or La Soffitta on demand. Their centres are 24 units apart. Each room has its own scene, walk grid and outdoor map anchor. Only the active scene draws. Geometry, materials and the renderer are shared. An opened room stays cached so returning does not rebuild its walls. The roster, carried objects, loose items, shadow updates, camera and sound follow the current room.
- **Miniatures.** `furnish.js` and `dollhouse.js` provide the common shell and fittings. `bakehouse.js`, `atelier.js` and `soffitta.js` add the local details and animate them only while visiting. The bay is a layered miniature with moving boats and birds. `flour.js` reuses print meshes. `haberdashery.js` caps the wound thread path at 46 points. The flour, spool and furniture poses reset with the outing.
- **Encounters.** `district.js` handles the same prompts for keyboard and touch. `farina.js` advances the kitten through six saved encounters. She waits on the way to the shutter. Her later schedule is the attic before 05:30, bakery until 10:00, laundry until 16:00, figs until 19:00, then the attic again. A play bow invites a short walk. During the greeting a walking friend moves off the camera line. On the awning they have a separate landing beyond the kitten.
- **Hide-and-seek.** `hide.js` has 19 hiding places across all four rooms and four outdoor areas. Each has a walkable approach and a separate landing. The player and partner swap roles. A reply, scent and the interaction prompt all point to the same destination. The garden bench leaves two choices free while Farina sleeps under the tree. Leaving a room, stopping a game or changing the hour releases the partner.
- **Per-cat saves.** The current edition 4 envelope, three slots and `porto-miao-clay-c5` key continue to work. `court-book.js` normalises an optional `court` object. Old slots acquire defaults on load and omit the object on save until something changes. Story stamps, quilt fabric, decorations, room access, bread, buttons, completed rounds and scarf rewards survive a reload. Sun Stitch and Fig Stitch use trims 11 and 12. Farina is a visitor outside the six adult friendship slots. The attic shares the three existing display slots. Active games, routes and poses are temporary. **Export each cat before rollback.** C11.9 can discard new fields if it writes over a C12 slot.

### Repeat the courtyard checks

Use local Chrome and the locked dependencies under `src` and `tests`. The two offline install commands under [Repeat the island checks](#repeat-the-island-checks) work with a populated npm cache. From the repository root run the checks below. The last command is a short sample and should run alone.

```powershell
node src/build.mjs
node tests/verify.mjs
node src/check.mjs --court
node src/check.mjs
node tests/playtest.mjs court
node tests/playtest.mjs upgrade offline door-touch isle-backups isle-journal
$build = (Get-FileHash -LiteralPath 'outputs/clay/Porto Miao.html').Hash.Substring(0,10).ToLowerInvariant()
node tests/beach-album.mjs "work/qa-clay-c12/$build" work/qa-clay-c12/Postcards.html --court
node tests/court-speed.mjs
```

Use just `--court` on the simulation for a focused rerun. The full simulation includes those cases. `node tests/courtyard.mjs --native --story` takes the short route through Farina’s story without capturing pictures. The two full `court` browser walks use the actual offline HTML in disposable profiles and a stepped clock. They exercise the touch stick or keyboard, cloth and decorations, hiding and finding, both new scarf choices, the spool, flour, stairs, shutter and skylight, a mid-story reload and a completed cat’s JSON export and reimport. A third case, `courtyard-rotate`, checks the basket, greeting, shutter, quilt and skylight while rotating a 390 × 844 touch viewport with safe area insets. The album pairs desktop and portrait frames, with controls hidden for the photograph. Files in `work/qa-clay-c12` stay local. The `upgrade` case starts at C11.9 and `from-c10` covers the former default. All eight selected checks passed for `86f33c7935`. The historical full C11 suite is separate.

### C12 performance on the N95

[Local timing data](../work/qa-clay-c12/86f33c7935/performance.json) · [Browser results](../work/qa-clay-c12/86f33c7935/checks.json)

Chrome used the **Intel N95 with Intel UHD Graphics and Direct3D 11**. Each scene ran for six measured seconds after a 1.7-second settling period, with Auto graphics, Smooth poses, sound off, clock held at 08:00 and no screenshot capture. The viewport and render buffer were both 1280 × 764 throughout this sample.

| Version and view | Mean fps | 95th percentile frame interval | Longest interval |
| --- | ---: | ---: | ---: |
| C11.9 · Piazza del Sole | 28.91 | 50.1 ms | 83.6 ms |
| C12 · Piazza del Sole | 30.17 | 34.7 ms | 67.0 ms |
| C12 · Aldo’s workshop | 43.00 | 33.8 ms | 34.3 ms |
| C12 · Cortile dei Gatti | 35.93 | 34.1 ms | 50.7 ms |
| C12 · Il Forno | 46.67 | 33.9 ms | 34.3 ms |
| C12 · La Soffitta | 46.30 | 33.8 ms | 34.7 ms |

These are brief stationary browser frame samples. Auto can lower the resolution during play. An earlier development build ran the new areas at 1003 × 598, which gave higher frame rates. The piazza results are similar within ordinary run-to-run variation. Longer play and heat on a fanless machine can change the result. The full phone walk used Chrome touch emulation at 430 × 745 CSS pixels with a device scale factor of two and Stop motion. Actual iPhone Safari frame rate and memory use remain unmeasured.

## Clay Edition C11 · A Light Across the Bay · 23 December 2026

[Play C11.9](../outputs/clay-c119/Porto%20Miao.html) · [Island postcards](../work/qa-clay-c11/Postcards.html) · [N95 runs](../work/qa-clay-c11/Performance.html) · [C10 rollback](../outputs/clay-c10/Porto%20Miao.html)

Open **Pause → East pier**, call La Lucciola and board. The Island map works from either shore. Open it during the crossing to see the boat’s current position, passenger and remaining time. **H** cycles nearby scents, **G** picks up, drops, gives or stores a discovery and **Y** bats it. Touch players can use the prompt or **Actions**. Check **J → Memories** for four adventures and ten postmarks. The [player guide](../README.md#a-first-trip-to-isola-del-faro) has the longer walk.

### C11.9 · Island gulls

The original flight animation overwrote each eye’s vertical radius with a multiplier. In `island-wildlife.js` the multiplier now applies to the model’s 0.047 radius. The jetty and lighthouse birds all use the same model. Run `node src/check.mjs --island` to check paired eyes through takeoff, flight, landing and rest in both motion modes. For a visual check set `PORTO_SHOTS` to a fresh directory and run `node tests/cafe.mjs --native --island --gull --large --high`. Compare the [old frame](../work/qa-clay-c11/eyes-before/gull-62.png) with [the same sunset in C11.9](../work/qa-clay-c11/eyes-after/gull-62.png). The full browser suite, album and N95 figures below are from C11.8.

### How the island works

- **Coast and routes.** `faro.js` supplies both jetty locations, the cross-sections of the island, ground heights, the rock leap chain, the gallery and the 17-second passage. `shore.js` and `streets.js` keep separate walkable regions with a navigable boundary on each. The 0.25-unit land grid at a player radius of 0.324 gains 853.5625 square units over the C10 total of 4,544.5, or 18.78%. This measures accepted land samples. It includes the footprints under props and buildings and excludes the sea crossing. Wall collision and actual through-routes have separate checks.
- **Two shores.** `isola.js` and `garden.js` assemble the jetty, cave, terrace paths, herbs, lavender, cottage exterior and landing details. `passage.js` switches the detailed land and moving sets at `z = −40.77`. From town the island has a simpler silhouette. From the island the town uses a smaller skyline. The change invalidates the cached sun map. The town clock keeps running. Add mainland motion before creating the passage or explicitly parent it to the correct group.
- **Aboard La Lucciola.** The player and one invited companion have separate boarding and landing arcs. `lucciola.js` draws the launch, striped seats, skiffs, fish, gulls and dolphins. Camera input stays live. Only a finished trip awards the next skip. Selecting a time while aboard finishes the passage. A location shortcut cancels it. The current ride and companion are transient. The east bell and end of the pier retain distinct prompts for boarding and watching fish.
- **The tower.** `keeper.js` directs Ada, the gear clue, the ring pull and the delayed horn. The bell rewards the player at the point of contact during the evening interval [18:00, 21:30). The beacon also works independently. `lanterna.js` uses glowing glass and three crossed, single-pass cards. The light weakens near the camera on the high balcony. `bow` in `faro.js` shapes the stone and rails around the shared cushion. Companions move around the lens in polar coordinates. The bell and pillow checks pose actual cat models.
- **Carrying and gifts.** `finds.js` handles movement and rolling. `collection.js` owns context prompts, transfers, the running game with Luna, the mouse reunion, visitor deliveries and displays. `pocket-art.js` makes each object. During a transfer the model interpolates between the mouth and its local destination. A gifted dawn shell has one persistent owner. It cannot also be displayed in the basket. `trail.js` requests a path only on Sniff, then draws up to 22 prints and wisps using two instanced meshes. Repeating Sniff nearby cycles targets.
- **Life in the set.** `routines.js` has six schedules. `faro-friend.js` tracks Faro’s trust and `outings.js` handles visits, guided walks and greetings. `island-breeze.js` and `island-wildlife.js` animate animals, leaves, laundry and chimes near the player. `gestures.js` and `cats.js` supply the new poses. The sound graph includes a surf loop, short local cues, two cave echoes and a muffled call when carrying a find.
- **Map and book.** `chart.js` draws the north-up island chart. `diary.js` reads the four clues, ten postmarks and eleven finds. The basket keeps three display slots. It moves from the piazza to the indoor window at adoption. `memories.js` whitelists identifiers and recipients. `friends.js` serialises only additional fields that have been used. The edition 4 envelope, three slots, `porto-miao-clay-c5` key, earlier looks, workshop settings and local motion and camera preferences remain in place. Faro is friend 6. His earned trim is 10 so old trim 6 keeps its meaning. An import normalises invalid choices. A fresh load places Miso in the piazza with the carried item. Loose positions, current travel, visitors and follow paths are transient.

### Repeat the island checks

Use the repository root, Node 22 or 24 and local Chrome. Install the lockfiles in a fresh copy. For an empty npm cache, omit `--offline` during dependency installation. The built game needs neither Node nor network access. These instructions refer to the C11 checkout. On C12 use the `from-c10` case to repeat the C10 migration and change the island gallery input directory to `work/qa-clay-c12/$build`. Earlier copies for `archive` are optional.

~~~powershell
npm.cmd ci --offline --prefix src --no-audit --no-fund
npm.cmd ci --offline --prefix tests --no-audit --no-fund
node src/check.mjs
node src/build.mjs
node tests/verify.mjs
node tests/playtest.mjs all
$build = (Get-FileHash -LiteralPath 'outputs/clay/Porto Miao.html').Hash.Substring(0,10).ToLowerInvariant()
node tests/beach-album.mjs "work/qa-clay-c11/$build" work/qa-clay-c11/Postcards.html --island
~~~

For a focused simulation use `node src/check.mjs --island`. For the C11 browser cases alone run `node tests/playtest.mjs island`. Pass individual names such as `isle-mouse isle-give isle-olive isle-lamp-touch` to repeat a subset. Without arguments the C11 runner selects `island port core`. C12 adds the `court` group. It launches cases one at a time, checks the game digest and stores logs and `checks.json` by hash. Repeating a case replaces its record. Keep a record of changes to the test itself. The runner stops if a rebuild changes the game digest.

The `isle-summer` walk in `tests/journey.mjs` starts with an empty profile and uses the ordinary cat creator. It runs a complete Memories page without loading a fixture. It checks the three displayed items, the gift to Pip, the Sailor scarf and every entry after reloading. Other checks examine interrupted crossings, pauses, passenger changes, individual landings, aborted pulls, the clock and both paths up the hill.

**Postcards.** The island gallery takes its list from `tests/island-postcards.mjs`. It uses the same offline viewer as the beach and port. The builder verifies the live game hash against `checks.json` and only accepts pictures from passing walks. The 18 original PNGs produce a separate 51,823,304-byte file. The keyboard, touch, swipe, hint, layout and download checks run automatically. Keep this album outside the playable folder.

The browser cases use disposable profiles. Some import an edition 4 story through the normal picker for a specific time, visitor, gift or friendship. The walks then use keyboard, swipes, the virtual stick, taps and menus. Desktop shots use 1280 × 764 or 1670 × 942. Touch tests cover portrait and landscape at 3× scale, including rotated views and simulated cutouts. Chrome emulation checks layout and input. Physical iPhone Safari, heat and battery life remain unmeasured.

**Results for `e5b7b16332`.** A clean checkout of `de2a6d8` from `git archive` and the two offline lockfile installs produced the same single HTML, including the alternate `index.html` filename. The simulation covered 264 rolls, 13 lasting shell choices, 360 balcony positions, both trips and island routes. Posed checks covered the sleeping faces, the bell pull, the reply and Fig’s five landings. The build verified all 15 archived release files.

The full browser run passed **125 of 125** cases in one pass. The original result is in [suite.json](../work/qa-clay-c11/e5b7b16332/suite.json). [checks.json](../work/qa-clay-c11/e5b7b16332/checks.json) includes later reruns. The 39 island cases include 17 touch walks. The remaining cases cover Pescatori (17), core features (17), beach (18), coastal scenery (8), town scenery and poses (12), old copies (8) and rendering (6). The cases include 37 with `--touch`, 18 with simulated insets, 11 with rotation and 22 with stop motion. Some cases use more than one of these options.

After the full run, `acb94db` extended `isle-summer` to download the finished game’s JSON and transfer it to `index.html` using the Import file button in a second offline profile. The first comparison detected elapsed time in the receiving profile’s original slot. Saving an import also saves the running cat. The repeat uses **Hold clock** before taking the initial reading. The test then compared every field of both slots successfully, including time, and read the completed journal after a reload in the 375 × 667 touch view. [Transfer log](../work/qa-clay-c11/e5b7b16332/isle-summer.log) · [Restored journal](../work/qa-clay-c11/e5b7b16332/isle-summer/imported.png)

The core upgrade check switches the HTML in place from C10 to C11, back to C10 and forward again using a disposable copy. The archive checks start on C5, C5.1, C6, C7, C7.8, C8, C8.1 and C9. They cover slot data, settings, failed writes and recovery. Export each current story before using any older build. The standard edition 4 book and the clay book have separate storage keys.

### C11 performance on the N95

The timed route starts on East Pier, boards the launch, walks off Faro Jetty and climbs the lighthouse. It turns on the gallery, recalls to the pier, skips the next outward trip and sails back. Every lap must reach The Lantern and include the climb, two departures from East Pier and a departure from Faro Jetty. Other routes exercise the C10 port, promenade, beach, town and café. Use one graphics run at a time on the fanless PC. `--diagnose` records whole-machine CPU utilisation, which cannot establish game-only load or temperature.

**Measured on the fanless Intel N95.** The [offline report](../work/qa-clay-c11/Performance.html) shows one C11 island run and seven historical C10 runs. Its 190 minutes comprise 30 new and 160 archived minutes. Chrome 159.0.8154.58 used Intel UHD Graphics through Direct3D 11 at a 1280 × 764 viewport with sound off. These are browser frame intervals. **Slow** counts gaps over 100.1 ms. **Focus** records how often the soft focus control was available.

| Auto route | Minutes | Mean fps | First 5 min fps | Last 5 min fps | Lowest minute fps | p95 ms | Longest ms | Slow | Over 250 ms | Focus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Island · Smooth | 30 | 47.64 | 45.89 | 47.60 | 41.15 | 33.6 | 166.6 | 4 | 0 | 60/60 |

All 30 laps reached the lantern and took La Lucciola home. Of 85,753 measured frames, 83,357 were drawn at 1157 × 691 and 2,396 at 1280 × 764. The outward crossing averaged 51.33 fps, the walk off the jetty 37.14, the terraces 43.78, the gallery 53.48 and the trip home 46.86. The final five minutes averaged 47.60 fps. These measurements describe one run under changing load.

**Short Stop motion sample.** Two validated minutes averaged 45.92 and 48.67 fps before the longer run was stopped. [The partial log](../work/qa-clay-c11/e5b7b16332/island-stepped/endurance.json) stays separate from the completed run and the report. The earlier areas passed their functional checks. Their comparison timings come from C10.

**For routine changes**, use the affected browser walks and a short timing sample if the change affects rendering. Save long tests for a suspected heat or performance problem. The first 50 frames warm up the renderer. A lap that misses a location stays in `failedLap` with its reason. To repeat a two-minute check in a fresh folder after building, run the following in PowerShell.

~~~powershell
$review = "work/qa-clay-c11/repeat-$(Get-Date -Format yyyyMMdd-HHmmss)"
$previousShots = $env:PORTO_SHOTS
try {
    $env:PORTO_SHOTS = "$review/island"
    node tests/endurance.mjs --minutes=2 --island --diagnose
    if ($LASTEXITCODE) { throw "Island walk failed" }
    node tests/endurance-report.mjs $review island
} finally {
    $env:PORTO_SHOTS = $previousShots
}
~~~

Add `--stop-motion` for stepped poses. Omit `--island` for the town or substitute `--port`, `--beach` or `--scenery` for the fishing quarter, cove or park. Pass each run directory relative to the review folder to `endurance-report.mjs`. The report checks the game digest, renderer, browser, lap counts, timing totals and drawing resolutions.

#### Fixed island views

Each number is the median of three separate 25-frame medians on the N95 at 1280 × 764. The order was High and Eco, Eco and High, then High and Eco. Each view starts with three warm-up frames. The test waits for a pixel read after every drawn frame, so these times include the wait. Use the Auto runs for real-time motion.

| View | High ms | Eco ms | High draws | Eco draws | High triangles | Eco triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| East Pier | 32.2 | 19.4 | 146 | 144 | 189,096 | 186,806 |
| Crossing | 31.7 | 23.6 | 167 | 165 | 262,022 | 244,486 |
| Faro Jetty | 37.5 | 24.0 | 205 | 203 | 319,092 | 288,510 |
| Fork in the path | 40.8 | 24.1 | 170 | 164 | 294,178 | 264,634 |
| Lavender Steps | 40.8 | 21.8 | 181 | 175 | 285,502 | 254,286 |
| Lantern | 31.2 | 15.3 | 107 | 106 | 139,832 | 127,854 |
| View across the bay | 33.8 | 19.6 | 237 | 231 | 286,624 | 260,300 |
| Striped cushion | 36.8 | 21.8 | 237 | 228 | 309,084 | 284,822 |

High took the longest at the path fork and the terraces. The three High passes at the fork were 40.4, 40.8 and 54.4 ms. The Eco passes there were 38.8, 24.1 and 21.3 ms. Per-view details are in `island.json` under `isle-high`, `isle-eco` and their `-2` and `-3` repeat folders. For a repeat, point `PORTO_SHOTS` to a fresh directory and run `node tests/cafe.mjs --native --island --views --measure --high` or replace `--high` with `--eco`.

## Clay Edition C10 · When the Boats Come In · 22 December 2026

[Play C10](../outputs/clay-c10/Porto%20Miao.html) · [Harbour postcards](../work/qa-clay-c10/Postcards.html) · [Restore C9](../HANDOVER.md#when-the-boats-come-in--22-december-2026)

From the west pier follow the quay towards the lights and the two boats. Take the lane around the inlet, past the cork float and the basket. Turn left by the rope coil and walk under the arch into Market Lane. For a shortcut choose **Morning** on the clock, then **Pause → Visit port**. There is no loading screen at either end of the quarter.

**Build** · Git source `2e393a7` produces the identical pair `outputs/clay/Porto Miao.html` and `outputs/clay/index.html`. A clean archive with a fresh offline install from the local npm cache, simulation and build gave **1,204,105 bytes** per file and SHA-256 `3aba5aa74194ad7812cd5524ff594ebf66a8144772e31b0a404649fea3e5f37a`. The increase from C9 is **44,357 bytes**, about 3.8%. Keep C9 in `outputs/clay-c9/`. Neither the working files nor the local review album belong in the release folder.

### How Pescatori works

- **Land and paths.** The same points in `quayside.js` define the map, the modelled sea wall in `borgo.js` and collision in `engine.js`. The notch between the arms of the quay is open water. The join along x = −34 leads to the existing town. Sampling `onLand` on a 0.25-unit grid over −52 ≤ x < 46 and −27 ≤ z < 55 with a 0.324-unit radius gives 4,544.5 square units against 4,222.5625 in C9. That adds **321.94 square units, about 7.6%**, before subtracting buildings and obstacles.
- **Roofs.** The four new cottages extend the existing roof network to 22 roofs, nine climbs, 14 marked leaps and eight beams. The loft at building 18 has a net on the west side. Keep the bottom, top and map arrows in `roofs.js` aligned with the physical net in `port-props.js`. The lookout blanket and rope coil are temporary resting places. The six feather rugs still determine the rooftop home.
- **The cart.** `express.js` samples the curve once at 384 equal distance intervals. The wheels, porter, rider and follow camera use the same distance along the curve. Trips leave automatically at **08:36 and 17:03**. A rider can also launch the parked cart between **07:45 and 19:00**. The outward run takes 14.6 seconds after the boarding hop. The six-second stop includes turning the cart, so board promptly for the return. Hold clock freezes timetabled traffic. Boarding takes over in play time. A manual orbit releases the automatic camera. Jump and Hop off use the same search for a clear landing. `curvedLeap` in `roofs.js` samples the actual jump, including the final turn. Check the head and the body of the cat on both sides of the moving cart. The search runs once per dismount.
- **The catch.** `promenade.js` takes Nico on foot from the old pier to the inlet. He pulls the line as the boat comes in, unloads fish and paints a cork float on alternate mornings. The porter and two circulating neighbours share the existing character renderer. The florist and baker meet at the fountain around noon. The baker walks back via the waterfront at sunset, leaving the portrait spot clear. `village.js` changes the stock as time passes, `greengrocer.js` bounces Ines’s orange and `fish-cart.js` serves the catch. The chalkboard changes for lunch from **11:45 until 15:15** and a dish appears while Bea is seated. Completing an outward trip earns a line from Sofia at lunch. Jumping off early still lets the delivery take place.
- **Cats and wildlife.** `routines.js` gives Pip a bell visit, Luna a game by the cork, Sunny a stop at the café and Fig a lead up the net. Fig can invite a solo cat in the evening. An existing companion can follow the new routes, run beside the cart or curl up with the player. `shore-wildlife.js` handles the gulls. The six fish and the fishing boats use the same water level and clock as the original harbour.
- **Sights and sounds.** `breeze.js` drives working shutters, five washing lines and drifting petals, leaves and feathers. The arch, flowers, tree crowns and lines clear the camera as the cart turns. `soundscape.js` times the church chime, crockery, passing feet, wood and wheels. `ui.js` synthesises sounds locally. The inlet and cove share one filtered surf loop. The loop stops on mute, pause or editing.
- **Saves.** Edition 4 and `porto-miao-clay-c5` stay the same. The transient `S.port` holds cart progress, the rider, the day of a trip and encounters. Loading or switching cats creates a fresh state. The hour determines the scheduled catch and boat positions. Existing adoption, rooftop home, feathers, colours, friendships and device options keep their original format.

**Café doorway** · The collision below the brass paw in `world.js` lets a walking cat stop with its paws on the mat. It leaves the camera free to reach the actual wall. Keep the prompt and the outside arrival point together in `cafe.js`. When the wall shortens the camera arm, `game.js` raises the view, with extra height in portrait. On leaving the café the camera looks along the terrace and the companion has room beside the player. Flowering vines share the camera clearance used on the turn into Pescatori. To check both approaches, use `node tests/playtest.mjs door door-touch` and inspect the mat, side, top, reverse, interior and exit views.

### Repeat the port checks

These commands describe the C10 checkout at `2e393a7`. The C11 runner above includes all port cases and uses its own output folder.

From the project root, install the locked dependencies in `src/` and `tests/` if needed. The commands below assume npm’s package cache is populated. On a new machine with registry access omit `--offline` for the two installs. The browser walks use a local installation of Chrome with disposable profiles and network access disabled during play.

~~~powershell
npm.cmd ci --offline --prefix src --no-audit --no-fund
npm.cmd ci --offline --prefix tests --no-audit --no-fund
node src/check.mjs
node src/build.mjs
node tests/verify.mjs
node tests/playtest.mjs all
$build = (Get-FileHash -LiteralPath 'outputs/clay/Porto Miao.html').Hash.Substring(0,10).ToLowerInvariant()
node tests/beach-album.mjs "work/qa-clay-c10/$build" work/qa-clay-c10/Postcards.html --port
~~~

Without arguments `playtest.mjs` runs the port and core checks. Pass one or more group or case names for a smaller run. Use `port` for all the views needed to rebuild this album. The upgrade case requires both C9 and C10. The archive group adds the older local HTML copies that are present. Use one suite at a time. `work/qa-clay-c10/<build>/checks.json` records the command and outcome of each case by game hash. A repeat of one case replaces that case’s record. The album adds 15 original 1670 × 942 PNGs and the local font to a separate offline viewer. The viewer checks keyboard, taps, swipes, sizing, captions, image decoding and a byte-identical download.

The Node simulation checks 8,000 sampled cells against collision tests, 2,300 steps of the cart with its wheels, porter and exits, and both directions of the follow camera at 60 samples per second. The shortest automatic view in this check was 3.43 units. At 1,903 possible exit frames it also checks ten points along each jump and the camera at the landing. It compares the land before and after the expansion and runs both daily deliveries without a rider at 15, 30 and 60 simulation steps per second. It covers the net, roof connections, two sailing schedules, four cat encounters by time skip and by walking, and both visitors’ walks through the town. The model checks exercised 476 geometry buffers and 43 moving batches. Browser tests additionally check the real WebGL canvas, prompts and movement on the bundled HTML.

**Browser results** · All 85 checks passed on the HTML with hash prefix `3aba5aa741`. The suite covered 17 port cases, 17 core cases, 18 beach cases, eight coast cases, 12 scenery cases, seven archived builds and six graphics checks. The round trip sampled the actual picture 54 times going out and 60 times coming back. Other trips tested an early exit, a time change and two changes of cat while aboard. Fico kept his roof, Miso kept his progress and neither cat stored the cart in a save.

The same-file upgrades used disposable browser profiles and two occupied slots. C5, C5.1, C6, C7, C7.8, C8, C8.1 and C9 each opened in C10 at the original file URL. For the six builds from C6 onwards the test also rolled back and returned to C10, comparing both slots and the Stop motion setting. Older versions keep the options they support. No personal browser profile is involved.

### C10 performance on the N95

**Rendering changes** · Static scenery uses seven-unit cells with bounds computed from the meshes. Visibility rejects whole cells outside the camera, then checks small detail and walls. The cached sun map still includes casters outside the frame. Moving groups skip hidden branches. The outdoor grid is shared by the cats and neighbours. Each obstacle marks its own footprint when building the grid. A spatial index limits the number of objects checked at each footstep. Auto retains the existing resolution and effects controls. Shading responds to actual frame time and the drawing buffer is capped at 1.6× device-independent resolution per axis.

**Reference setup** · Intel N95, integrated Intel UHD via ANGLE D3D11, Chrome 159.0.8154.58 on Windows. Timed circuits use hardware graphics in headless Chrome, the offline HTML, Auto at 1280 × 764, sound off, and a fresh profile. Each test discards the first 50 frames. `tests/endurance.mjs` records animation frame intervals with the ordinary clock and no pixel reads. A lap lasts one real minute. Each port lap visits the landing, rides to market, tries the return, leaves early, climbs the net, visits the blanket and turns back to the boats at night and in the morning. The renderer can reduce the buffer as the run progresses.

**Final build** · All 160 one-minute laps on `3aba5aa741` averaged over 30 fps. The lowest was 31.36 fps in minute two of the town Stop motion run. The [minute-by-minute report](../work/qa-clay-c10/Performance.html) includes all 435,246 measured C10 frames and 35 minutes of earlier C9 measurements. **Slow** counts frame intervals above 100.1 ms. **Focus** counts menu checks that offered the full soft-focus effect.

| Route on Auto | Minutes | Mean fps | First 5 min fps | Last 5 min fps | p95 ms | Longest ms | Slow | Over 250 ms | Focus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Port · Smooth | 30 | 46.40 | 45.04 | 46.79 | 33.6 | 166.8 | 4 | 0 | 120/120 |
| Port · Stop motion | 30 | 45.90 | 43.45 | 46.55 | 33.6 | 183.1 | 3 | 0 | 120/120 |
| Port · Stop motion, repeat | 30 | 45.42 | 40.76 | 46.83 | 33.7 | 183.4 | 4 | 0 | 120/120 |
| Beach · Smooth | 5 | 47.54 | — | — | 33.7 | 183.3 | 2 | 0 | 20/20 |
| Park and quay · Smooth | 5 | 46.10 | — | — | 33.7 | 183.3 | 3 | 0 | 20/20 |
| Town · Smooth | 30 | 44.59 | 43.27 | 44.41 | 33.7 | 183.3 | 5 | 0 | 180/180 |
| Town · Stop motion | 30 | 43.88 | 39.11 | 44.86 | 33.7 | 199.8 | 5 | 0 | 180/180 |

**On the water** · All 90 port laps included rides in both directions, a net climb and a nap. During Smooth the moving cart averaged 40.66 fps, the climb 39.61 and the nighttime landing 55.08. Auto rendered 99.6% of the Smooth frames at 1003 × 598. The two Stop motion runs used that resolution for 99.0% and 93.4% of their frames. These results describe play on Auto. Drawing every frame at the full 1280 × 764 resolution can cost more. Use **Auto** and **Smooth** as a starting point, or select **Stop motion** for stepped poses.

**Hitches** · The 26 intervals over 100.1 ms occurred in the first three minutes of the individual runs. The longest was 199.8 ms in the first minute of the town Stop motion walk. The earlier 435.8 ms hitch did not recur in this set. The cause is still unknown. Neither the frame timings nor the system CPU samples establish hardware temperatures.

**Town comparison** · The Smooth town walk averaged 43.27 fps in the opening five minutes on C10 and 35.20 over five minutes on the retained C9 file. Stop motion averaged 43.88 fps over 30 minutes on C10 and 38.61 on C9. Varying background load and the time spent at different drawing resolutions limit these comparisons.

<details>
<summary>Earlier C10.8 results, including the intermittent port hitch</summary>

All **160 completed minutes** of C10.8 (`1ebbe4c3c2`) averaged at least 30 fps in each one-minute lap. There were 414,955 measured frames. **Slow** counts frame intervals over 100.1 ms. **Focus** counts menu checks that offered the full soft-focus effect. The 95th percentile is a frame interval. Individual pauses can be much longer. Compare the [archived minute-by-minute results](../work/qa-clay-c10/1ebbe4c3c2/Port-performance.html).

| Route on Auto | Minutes | Mean fps | First 5 min fps | Last 5 min fps | p95 ms | Longest ms | Slow | Over 250 ms | Focus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Port · Smooth | 30 | 45.52 | 41.57 | 46.52 | 33.7 | 183.2 | 5 | 0 | 120/120 |
| Port · Stop motion | 30 | 41.02 | 35.52 | 46.27 | 33.9 | 435.8 | 29 | 4 | 120/120 |
| Port · Stop motion, repeat | 30 | 44.84 | 40.30 | 46.39 | 33.7 | 166.5 | 3 | 0 | 119/120 |
| Beach · Smooth | 5 | 48.86 | — | — | 33.7 | 183.5 | 1 | 0 | 20/20 |
| Park and quay · Smooth | 5 | 43.33 | — | — | 34.1 | 166.5 | 4 | 0 | 20/20 |
| Town · Smooth | 30 | 43.21 | 37.02 | 44.47 | 33.7 | 182.9 | 6 | 0 | 180/180 |
| Town · Stop motion | 30 | 40.57 | 36.66 | 45.00 | 33.8 | 166.9 | 5 | 0 | 179/180 |

**The new route** · On every one of the 90 port laps the actions included the outward and return rides, the net climb and the nap. In Smooth the moving cart averaged 39.53 fps, the net 38.05 and the nighttime landing 54.50. Auto spent 96.5% of frames at 1003 × 598 in the Smooth run, 43.9% in the first Stop motion run and 94.7% in its repeat. The differing resolutions and changing load mean that a difference in frame rates cannot be attributed to animation timing alone. Start on **Auto** and choose poses by preference.

**Intermittent pauses** · The first Stop motion port walk showed a 284.6 ms frame in the climb section of minute 5. On the cart in minute 13 three consecutive intervals lasted 332.5, 435.8 and 266.5 ms. The buffer stayed at 1157 × 691 across all four. The three intervals on the cart overlapped browser main-thread tasks. The whole machine reached 100% CPU in one five-second sample that minute. Neither reading identifies a cause. Repeating the full 30 minutes gave a maximum of 166.5 ms. Both trials are in the comparison. The two town routes finished with higher frame rates at a reduced drawing resolution. The late slowdown seen in December’s original C9 trial did not occur in these town runs.

**Comparison** · On the same machine and browser, the retained C9 file averaged 35.20 fps over five minutes of Smooth town walking. The C10 opening five minutes averaged 37.02. C9 Stop motion averaged 38.61 fps over 30 minutes compared with 40.57 on C10. The sample count and automatic resolution changes limit comparisons. The two C9 recordings contribute another 35 minutes to the report.

**Outdoor route correction** · Three incomplete timed walks were excluded. Replaying the same input at the fountain showed Luna in the morning and Pip crossing the square around 21:33. The new key sequence steps a cat-width to the right before walking towards the water. It also centres the turn through the gap between the crate and house on the east quay. All five subsequent laps reached the park, terrace, quay and grove with the original assertions. The walk records actual key durations when `--diagnose` is enabled and saves a failed lap separately if it misses a destination.

</details>

**Fixed views** · For each setting and view, take the median of three separate 25-frame medians. The test runs High then Eco, Eco then High, and High then Eco with the clock at 33.33 ms per step. The observer counts WebGL draws and waits for a one-pixel read after each frame. The numbers include that wait, so use the timed circuits above to judge motion during play. The repeats reduce the influence of short bursts of other work on this small PC.

| View | High ms | Eco ms | High draws | Eco draws | High triangles | Eco triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | 36.3 | 20.8 | 177 | 172 | 206,581 | 189,603 |
| Waiting cart | 34.3 | 17.9 | 160 | 163 | 174,445 | 155,159 |
| Riding | 47.3 | 27.6 | 235 | 227 | 355,387 | 303,379 |
| Market | 41.7 | 26.1 | 265 | 259 | 308,771 | 290,667 |
| Net | 40.1 | 23.4 | 161 | 164 | 232,845 | 201,929 |
| Rooftop view inland | 43.7 | 34.4 | 424 | 409 | 648,471 | 599,277 |
| Sunset nap | 36.6 | 23.3 | 146 | 141 | 164,389 | 156,659 |
| Cork float | 41.6 | 22.8 | 165 | 161 | 263,107 | 230,199 |

The `high` and `eco` cases of the regular suite supply the first two walks. To get the two additional pairs, use the same `$build` as above. Each subfolder contains its own `port.json`.

~~~powershell
try {
    foreach ($view in 'eco-2','high-2','high-3','eco-3') {
        $env:PORTO_SHOTS = "work/qa-clay-c10/$build/$view"
        $quality = @()
        if ($view.StartsWith('eco')) { $quality = @('--eco') }
        node tests/cafe.mjs --native --port --measure @quality
        if ($LASTEXITCODE) { throw "Failed on $view" }
    }
} finally {
    Remove-Item Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
~~~

To repeat the longer tests, run the following in a new PowerShell window while no other GPU tests are running. The CPU samples in `--diagnose` cover the whole machine every five seconds. They cannot establish the game’s own load, GPU use or temperatures.

~~~powershell
function Measure-PortoRoute([string]$name, [int]$minutes, [string[]]$options) {
    $env:PORTO_SHOTS = "work/qa-clay-c10/repeat/$name"
    node tests/endurance.mjs --diagnose "--minutes=$minutes" @options
    if ($LASTEXITCODE) { throw "Failed on $name" }
}
try {
    Measure-PortoRoute 'port-smooth' 30 @('--port')
    Measure-PortoRoute 'port-stepped' 30 @('--port','--stop-motion')
    Measure-PortoRoute 'beach' 5 @('--beach')
    Measure-PortoRoute 'outdoor' 5 @('--scenery')
    Measure-PortoRoute 'port-stepped-repeat' 30 @('--port','--stop-motion')
    Measure-PortoRoute 'town' 30 @()
    Measure-PortoRoute 'stepped' 30 @('--stop-motion')
} finally {
    Remove-Item Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
~~~

Generate a separate [interactive performance report](../work/qa-clay-c10/Performance.html) by selecting the finished test folders. The report checks the build hashes, renderer, viewport, per-minute frame counts and totals before rendering the chart. Select any run and drag the slider or use the arrow keys. Open **Compare parts of this route** to compare the cart, market, net climb and evening views across all laps. The line is the mean frame rate for each minute. The strip below shows the share of frames at each drawing resolution.

~~~powershell
node tests/endurance-report.mjs work/qa-clay-c10/repeat port-smooth port-stepped port-stepped-repeat beach outdoor town stepped
~~~

**Phone coverage** · Chrome emulated touch at a device scale factor of 3. The tests cover the stick, gestures, map, clock and action buttons. The phone sizes include 375 × 667 and 430 × 745 with rotations on the cart and a roof. The port runs with simulated cutouts reserve 47 or 59 CSS pixels for a camera cutout and 34 pixels for the home bar at 390 × 844 and 430 × 932. In landscape they reserve both side strips and a 21-pixel bottom edge. At each captured stop the test checks the safe bounds and which control receives a tap at its centre. The café test also switches orientation while the lens faces the door. Try `node tests/playtest.mjs safe-390 safe-430 door-touch` for all three tests. Physical iPhone frame times, Safari’s changing toolbar height and sustained phone heat remain unmeasured.

## Clay Edition C9 · Paws in the Sand · 14 December 2026

[Play C9](../outputs/clay-c9/Porto%20Miao.html) · [Beach postcards](../work/qa-clay-c9/Postcards.html) · [Restore C8.1](../HANDOVER.md#paws-in-the-sand--14-december-2026)

Cala dei Limoni joins the south edge of Windmill Park to the east quay. From **Pause → Visit beach**, walk straight down the steps and stop at the foam. Try **Test the water**. Head left as you face out to sea. The striped huts, blue boat, pools, nets and gelato cart mark the route back to the town. Both entrances work on foot and with a companion.

**Reproducible build** · Git source `35e21c3` produced two files of **1,159,748 bytes** each, 52,646 bytes larger than C8.1 (4.76%). SHA-256 is `da9aabb8c298da1baa91f9bf97c2b93373c510b26808191182b643b033def380`. A clean `git archive` of `src/` at `35e21c3` into a separate folder followed by `npm.cmd ci --offline`, tests and build reproduced both files byte for byte. The previous Lemon Grove build is preserved in `outputs/clay-c81/`. The unmodified C8.1 hash is in the Lemon Grove section.

### How the cove works

- **One shoreline.** `shore.js` supplies `shoreDistance`, `terrain`, `beachLand` and `waterReach`. Keep the tide formula in `beach.js` in sync with `waterReach` so the foam, prints and startled paw agree. A distance field shapes the crescent and the shallow slope. The two staircases drop in 0.09-unit steps to dry sand at −0.36. The open sea is at −0.86. `engine.js` uses the new floor for walking and jumping. Keep the space under the overturned hull open to a walking cat and block jumps through it.
- **Land area.** On a 0.25-unit grid over −40 ≤ x < 46 and −27 ≤ z < 55 with a 0.324-unit body radius, the five original land rectangles cover 3,819.5625 square units. Including `beachLand` gives 4,222.5625. That is about **10.6% more land** before obstacles and buildings. `check-beach.mjs` separately reports 381.875 square units strictly beyond the old town edges. The larger gain includes the connections to town.
- **Water and props.** The sea and wet sand share the sea colour function. `beach.js` shades the water film, sunset sheen and foam in the sand pass. `finish.js` uploads the sand texture and starts shader compilation after the first outdoor draw. `lido.js` and `shoreline.js` build the huts, umbrellas, pools, sailing boat, upturned hull, nets and cart. `tracks.js` reuses a single draw for 64 pawprints and a pool of 24 grains or droplets. Loose sand scales running speed by 0.916. The surf in `ui.js` uses filtered noise, fades as the cat leaves and stops when editing, pausing or muting.
- **Beach life.** `beach-day.js` samples eight visitors by hour and distance along their routes. `routines.js` gives Sunny and Olive a beach stop. Sunny can invite a solo player near the park gate when both cats are nearby. The guide waits and returns to the usual schedule without forcing friendship. `shore-wildlife.js` runs gulls and crabs near the shore. Motion poses can be held at 12 per second while the tide, movement and camera advance normally.
- **Interaction and saves.** `beach-play.js` chooses the nearest suitable action, animates the approach and hands control back on movement. The reach and flinch use the moving waterline. The towel roll and shelter feed into the existing shared nap. `sand-toys.js` gives one charm per shell. Reload, a change of cat or a new day clears the five finds. `porto-miao-clay-c5`, edition 4, all slot IDs, friendships, homes, collectibles and device settings keep their existing formats.
- **Input.** The HUD handles a touch release inside the original button once. Cancelling the touch or dragging away leaves the action alone. Keep the mouse click and keyboard paths when changing this code. This fixed dropped taps on Actions and the interaction prompt immediately after using the stick.

### Repeat the cove checks

Run the [build](#build-and-check) and [browser suite](#browser-regression-suite) from the project root. The simulation includes `check-beach.mjs`. Its checks cover the slope and deep water limit, two directions with a companion, visitors across a day, Sunny’s guide, all five shells, interruptions, the tide, shared naps and the hull. The renderer checks covered 435 geometry buffers, 36 moving batches and 68 paired detail batches.

Use a fresh PowerShell window for the following checks. The examples use the local Chrome installation, the packages in `src` and `tests`, and isolated browser storage. Each route runs on the actual offline file. The touch tests use the on-screen stick and real tap events in Chrome emulation. The test harness also uses keyboard input for some camera turns and menu choices. The `--surf` checks observe Web Audio source starts and stops. The `--walk` loop starts and ends in the square without using the beach shortcut.

~~~powershell
$review = 'work/qa-clay-c9/repeat'
function Save-CoveView([string]$name, [string[]]$options) {
    $env:PORTO_SHOTS = "$review/cove/$name"
    node tests/cafe.mjs --clay --native --cove @options
    if ($LASTEXITCODE) { throw "Failed on $name" }
}
try {
    $env:PORTO_GAME = '../outputs/clay/Porto Miao.html'
    Save-CoveView 'shell-mouse' @('--controls')
    Save-CoveView 'shell-touch' @('--controls','--touch')
    Save-CoveView 'dusk' @('--postcards','--dusk','--large')
    Save-CoveView 'afternoon' @('--postcards','--afternoon','--large')
    Save-CoveView 'sit-mobile' @('--postcards','--dusk','--touch')
    Save-CoveView 'play' @('--play')
    Save-CoveView 'play-touch' @('--play','--touch','--stop-motion')
    Save-CoveView 'walk' @('--walk')
    Save-CoveView 'walk-touch' @('--walk','--touch')
    Save-CoveView 'friends' @('--friends','--afternoon')
    Save-CoveView 'friends-touch' @('--friends','--touch','--afternoon')
    Save-CoveView 'finds' @('--finds')
    Save-CoveView 'finds-touch' @('--finds','--touch','--dusk')
    Save-CoveView 'morning' @('--visits','--morning')
    Save-CoveView 'sunset' @('--visits','--dusk')
    Save-CoveView 'cart' @('--visits','--afternoon')
    Save-CoveView 'steps' @('--tour','--morning','--large')
    Save-CoveView 'day' @('--tour','--large','--afternoon')
    Save-CoveView 'evening' @('--tour','--dusk','--large')
    Save-CoveView 'night' @('--tour','--night')
    Save-CoveView 'sunset-touch' @('--tour','--touch','--dusk')
    Save-CoveView 'high' @('--tour','--measure')
    Save-CoveView 'eco' @('--tour','--eco','--measure')
    Save-CoveView 'towels' @('--towels')
    Save-CoveView 'surf' @('--surf')
    Save-CoveView 'surf-phone' @('--touch','--surf')
} finally {
    Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
node tests/beach-album.mjs "$review/cove" "$review/Postcards.html"
~~~

The viewer takes twelve original PNGs from those captures and embeds the Fredoka font and its licence. Its check opens the result offline, steps through the cards, taps, swipes, changes viewport and compares a downloaded PNG with the original. This album is separate from the playable file. Keep `work/` and `outputs/` local.

All **68 browser runs** passed on C9. There were 26 beach runs including a morning view of the steps, 29 existing game routes, seven same-file upgrades, two fixed graphics checks, three Auto traces and one software fallback check. Five of the upgrade runs also rolled back and returned to C9, checking both occupied slots. The existing café test now selects the Caffè Sole panel by name so it can run alongside the new cove panel. The offline creation, import and reload checks left the standard story bytes intact. The 15 archived files and the two C9 builds passed `tests/verify.mjs`.

The beach control checks use desktop mouse drag, wheel and click plus a phone layout at 430 × 745 CSS pixels at 3× density, 375 × 667 portrait and 745 × 430 landscape. The interaction prompt, stick, clock, pause and action buttons were reachable after rotation. Test the touch feel, audio and speed in Safari on a real iPhone before drawing conclusions about the phone hardware. The separate local album is 26,416,894 bytes. Its control and offline checks also passed.

### C9 performance on the N95

All seven walks ran one at a time on the fanless Intel N95 in offline Chrome 159.0.8154.58 with Intel UHD Graphics and ANGLE D3D11. Auto used a 1280 × 764 window and adjusted the internal size. The harness imported a disposable edition 4 cat, muted the sound, skipped the first 50 frames and recorded animation frame intervals. Each minute starts at a chosen time and then lets the game clock run. **Slow** counts intervals above 100.1 ms. **Focus** counts menu checks where full effects remained available.

| Route | Animation | Frames | Mean fps | Median ms | P95 ms | P99 ms | Max ms | Slow | Focus |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cove, 5 min | Smooth | 14,121 | 47.07 | 16.7 | 33.5 | 49.8 | 166.6 | 1 | 20/20 |
| Cove, 5 min | Stop motion | 12,922 | 43.07 | 16.8 | 33.7 | 50.0 | 216.7 | 9 | 20/20 |
| Outdoors, 5 min | Smooth | 13,792 | 45.97 | 16.7 | 33.6 | 50.2 | 260.6 | 14 | 20/20 |
| Town, 30 min | Smooth | 77,910 | 43.28 | 16.8 | 33.5 | 50.1 | 217.8 | 29 | 180/180 |
| Town, 30 min | Stop motion | 65,814 | 36.56 | 33.1 | 34.7 | 65.4 | 1687.1 | 132 | 177/180 |
| Town repeat, 30 min | Stop motion | 68,602 | 38.11 | 17.1 | 33.7 | 66.4 | 916.6 | 301 | 174/180 |
| Town launch, 5 min | Stop motion | 9,926 | 33.09 | 33.3 | 50.0 | 51.2 | 249.8 | 2 | 30/30 |

The ten beach laps all reached the water reaction, sandcastle, boat and rock pools. The first section starts at the park steps. The intermediate sections include their walk from the steps. The final stretch follows the boardwalk towards the quay. The following values are average frames per second.

| Animation | Shore | Huts | Shelter | Pools | Boardwalk |
| --- | ---: | ---: | ---: | ---: | ---: |
| Smooth | 52.52 | 44.67 | 44.85 | 50.24 | 43.36 |
| Stop motion | 48.21 | 41.69 | 41.11 | 43.43 | 41.27 |

The outdoor circuit uses the existing park, steps, quay, pier and grove route. Its longest interval was 260.6 ms by the park at the start of lap two. The [town circuit](#sustained-walking-circuit) includes the square, harbour, terrace, café, rooftop and rest. The first and last five minutes averaged 41.78 and 46.57 fps in Smooth, and 37.59 and 30.21 in the first Stop motion run. The slowest individual minutes on those walks averaged 33.05 and 17.33 fps.

**Late slowdown.** The first 30-minute Stop motion walk had 47 intervals longer than 250 ms. They were all in the final 38 seconds across the terrace, café, roof, streets and seated view. The worst was 1.69 s. The drawing buffer stayed at 1003 × 598. The final three menu samples showed reduced effects. A fresh 30-minute run of the same route, file and mode averaged 38.11 fps. It started at 31.39 fps and ended at 39.70 fps over the first and last five minutes, with 42 intervals above 250 ms. All 42 of those intervals fell in the opening lap. The first lap averaged 5.78 fps and the last 28 minutes averaged 39.37 fps with a 133.4 ms maximum. Aggregate Windows processor utilisation reached 99% near the end of that first minute. The Windows samples cover the repeat only. The two clusters of stalls were a few minutes apart, at different points along the route. The cause is unresolved.

**Fresh launch.** A separate five-minute Stop motion run at the same settings averaged 32.47 fps in the first minute and 33.09 fps overall. The longest interval was 249.8 ms. Keep Smooth and Auto as the starting point for this machine.

| Route | Internal sizes (frames at each size) |
| --- | --- |
| Cove · Smooth | 1280 × 764 (2,654), 1157 × 691 (11,467) |
| Cove · Stop motion | 1280 × 764 (9,308), 1157 × 691 (3,614) |
| Outdoors · Smooth | 1280 × 764 (1,581), 1157 × 691 (805), 1003 × 598 (11,406) |
| Town · Smooth | 1280 × 764 (77), 1157 × 691 (933), 1003 × 598 (76,900) |
| Town · Stop motion | 1280 × 764 (7,980), 1157 × 691 (22,181), 1003 × 598 (35,653) |
| Town repeat · Stop motion | 1003 × 598 (68,602) |
| Town launch · Stop motion | 1157 × 691 (9,926) |

Auto chose different drawing sizes across the runs. Compare the observed play rates together with the internal resolution. The C8.1 outdoor and town walks used 1157 × 691 throughout. This is one PC without a temperature sensor reading. The timings do not predict iPhone performance.

Run one benchmark at a time with other graphics tests closed. Choose a new folder for each set. These commands use the normal animation frame clock, with no screen captures during a timed lap.

~~~powershell
$root = 'work/qa-clay-c9/repeat'
function Measure-CoveWalk([string]$name, [string[]]$options) {
    $env:PORTO_SHOTS = "$root/$name"
    node tests/endurance.mjs "outputs/clay/Porto Miao.html" @options
    if ($LASTEXITCODE) { throw "Failed on $name" }
}
try {
    Measure-CoveWalk 'beach-smooth' @('--beach','--minutes=5')
    Measure-CoveWalk 'beach-motion' @('--beach','--minutes=5','--stop-motion')
    Measure-CoveWalk 'oldtown' @('--scenery','--minutes=5')
    Measure-CoveWalk 'smooth' @('--minutes=30')
    Measure-CoveWalk 'stop' @('--minutes=30','--stop-motion')
    Measure-CoveWalk 'stop-repeat' @('--minutes=30','--stop-motion')
    Measure-CoveWalk 'stop-start' @('--minutes=5','--stop-motion')
} finally {
    Remove-Item Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
~~~

### C9 rendering checks

For each stationary view, `--measure` uses the median of 25 frames after three warm-up frames at 1280 × 764. The test includes a blocking, one-pixel WebGL readback every frame. Use the timed walks above to judge actual play. The view into town from the foam submits the most triangles. The huts have the most draws.

| View | High draws | High triangles | High ms | Eco draws | Eco triangles | Eco ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Park steps | 170 | 188,796 | 45.8 | 166 | 171,568 | 26.3 |
| First sand | 114 | 164,380 | 42.4 | 112 | 158,456 | 22.9 |
| Foam looking inland | 388 | 599,736 | 59.2 | 378 | 552,082 | 38.3 |
| Along the huts | 228 | 294,038 | 48.9 | 221 | 277,730 | 30.2 |
| Bathing huts | 413 | 515,072 | 59.6 | 403 | 466,206 | 36.1 |
| Blue boat | 373 | 468,694 | 53.0 | 360 | 429,494 | 32.9 |
| Boardwalk | 282 | 308,754 | 46.3 | 273 | 293,364 | 29.0 |
| East gate | 227 | 252,302 | 42.7 | 215 | 238,662 | 28.1 |

At the fixed starting view, High used 326 draws, 481,072 triangles and 46.7 ms at 1280 × 764. Eco used 316 draws, 413,768 triangles and 28.9 ms. The separate stationary Auto traces had warmed median intervals of 16.7 ms at 800 × 500, 33.3 ms at 1280 × 764 and 33.3 ms at 1920 × 1080. The 1080p window settled at 1192 × 670 internally. All three kept soft focus available. The software-only SwiftShader smoke test took 1,116.8 ms per frame at the median, so use hardware WebGL for play.

See `work/qa-clay-c9/` for `clean-35e21c3/rebuild.log`, the current route logs listed in `checks.json`, `cove/` pictures, High and Eco `cove.json`, `Postcards.html` and the seven `endurance.json` reports. The `stop-repeat-monitor.csv` file contains five-second readings of aggregate processor performance, utilisation and available memory.

## Clay Edition C8.1 · The Lemon Grove · 14 December 2026

The four views in the playtest report are Windmill Park, the west pier, Sunset Terrace and the quay. Open [C8.1](../outputs/clay-c81/Porto%20Miao.html) or [compare the two builds](../work/qa-clay-c81/Compare.html). The comparison has five desktop, four phone and four Eco pairs. It uses the original PNGs, works offline and weighs 72.8 MB on its own. The actual game is **1,107,102 bytes**, up 8,001 bytes from C8. A clean archive of `src/` at `fdf6f24` with `npm.cmd ci --offline` reproduced both HTML files. SHA-256 is `6f36bd61e64ed00310b3811a3b1e765ed8d6a703e20d5d270d96f953d1c849a3`.

The previous C8 files are in `outputs/clay-c8/` from `6291a85`. Close the game and copy both back into `outputs/clay/` to restore it at the same URL. Keep the same browser profile. The book, slot IDs, JSON edition and device preferences stay unchanged. Export each cat before changing file locations.

### How the scenery is built

- `orchard.js` welds the canopies before pressing them and blends the normals at the folds. The lower branches each have two lemons. The model builder estimates how far along each sprig the outer leaves extend, then seats the fruit and stalk there. This runs once. Reuse the same sequence of seeded random calls when changing the tree. The town layout and decorations further along the sequence depend on it.
- Canopies, leaf sprigs and lemons share geometry and use simpler meshes at distance. A cypress is a single tapered surface. The old trunk collision, camera cutaway and shade stay with each tree. The garden uses small folded leaves and flowers.
- `rolledStrip` in `sculpt.js` takes the real width, height, depth and edge radius. Keep a strip along X and rotate it into place. `rolled` in `mould.js` caches both meshes. The distant version has 44 triangles. Keep radii small enough for the thinnest dimension and check both end caps.
- In `world.js` each pair of limestone treads shares the existing collision step. The ten rises are still 0.237 units. Keep the decorative boards in `coast.js` clear of the shore even though the four pier walk regions overlap the quay. The west bench now sits at x = −15.94 instead of −17, with its nap point and collision. The crate stack and its golden fish stayed put.

`npm.cmd test --prefix src` includes `check-scenery.mjs`. It checks 14 trees, 168 lemons, the two canopy detail levels, the 12 strip profiles, all 64 boards and the clearance by the nap spot. Each triangle on the checked meshes must face outwards, and each directed edge must have a reverse. This catches holes and flipped faces before building.

### Repeat the scenery checks

Use the test dependencies and commands in [the browser suite](#browser-regression-suite) below. Run the following in a fresh PowerShell window from the repository root after building. `PORTO_GAME` is relative to `tests/cafe.mjs` and `PORTO_SHOTS` is relative to the project root. The earlier file is the original C8 backup. The new captures go into a separate repeat folder.

~~~powershell
$review = 'work/qa-clay-c81/repeat'
function Save-SceneryView([string]$name, [string[]]$options) {
    $env:PORTO_SHOTS = "$review/$name"
    node tests/cafe.mjs --clay --native --scenery @options
    if ($LASTEXITCODE) { throw "Failed to capture $name" }
}
try {
    foreach ($version in @('c8','after')) {
        $env:PORTO_GAME = if ($version -eq 'c8') { '../outputs/clay-c8/Porto Miao.html' } else { '../outputs/clay-c81/Porto Miao.html' }
        Save-SceneryView "$version/postcards" @('--large','--postcards')
        Save-SceneryView "$version/phone" @('--touch','--postcards')
        Save-SceneryView "$version/high" @('--measure')
        Save-SceneryView "$version/eco" @('--measure','--eco')
        Save-SceneryView "$version/touch" @('--touch','--eco','--stop-motion')
        if ($version -eq 'after') { Save-SceneryView "$version/keys" @() }
    }
} finally {
    Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
node tests/compare.mjs "$review/c8" "$review/after" "$review/Compare.html" --scenery
~~~

The five matched routes passed in both builds. The extra C8.1 keyboard walk and the touch walk activate **Take a catnap** by the relocated seat and check **Napping**. They also activate **Watch the fish** and check Miso’s response. The timed views skip these actions to keep the same clock sequence in both games. The desktop postcards use 1670 × 942. The touch routes use a 430 × 745 viewport at 3× density, the on-screen stick for movement and taps to sit. Camera turns and some menus still use scripted key presses or clicks. The full walk checks **Watch the fish** at the end of the west pier and continues to Lemon Grove. Chrome emulation covers input and layout. Physical iPhone performance and Safari remain unmeasured.

### C8.1 rendering checks

The table reads from C8 to C8.1. Each cell comes from the same scripted approach at 1280 × 764 on the N95. The first three frames at each stop warm up the view. The next 25 use a 33.33 ms game step and a blocking single-pixel readback. The time columns are median wall-clock milliseconds including that wait. They show the relative cost at one camera position. Use the real-time walks to judge play speed.

| View | High draws | High triangles | High ms | Eco ms |
| --- | ---: | ---: | ---: | ---: |
| Windmill Park | 182 → 209 | 196,188 → 233,910 | 45.4 → 49.5 | 33.3 → 33.6 |
| Lemon tree | 179 → 201 | 190,908 → 227,718 | 43.1 → 44.9 | 30.4 → 31.4 |
| Steps | 158 → 183 | 170,106 → 199,138 | 43.8 → 46.1 | 29.7 → 32.4 |
| On the terrace | 115 → 126 | 160,642 → 169,838 | 38.9 → 43.5 | 32.3 → 31.5 |
| Crates and seat | 136 → 157 | 132,858 → 157,514 | 40.2 → 40.1 | 30.3 → 33.1 |
| West pier approach | 74 → 83 | 71,942 → 85,142 | 32.7 → 33.2 | 24.1 → 20.3 |
| Looking back from the pier | 127 → 143 | 85,182 → 112,290 | 35.7 → 35.4 | 32.3 → 20.2 |
| Lemon Grove | 103 → 114 | 142,084 → 174,342 | 37.8 → 38.3 | 27.8 → 27.6 |

The new shapes add work, particularly around the trees. The largest measured High increase was 4.6 ms on the terrace. Eco timings varied in both directions. Treat isolated timing differences cautiously. The raw counts are in `work/qa-clay-c81/{c8,after}/{high,eco}/scenery.json`.

### Outdoor walk on the N95

The new `--scenery` circuit uses real animation frames. Its four walks start in the square. Miso goes to Windmill Park and turns to the tree, climbs towards Sunset Terrace, approaches the west pier past the seat and crates, and heads for Lemon Grove. Each one-minute lap has four menu checks and must show all four location names. The quay and the pier share the **Porto Miao** label. Navigation uses timed key presses, so paths can vary slightly. Section rates include the walk to the named sight.

With Auto and Smooth at 1280 × 764, C8 reached **34.07 fps** and C8.1 reached **33.28 fps** over five minutes apiece. That is a drop of 0.79 fps, about 2.3%. The two runs used the same edition 4 save, five times of day and 1157 × 691 drawing buffer. Full effects remained available at 20 of 20 checks in each. The median was 33.3 ms for both. The 95th percentile moved from 49.9 to 50.0 ms and the count above 100.1 ms rose from 5 to 10. The longest frames were 216.1 and 249.6 ms. One pass per build cannot isolate the cause of a particular slow frame.

| Build | Park | Steps | Quay | Pier | Grove | Whole walk |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| C8 | 28.92 | 31.85 | 34.26 | 37.72 | 36.72 | 34.07 |
| C8.1 | 27.53 | 31.67 | 34.49 | 37.79 | 34.93 | 33.28 |

### Sustained C8.1 walks

The longer runs use the [original walking circuit](#sustained-walking-circuit) and the ordinary game clock. The five-minute outdoor route above covers different views. Compare each route with its own baseline. Both routes use offline Chrome 159.0.8154.58 with ANGLE D3D11 on the fanless Intel N95 and Intel UHD Graphics.

Each 30-minute pass used a 1280 × 764 window on Auto and drew at 1157 × 691 throughout. All 30 laps in both runs visited the square and café. The first and last rates cover five minutes each. The slow column counts intervals above 100.1 ms. Full counts menu checks where full effects were available.

| Animation | Frames | Mean fps | First | Last | Median ms | 95th | 99th | Maximum ms | Slow | Full |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Smooth | 52,179 | 28.99 | 29.26 | 28.83 | 33.3 | 50.1 | 66.7 | 200.2 | 41 | 180/180 |
| Stop motion | 51,774 | 28.76 | 28.80 | 28.69 | 33.3 | 50.1 | 66.7 | 249.8 | 51 | 180/180 |

The [earlier C8 results](#c8-measurements-and-verification) were 29.10 fps and 29.08 fps. This build was 0.11 and 0.32 fps slower on those routes. The slowest minute averaged 27.68 fps in Smooth and 27.33 in Stop motion. Neither run had a frame interval over 250 ms. This measures frame delivery on one PC, without a direct temperature reading.

Run these one at a time with other graphics tests closed. Use a new folder for each repeat.

~~~powershell
$root = 'work/qa-clay-c81/repeat'
$env:PORTO_SHOTS = "$root/outdoor-c8"
node tests/endurance.mjs "outputs/clay-c8/Porto Miao.html" --scenery --minutes=5
$env:PORTO_SHOTS = "$root/outdoor-c81"
node tests/endurance.mjs "outputs/clay-c81/Porto Miao.html" --scenery --minutes=5
$env:PORTO_SHOTS = "$root/n95-smooth"
node tests/endurance.mjs "outputs/clay-c81/Porto Miao.html" --minutes=30
$env:PORTO_SHOTS = "$root/n95-held"
node tests/endurance.mjs "outputs/clay-c81/Porto Miao.html" --minutes=30 --stop-motion
Remove-Item Env:PORTO_SHOTS
~~~

### Other C8.1 verification

- All 38 regression runs passed. The set includes 26 play and capture routes, six earlier clay builds with two saves each, two fixed graphics checks, three Auto traces and the software rendering smoke test. The two latest clay versions made a round trip at the same URL with both slots and settings intact. The old C8 viewer also passed its controls test with the historical captures.
- At 1280 × 764 the fixed starting view took 328 draws, 481,072 triangles and 56.0 ms with readback on High. Eco used 318 draws, 413,726 triangles and 34.9 ms. The stationary Auto checks kept focus available at 800 × 500, 1280 × 764 and 1920 × 1080. The respective median frame times after warm-up were 33.2, 33.4 and 33.7 ms. Hardware WebGL is still important. SwiftShader took over a second per frame in the software smoke test.
- See `work/qa-clay-c81/` for `clean-fdf6f24/rebuild.log`, `qa-*.log`, the `interact/` photos and each walk’s `endurance.json`. The generated viewer and QA captures stay out of the game and out of Git.

## Browser regression suite

The art experiment is local to `experiment/clay-piazza` on the 4.4 playtest from `feature/life-in-the-piazza` at `98b6c23`. Local main holds v4.3.0. See [the handover](../HANDOVER.md) for the source checkpoints. Builds, QA frames and the optional reference image stay out of Git.

The build and preview use `outputs/clay/`. C9 keeps the C8.1 file location and edition 4 book, including the separate Workshop and soft focus preferences. Each cat can also be exported as JSON. The optional `porto-miao-clay-animation-1` key stores a device preference for `smooth` or `stop`. C6 ignores it. No story migration is needed.

Close the game before a local rollback. Keep the same file URL and browser profile. For C8.1 use both files in `outputs/clay-c81/` at `4dafd91` and for C8 use `outputs/clay-c8/` at `6291a85`. For the older C7.8 build, copy both files from `outputs/clay-c78/` to `outputs/clay/`. C7.8 source and notes are preserved at `ec1037a`. For C7 before the wash and shirt fixes, copy both files from `outputs/clay-c7/` into `outputs/clay/`. The original C7 checkout is `52583b8`. The C6 backup is in `outputs/clay-c6/` at `452b464`. Older copies remain in `outputs/clay-c51/` at `4ca31ee` and `outputs/clay-c5/` at `64b738b`. Keep the regular 4.4 files under `outputs/` and the archived releases separate.

Rebuild before testing. The commands below assume the locked dependencies are installed in src and tests. Use the project root.

~~~powershell
npm.cmd test --prefix src
npm.cmd run build --prefix src
node tests/verify.mjs
node tests/cafe.mjs --clay --native --scenery
node tests/cafe.mjs --clay --native --touch --scenery
node tests/cafe.mjs --clay --native --eco --scenery
node tests/cafe.mjs --clay --native --sunset --large
node tests/cafe.mjs --clay --native --sunset --touch
node tests/cafe.mjs --clay --native --sunset --eco --quick
node tests/cafe.mjs --clay --native --sunset --touch --eco --quick --stop-motion
node tests/cafe.mjs --clay --native --study
node tests/cafe.mjs --clay --native --harbour
node tests/cafe.mjs --clay --native --lighting
node tests/cafe.mjs --workshop --native
node tests/cafe.mjs --workshop --touch --native
node tests/cafe.mjs --clay --native
node tests/cafe.mjs --clay --native --sculpt
node tests/cafe.mjs --clay --native --focus
node tests/cafe.mjs --clay --native --budget
node tests/cafe.mjs --clay --native --poses
node tests/cafe.mjs --clay --native --poses --touch
node tests/cafe.mjs --native --stop-motion
node tests/cafe.mjs --piazza --native --stop-motion
node tests/cafe.mjs --clay --native --homecoming
node tests/cafe.mjs --clay --native --groom
node tests/cafe.mjs --clay --native --groom --stop-motion
$env:PORTO_SHOTS = 'work/qa-clay-c9/repeat/poses'
node tests/cafe.mjs --clay --native --reel
node tests/cafe.mjs --clay --native --reel --stop-motion
Remove-Item Env:PORTO_SHOTS
node tests/upgrade.mjs --native "outputs/clay-c81/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c8/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c78/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c7/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c6/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c51/Porto Miao.html"
node tests/upgrade.mjs --native "outputs/clay-c5/Porto Miao.html"
node tests/cafe.mjs --piazza --native
node tests/cafe.mjs --routines --native
node tests/cafe.mjs --curious --native
node tests/cafe.mjs --native
node tests/offline.mjs --native --trace
node tests/offline.mjs --native --trace --wide
node tests/offline.mjs --native --trace --desktop
node tests/graphics.mjs --native
node tests/graphics.mjs --native --wide
node tests/offline.mjs
~~~

The browser checks use isolated, offline Chrome profiles. `--native` lets Chrome choose its graphics backend. Without it, game tests request SwiftShader. The benchmark reports the actual renderer in `tests/graphics.mjs`. The seven upgrade checks use the older HTML files kept on this PC. Each one creates a disposable copy at a stable file URL, starts two slots with different progress, replaces that temporary HTML with C9, then compares both stories. It checks existing and corrupted preferences, an Eco slot and a blocked storage write. The C8.1, C8, C7.8, C7 and C6 cases also swap back to the earlier version, then forward again, checking the entire held book in both directions.

The sunset check opens a day 34 save at 20:03 and goes through Sit, the free camera, Face camera, the petal, the follow view, Wave and Wash. It checks that moving markers stay on screen without measuring their width and that the held story is unchanged. The large view uses 1670 × 942. The phone starts at 430 × 745 CSS pixels at 3× density, rotates, then checks 320 × 568, 390 × 844 and 844 × 390. The touch run also sets explicit safe area insets for 430 × 932 and 390 × 844, then the reverse orientations. It exercises editing, speech markers, Actions, camera and Workshop controls, and keeps the 3D canvas edge to edge. Chrome touch emulation tests layout and input. Safari, thermal behaviour and the feel of the controls still need a physical iPhone. Use `--quick` to stop at the portrait.

The workshop test changes each dial from minimum to maximum at a fixed clock time and measures the WebGL image separately from the HUD. It also walks through the café door with the panel open on Eco and checks relief, sunlight and warmth inside. It covers keyboard stepping, both tabs, presets, undo, comparison, save, reload, walking and cancellation. The touch run exercises the pause button, focus toggle, slider, minimisation, jump and six viewport sizes from 320 × 568 to 768 × 1024, including short landscape screens.

The focus check compares actual WebGL pixels in front of and behind the focus plane, with the overlay excluded. It then switches quality, reloads, walks, toggles the effect and simulates a blocked preference write. The separate Auto test feeds in slow frames, checks both reductions and verifies the switch to Eco, the Pause explanation and the High override. The homecoming test imports a late-game cat with the same name as the starter, checks the collection counters, visits the adopted window seat and switches back to the original slot.

The clay run visits the creator, the initial square, a sunset wave and seated pose, each quality setting and portrait orientation. It checks for graphics errors and verifies that the regular save key stays untouched. The offline test also seeds an isolated disposable browser with standard progress and compares its original bytes after saving in Clay Edition. The simulation checks deterministic surface generation, repeated coat editing without accumulating displacement, and which book wins when both are present.

The piazza run checks the afternoon visitors, the indoor reply to a meow, closing time, morning duties and the phone layout. Use the optional PORTO_SHOTS environment variable to save screenshots. Inspect pigeon flights, the terrace, Celia, the evening lights and the journal. The simulation runs a day at 20 steps per second, covering all 25 duties and 12 visits, terrace clearance, reachable chairs, greetings in both scenes, seven birds, takeoff, landing, prowling and unchanged saves.

The routines run checks the journal, a paused menu and clock skip, the 150-second warning, tapping Stay together, meowing, nuzzling, automatic farewell, re-invitation and an indoor exit. It checks the view beside the flower wall and the journal at phone width. The curious run checks both boxes, sniffing, following on the street and inside the café, and the pastry case. The café run checks the round trip, the spoon and Celia’s reaction, slot import and recall. Keyboard, mouse and touch emulation run in an isolated Chrome profile. The browser checks use a controlled clock for movement. The offline benchmark uses the normal clock. Use a physical device for hardware and touch performance.

The simulation walks all 33 scheduled legs against the built town, checks overnight plans, encounters and wake-ups, and exercises return paths from the café. It also checks that departures skirt a stationary player on open ground, that the warning appears only once per walk and that a roof or jump suspends quiet time. Use the game clock for daily plans and active play seconds for the warning and farewell. Keep path and timer fields out of saved stories.

The simulation suite checks all five companions at four movement speeds and at rest, the nuzzle threshold, turn clearance, both boxes, attention priority and spoon bounces at three time steps. The nominal following distance is measured along the trail. Sideways movement on open ground increases the straight-line distance, and corners and obstacles can reduce it. Check the window seat and rooftop rugs separately because their closer shared nap positions are intentional.

## Recreate the C8 comparison

The [local review](../work/qa-clay-c8/Compare.html) is separate from the game. **Reference** uses the supplied 1670 × 942 PNG and a C8 screenshot of exactly the same size. **Piazza** compares the same drag and wheel input in C7.8 and C8. **Phone** uses the two games’ own Face camera controls. The **In motion** shots use a fixed clock and 144 frames at 24 samples a second. Use the walking circuit below for speed.

Keep the game from `ec1037a` under `outputs/clay-c78/`. Build the first seven C8 checkpoints in the handover separately if needed. Copy each generated HTML into `work/qa-clay-c8/stage0.html` through `stage6.html` in order. The last comparison uses the preserved C8 build under `outputs/clay-c8/`. The steps use normal game input and disposable saves. Paths in `PORTO_GAME` are relative to tests/cafe.mjs. These commands use a new folder to keep the earlier review intact.

~~~powershell
$reviewRoot = 'work/qa-clay-c8/repeat'
function Save-PiazzaView([string]$name, [string[]]$options) {
    $env:PORTO_SHOTS = "$reviewRoot/$name"
    node tests/cafe.mjs --native @options
    if ($LASTEXITCODE) { throw "Failed to capture $name" }
}
try {
    foreach ($n in 0..6) {
        $env:PORTO_GAME = "../work/qa-clay-c8/stage$n.html"
        Save-PiazzaView "stage$n" @('--clay','--sunset','--large','--quick')
    }
    foreach ($version in @('prior','final')) {
        $env:PORTO_GAME = if ($version -eq 'prior') { '../outputs/clay-c78/Porto Miao.html' } else { '../outputs/clay-c8/Porto Miao.html' }
        $short = @()
        if ($version -eq 'prior') { $short += '--quick' }
        Save-PiazzaView "$version/wide" (@('--clay','--sunset','--large') + @($short))
        Save-PiazzaView "$version/phone" (@('--clay','--sunset','--touch') + @($short))
        Save-PiazzaView "$version/eco" @('--clay','--sunset','--eco','--quick')
        Save-PiazzaView "$version/study" @('--clay','--study')
        Save-PiazzaView "$version/bay" @('--clay','--harbour')
        Save-PiazzaView "$version/box" @('--curious')
    }
    Save-PiazzaView 'final/light' @('--clay','--lighting')
    Save-PiazzaView 'final/home' @('--clay','--homecoming')
    Save-PiazzaView 'final' @('--clay','--reel')
    Save-PiazzaView 'final' @('--clay','--reel','--stop-motion')
} finally {
    Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS -ErrorAction SilentlyContinue
}
node tests/compare.mjs "$reviewRoot/prior" "$reviewRoot/final" "$reviewRoot/Compare.html"
~~~

Append the path of the concept PNG in quotes to the final command to include the reference divider. Keep the concept outside Git. The generator verifies the comparisons, eight stages, gallery, clip scrubbing, speed changes, keyboard, touch and resizing offline.

## Historical C7 comparison

Use the earlier test files from `ec1037a` and the original C7 output for this section.

The [offline viewer](../work/qa-clay-c7/Compare.html) stores the PNGs, two WebP frame sequences and Fredoka. The game itself contains none of the captures. Use the C6 rollback, the new C7 output and historical `miso.png` files under `work/qa-clay-c7/stage0/` through `stage5/`. If any stage is missing, build the corresponding handover checkpoint in a separate folder and run `node tests/cafe.mjs --clay --native` there with `PORTO_SHOTS` pointing to that stage directory.

Run these from the project root in a clean PowerShell session. The paths in `PORTO_GAME` are relative to `tests/cafe.mjs`.

~~~powershell
$base = 'work/qa-clay-c7'
foreach ($version in @('original','current')) {
    $env:PORTO_GAME = if ($version -eq 'original') { '../outputs/clay-c6/Porto Miao.html' } else { '../outputs/clay/Porto Miao.html' }
    $env:PORTO_SHOTS = "$base/$version"
    node tests/cafe.mjs --clay --native --homecoming
    if ($LASTEXITCODE) { throw 'Sunset' }
    node tests/cafe.mjs --clay --native --study
    if ($LASTEXITCODE) { throw 'Close-up' }
    node tests/cafe.mjs --native --piazza
    if ($LASTEXITCODE) { throw 'Piazza' }
    node tests/cafe.mjs --native --curious
    if ($LASTEXITCODE) { throw 'Street' }
}
foreach ($mode in @('--focus','--lighting','--postcard','--harbour','--reel')) {
    node tests/cafe.mjs --clay --native $mode
    if ($LASTEXITCODE) { throw "Failed $mode" }
}
node tests/cafe.mjs --clay --native --reel --stop-motion
if ($LASTEXITCODE) { throw 'Stop motion' }
Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS
node tests/compare.mjs "$base/original" "$base/current" "$base/Compare.html"
~~~

An optional fourth argument supplies the original concept PNG. The generator verifies each pair, image decoding, mouse dragging, keyboard and touchscreen controls, replay speeds and resizing down to 320 pixels. **In motion** offers two six-second performances. The actual canvas is sampled every 1/24 second on a fixed clock. Play in sync at 1×, 0.5× or 0.25×, or step through 144 paired frames. This demonstrates pose timing. The real-time benchmark below measures playing speed.

## Historical C6 comparison

The following recipe uses the C6 generator from `452b464`.

The local [viewer](../work/qa-clay-c6/Compare.html) embeds the PNG frames and Fredoka. **Compare** has six C5.1 and C6 views from the same inputs, plus focus off/on and two Workshop presets. **Six stages** pairs successive passes at an identical camera. **Gallery** uses a late-game save for the square and the window seat, then shows the same town throughout the day. The optional original concept is supplied only to the viewer. The file stays in the ignored work directory.

Use the historical captures in `work/qa-clay-c6/stage1/` through `stage5/`. To recreate a missing stage, build the matching source checkpoint from HANDOVER.md in a separate clean checkout. Run `node tests/cafe.mjs --clay --native` there with `PORTO_SHOTS` pointing at that stage directory. Only miso.png from each historical stage is needed. A C5.1 build from `4ca31ee` is also needed under outputs/clay-c51. Keep the current game at its normal path.

~~~powershell
$base = 'work/qa-clay-c6'
foreach ($version in @('original','current')) {
    if ($version -eq 'original') {
        $env:PORTO_GAME = '../outputs/clay-c51/Porto Miao.html'
        $env:PORTO_SHOTS = "$base/old-postcard"
        node tests/cafe.mjs --clay --native --postcard
        if ($LASTEXITCODE) { throw 'C5.1 sunset' }
    } else {
        $env:PORTO_GAME = '../outputs/clay/Porto Miao.html'
    }
    $env:PORTO_SHOTS = "$base/$version"
    foreach ($route in @('--clay','--curious','--piazza')) {
        node tests/cafe.mjs $route --native --study
        if ($LASTEXITCODE) { throw "Failed $version $route" }
    }
}
$env:PORTO_SHOTS = "$base/stage6"
foreach ($route in @('--focus','--postcard','--harbour','--lighting','--homecoming')) {
    node tests/cafe.mjs --clay --native $route
    if ($LASTEXITCODE) { throw "Failed $route" }
}
Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS
node tests/compare.mjs "$base/original" "$base/current" "$base/Compare.html"
~~~

To add the reference, supply a PNG path as a fourth positional argument. The generator checks that the images in every pair have identical dimensions and different contents. It opens the result in offline Chrome and checks every image, mouse drag, full views, keyboard input, touch, switching collections and reflow. The earlier C5 and C5.1 review file in work/qa-clay-c51 is unchanged. Its original generator lives at `4ca31ee`.

## Rendering and performance

### Animation, models and light

`animation.js` rounds the pose time to 12 exposures a second and offsets each puppet. `cats.js` holds the head, ears, eyes and tail, and keeps the planted feet, landings, root, continuous game clock and camera independent of exposure timing. Time spent behind the camera counts towards companions’ routines. They get a fresh pose before reappearing. `residents.js`, `puppets.js`, `wildlife.js`, the butterfly animation and creator use the same switch. `check-animation.mjs` compares walking and jump transforms and checks exposure timing at seven update rates.

`faces.js` sculpts the muzzle, inlaid irises, ears and raised tabby marks. `set-pieces.js`, `mould.js` and `curiosity.js` form the windows, awning, rolled stone edges, five-petalled blooms, buds and folding box. `imprint.js` stores edge wear and crease tint in two normalised bytes per vertex. Local lantern light is skipped beyond its reach. The shader checks also cover the Three point-light loop. `distance.js` supplies shared distant geometry and stable instance buffers. The lower-detail meshes cast the cached sun shadows while the nearest visible copies keep the full silhouette.

C8 uses an inset solid wall for each house. `streetScreens` discards a static instance only when its whole bounding sphere is behind one wall and below the roof edge. Thin shapes need their real transformed bounds. Off-camera objects remain eligible for the shadow map. Distant cats can use fewer indices on their own painted vertices. Eco switches to the simple flower shapes sooner.

`petal.js` follows the active pose clock in both animation modes. A stationary cat on the ground near the starting box can watch a petal. The first seated wait is about four seconds. It tests both landing positions, falls for 2.78 seconds, then the cat blinks. Walking away releases attention. The petal has no saved state, collision, reward or prompt. Test the climb and descent with a friend when moving anything in this area. The left trellis needs a clear landing and approach.

### Surface and camera

The build embeds clay.css. On startup `materials.js` makes five seamless 512 × 512 RGBA fields. The material shader reads a WebGL 2 texture array with independent mip levels. The thumb sheet also supplies the sky, panes and interface. The softer sheet covers cats and flowers, trowel strokes cover clouds and plaster, stone covers paving and scored grain covers wood. The fourth attribute component holds twice the layer number plus transmission, unpacked before interpolation. This preserves the existing instance layout and sample count. Keep the texture seeds independent of the town layout.

The red and green channels contain height gradients. Blue carries pigment variation and alpha stores local depressions. The shader perturbs surface normals, adds directional sheen and approximates warm transmission through thin clay. The fine ridges change reflected light. They do not displace the silhouette or cast separate geometric shadows. Coat markings and cupped petals have their own geometry.

Each material profile specifies texture scale, relief, polish and transmission. Fixed instances keep a four-component attribute tied to their original transform as the camera culls them. Animated parts sample in local coordinates. In `motion.js`, register opaque scenery under `moving` before `prepareMotion()`. Preserve ancestor visibility, particularly for fish and feathers. The current shader replacement targets Three r180’s PCFSoft branch. Re-run the shader tests and inspect rendered samples when upgrading Three.

`daylight()` computes one moonlight weight for the disc, its markings, the glow and the reflection on the water. Stars can appear at twilight. The moon only fades up when the whole solar disc is below the horizon. `check.mjs` samples all 1,440 game minutes and the harbour run records both sunset and night at the quay.

The cached sun map updates each half-hour of game time and on scene or shadow resolution changes. High requests 4096 × 4096. Auto uses 3072 × 3072 above a million drawing-buffer pixels, otherwise 2048 × 2048. Eco uses 2048 × 2048. The device texture limit applies in every case. During a refresh, `visibility()` packs visible instances first and keeps off-camera transforms at the end. Shadow callbacks temporarily include all casters for depth only. Keep the same visible count for the colour pass before and after a refresh. At street level, soft projections follow animated joints on cats and residents. The extra contact underneath each paw follows the foot height, stage and supporting surface.

High and Auto use a colour and depth target. High requests multisampling and nine sun samples. Auto blends high-contrast edges in the existing finishing pass and uses five sun samples. The pass reconstructs positions for short contact shadows and optional background blur. Eco uses three sun samples and one projection of the clay field. Choosing Eco explicitly draws directly. When Auto needs Eco, it keeps its target and switches off the depth effects by uniform so the town materials can reuse their compiled programs.

Auto uses 16-frame samples. Above 39 ms the drawing budget can fall from 2.27 million pixels through 1.49 million, 1.05 million and 800,000. Above 65 ms on a large display it tries 800,000 directly. Above 56 ms at 640,000–849,999 pixels it tries 601,000 with full lighting. If the median still exceeds 65 ms below 640,000 pixels it uses Eco. Auto excludes the first five frames after a reduction while the new buffers settle. A median above 160 ms goes straight to Eco. High overrides this decision. The Pause menu explains when Auto has selected Eco. Auto never changes the stored focus preference. At the reduced resolution the full effects can return after 96 frames averaging 45 ms or faster, with at most four above 67 ms and none above 150 ms. The forced-budget test counts WebGL program creation during the change, exercises the recovery delay and checks the High override.

Keep the opaque cat batches ahead of the town. Draw stones before grout, grout before the wider pavement, and the island foundation last among those surfaces. This lets the GPU skip lighting on concealed surfaces. Water and sky come after them. The shadow map still covers the whole town.

Place hanging lights in an `overheadGroup`. Its shared sightline state lets the bulbs and glow sprites disappear and return on the same frame. Run `drawLights()` after `visibility()` so it sees the current camera. The camera eases down near the window seat to keep the nameplate clear of the interaction prompt.

The field includes thumb impressions and short smoothing strokes. In `sculpt.js` continuous profiles create physical silhouettes, and `lettering.js` combines the strokes for each sign into one raised mesh. `harbour.js` and `coast.js` share the waterfront shapes with the rest of the world. Keep their random sequences independent of story state and preserve the existing number of layout samples.

The optional focus effect uses the existing depth target. `focus.js` sets the clear distance from the head and torso in camera space and extends it for a nearby visible companion. The four background samples in `finish.js` reject nearer surfaces. Focus eases in gradually when standing still and clears for movement, jumps, prowling, climbing and high roofs. The indoor effect is gentler. Both Eco paths bypass the blur. The switch in Pause uses `porto-miao-clay-focus-1` and defaults to on. Story exports and Workshop presets remain independent.

The wider portrait requires an outdoor Sit followed by Face camera. Standing and indoor views keep a close crop. `portraitFrame` uses aspect ratio and body size and the active portrait follows a rotation. The camera retains wall protection. `game.js` projects markers into the cached viewport, then positions them with a CSS transform clamped to the edges. Avoid synchronous layout reads between moving tags. Keep safe area insets on touch controls and the bubble clamps while the canvas and projection stay aligned with the viewport. The HUD grain uses a local blob URL with a data URL fallback. All artwork is generated or embedded and works from a file URL.

## Reference machine

As of 13 December 2026 the project’s reference machine is the fanless Intel N95 mini PC with Intel UHD Graphics. Use hardware-accelerated Chrome and Auto for the main play comparison. Use the matched walking circuit for sustained play and the fixed views to diagnose changes in rendering cost.

Compare builds at the same window size, camera position, time of day and save state. Report the internal drawing resolution and active effects alongside median and 95th-percentile frame times. Auto can trade resolution for speed. For sustained performance, repeat the same walking route and compare the opening and closing minutes. Keep fixed-camera rendering costs, software rendering and physical touchscreen results separate.

## C8 measurements and verification

C8 averaged **29.10 fps in Smooth** and **29.08 fps in Stop motion** over two 30-minute walks. The matching C7.8 passes averaged 17.17 and 16.73 fps. This is a 69.5% gain in Smooth and 73.8% in Stop motion on this machine and route. Keep **Auto** as the starting point. Choose motion by feel. **High** is useful for detailed portraits.

### Four timed walks

Measured 13–14 December 2026 on the fanless Intel N95 with Intel UHD Graphics, ANGLE D3D11 and Chrome 159.0.8154.58. Each test ran in a fresh, offline, headless Chrome profile at 1280 × 764 on Auto. Each profile used the same imported edition 4 story, five starting times and 30 one-minute laps. All 120 laps visited both the piazza and café. The game hashes matched the clean C8 build and the C7.8 rollback copy. Each run used the ordinary clock, without another build or browser test running alongside it.

Rows are in test order. First and last each cover five minutes. Frame times and the maximum are in milliseconds. The slow column counts intervals longer than 100.1 ms. Full counts menu checks where the full effects were available. The camera only applies soft focus when resting.

| Build and timing | Frames | Mean fps | First | Last | Median ms | 95th | 99th | Maximum | Slow | Full |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C7.8 Smooth | 30,914 | 17.17 | 18.80 | 16.75 | 66.5 | 83.3 | 83.5 | 150.0 | 74 | 22/180 |
| C8 Smooth | 52,378 | 29.10 | 29.32 | 29.02 | 33.3 | 50.0 | 66.7 | 216.4 | 42 | 180/180 |
| C8 Stop motion | 52,351 | 29.08 | 28.89 | 29.14 | 33.3 | 50.1 | 66.7 | 233.3 | 44 | 180/180 |
| C7.8 Stop motion | 30,118 | 16.73 | 17.78 | 16.60 | 66.6 | 83.4 | 83.6 | 183.2 | 97 | 14/180 |

Both C8 runs used 1157 × 691 internally for all measured frames. C7.8 used that size for 865 Smooth frames and 801 Stop motion frames. It drew the remaining 30,049 and 29,317 frames at 1003 × 598 and finished both runs in Eco. The Auto resolution and effects are part of this result. One pass per combination measures this route on this PC. It does not predict a phone frame rate or isolate the benefit of any single code change.

C8 had fewer frames over 100 ms, though its longest individual frame in each run exceeded the C7.8 maximum. Both C8 maxima came in the first minute. All four runs stayed below 250 ms. The slowest individual C8 minute averaged 27.89 fps. The final five minutes in both modes stayed within 0.3 fps of the opening five. The test records frame delivery and makes no direct temperature measurement.

The following figures are frames per second by section. Walking and camera movements use timed controls, so exact positions can vary with frame delivery.

| Route | C7.8 Smooth | C8 Smooth | C7.8 Stop motion | C8 Stop motion |
| --- | ---: | ---: | ---: | ---: |
| Square | 17.92 | 28.49 | 17.53 | 28.80 |
| Harbour | 14.69 | 32.75 | 14.43 | 32.97 |
| Terrace | 17.43 | 28.10 | 17.39 | 28.02 |
| Caffè Sole | 16.73 | 29.47 | 15.80 | 29.62 |
| Roofs | 14.23 | 31.54 | 14.00 | 31.05 |
| Walk back | 19.40 | 26.61 | 18.81 | 26.31 |
| Seated | 20.85 | 26.29 | 20.47 | 26.68 |

### Rendering checks on the N95

`tests/graphics.mjs` measures a fixed view. It advances time in steps of 16.667 ms and waits for a single pixel from the GPU. Each row gives the median of 25 frames after warm-up. These numbers help compare the cost of the same scene. Use the timed walks for play speed.

| Game | Window | Detail | Draw calls | Triangles | Median ms |
| --- | --- | --- | ---: | ---: | ---: |
| C7.8 | 1280 × 764 | High | 292 | 478,502 | 51.8 |
| C7.8 | 1280 × 764 | Eco | 291 | 478,682 | 36.0 |
| C8 | 1280 × 764 | High | 306 | 446,558 | 52.8 |
| C8 | 1280 × 764 | Eco | 301 | 380,132 | 33.5 |
| C8 | 800 × 500 | High | 305 | 441,494 | 36.2 |
| C8 | 800 × 500 | Eco | 300 | 376,784 | 30.5 |

At 1280 × 764, C8 submitted 6.7% fewer triangles on High and 20.6% fewer on Eco. The added details cost 14 and 10 more draw calls respectively. In this sample High took 1.0 ms longer and Eco took 2.5 ms less. The earlier and later timings were taken separately. Small differences can reflect machine load.

`tests/offline.mjs --native --trace` uses the ordinary game clock and Auto in the stationary starting square. It skips 28 initial frames and measures the following 32 seconds or more. The internal drawing size can change independently of the window.

| Window | Final drawing size | Frames | Median ms | 95th percentile ms | Focus available |
| --- | --- | ---: | ---: | ---: | --- |
| 800 × 500 | 800 × 500 | 1113 | 33.2 | 33.6 | Yes |
| 1280 × 764 | 1157 × 691 | 908 | 33.4 | 49.9 | Yes |
| 1920 × 1080 | 1192 × 670 | 825 | 33.4 | 50.1 | Yes |

Both HTML files from clean source `0599d37` matched the tested game. The 1,099,101-byte game grew by 11,558 bytes from C7.8. The five 512 × 512 RGBA sheets are generated in memory, about 5 MiB before mipmaps. The local [offline viewer](../work/qa-clay-c8/Compare.html) is a separate 102.5 MB file carrying the PNGs and both WebP sequences. Its nine comparisons, eight stages, nine gallery scenes and both takes passed offline mouse, keyboard, touch and resize checks. Those frames are excluded from the game.

The final 37 Chrome runs cover 26 game and capture routes, five earlier builds with two save slots each, two fixed views, three Auto traces and a SwiftShader offline check. The three newest rollback tests preserve two populated slots through both replacements. The source and browser checks also cover the trellis with a companion, the petal response and interruption, the horizon transition, Wash and Marco’s shirt. The touch checks use emulated input, including the screen margins and the 1290 × 2235 capture size of the supplied references. Physical iPhone Safari play and sustained phone frame rate remain unmeasured.

Local logs are under `work/qa-clay-c8/`. Use `moon-*.log` for the final 37 routes, `clean-0599d37/rebuild.log` for the clean install, tests and build, `prev/`, `lock/` and `lock-wide/` for the three fixed views, and `match-*/endurance.json` for the timed walks. The earlier development tests and pilot runs are excluded from the tables.

### Repeat the C8 walking tests

Run each command separately on the reference machine. Use Auto with normal animation frames and fresh profiles. Each pass takes 30 minutes. The order places the earlier build first in Smooth and last in Stop motion. Keep other WebGL workloads and builds closed. See [the walking circuit](#sustained-walking-circuit) for the route and measurements.

~~~powershell
$env:PORTO_SHOTS = 'work/qa-clay-c8/repeat-78'
node tests/endurance.mjs "outputs/clay-c78/Porto Miao.html" --minutes=30
$env:PORTO_SHOTS = 'work/qa-clay-c8/repeat-8'
node tests/endurance.mjs "outputs/clay-c8/Porto Miao.html" --minutes=30
$env:PORTO_SHOTS = 'work/qa-clay-c8/repeat-8-stop'
node tests/endurance.mjs "outputs/clay-c8/Porto Miao.html" --minutes=30 --stop-motion
$env:PORTO_SHOTS = 'work/qa-clay-c8/repeat-78-stop'
node tests/endurance.mjs "outputs/clay-c78/Porto Miao.html" --minutes=30 --stop-motion
Remove-Item Env:PORTO_SHOTS
~~~

## C7 wash and shirt fixes

The two updated HTML files each weigh 1,087,543 bytes. Their SHA-256 is `b936122eccadb3a76b2e40b0edc5921033fc49242e11b7f7b27b8b33b451d4bb`. The title stays C7, and the storage keys, save format and controls are unchanged.

The former wash moved the paw in torso coordinates while the head turned independently. The foreleg now follows targets relative to the face. The wrist arcs around the muzzle, the tongue reaches the paw, and the whiskers on that side fold back before the stroke. Keep these targets in sync with the cat's head scale and the selected pose clock. The action, preview, idle grooming and daily routines share the same wash animation. Motion returns to the normal leg solver on interruption.

Marco's three cream bands use vertex colours on the shirt surface. The old cylinders had a depth radius of 0.754, more than twice that of his shirt. The new mesh interpolates the torso profile at both edges of each band. It keeps the same sleeve clearance as the other shirts.

The source checks sample the paw, toes and forearm in head space, both cheek strokes, tongue contact, whisker clearance and the three supporting paws on all three builds with both timings. The resident check measures shirt depth and checks all three bands. The `--groom` browser route starts from a disposable sunset save, changes the viewing angle, interrupts a second wash by walking and checks Marco's reply at the terrace. Set `PORTO_SHOTS` to save the close-ups. The original C7 viewer and endurance results below predate these two fixes.

On 13 December a clean copy of the `src` tree at `c68d8d1` reproduced both files byte for byte. All 15 release files passed checksum verification. All ten offline browser checks passed on the updated game hash. These covered the two grooming routes, two terrace runs, C7 and C6 upgrades with rollback, resident and companion routines, desktop and emulated touch controls, and cat presets. The two slot tests used disposable profiles. The source archive, logs and captures are in `work/qa-clay-c7-1/`. Compare the [lick](../work/qa-clay-c7-1/main/wash-5.png), [cheek stroke](../work/qa-clay-c7-1/stop/wash-14.png), [side view](../work/qa-clay-c7-1/main/wash-31.png) and [Marco's shirt](../work/qa-clay-c7-1/main/terrace-31.png).

Short captures show [Smooth](../work/qa-clay-c7-1/wash-smooth.webp), [Stop motion](../work/qa-clay-c7-1/wash-stop.webp) and [the terrace](../work/qa-clay-c7-1/marco.webp). Each contains 108 frames from the WebGL canvas over 4.5 seconds of game time. A fixed clock makes the movements comparable. These files are separate from the game.

## C7 measurements and verification

Both original C7 files are 1,085,675 bytes, an increase of 16,836 bytes over C6. Their SHA-256 is `adf6d6ce3d2c1fc8481754a3fd5b5172790718f8306f466acc9b3c25487b16bd`. The C7 source checkpoint is `5c9bb2c`. The art, characters, animation and shaders are generated within the game. The separate [visual review](../work/qa-clay-c7/Compare.html) uses 72,435,857 bytes to hold the original concept, lossless PNG captures, a font and two motion sequences. The reference stays private.

The first version sometimes paused for more than two seconds during an automatic change of quality on the rooftop. A diagnostic run on the reference PC found a 2,350 ms interval when the browser created 21 WebGL programs. Auto now reuses its existing target and program set. In the fixed-view fallback test the number of new WebGL programs was zero. Full detail returned at the reduced buffer size after sustained recovery, and High restored the original dimensions. The diagnostic runs, including `timing1` and `timing3`, are separate from the final performance results.

The game tests cover the original café trip with both animation choices, companion departures, routine changes, pickups, indoor and outdoor interactions and the shared cat editor. Desktop and emulated touch checks cover the Workshop, soft focus, graphics changes and stop motion. The stop-motion test includes 320 × 568, 390 × 844 and 844 × 390 touch layouts, keyboard switching, reload, blocked writes and changing modes on Eco.

Two populated save slots survived in-place upgrades from C5, C5.1 and C6. The C6 test also replaced C7 with C6 and returned to C7 in a disposable profile. Both slots remained equal with the game clock held. This avoids a real time change in the automatic page-exit save. C6 ignored the extra animation setting and C7 picked it up on return. No live player saves were used.

All 29 checks of gameplay, browser controls, comparison scenes and rendering completed on the final game hash. The review viewer was tested separately. Both standalone files also matched a clean build of the `src` tree from `5c9bb2c` byte for byte using the installed dependencies. The source archive is in `work/qa-clay-c7/source-5c9bb2c.zip`. The extracted directory of the same name contains the test log and reproduced builds. All 15 archived release files passed verification.

### Sustained walking circuit

`tests/endurance.mjs` opens an isolated offline Chrome profile and checks for hardware graphics. It uses normal animation frames with no simulated clock or pixel reads in the timing loop. It imports an edition 4 test cat into the second slot. Each minute includes walking across the square, turning near the harbour, visiting the terrace, entering Caffè Sole, jumping on the roofs, walking back and sitting down. Every five minutes repeats the same set of starting times. Exact movement positions can vary slightly with frame delivery.

Run each build separately on the N95. Leave other 3D tests closed. The standard run takes 30 minutes. The example here is historical. Use the original C7 build for these paths or follow [the C8 instructions](#repeat-the-c8-walking-tests) above. Use `--minutes=1` for a smoke test. Set each output directory to an unused name to keep earlier measurements.

~~~powershell
$env:PORTO_SHOTS = 'work/qa-clay-c7/repeat-c6'
node tests/endurance.mjs "outputs/clay-c6/Porto Miao.html"
$env:PORTO_SHOTS = 'work/qa-clay-c7/repeat-smooth'
node tests/endurance.mjs
$env:PORTO_SHOTS = 'work/qa-clay-c7/repeat-stopped'
node tests/endurance.mjs --stop-motion
Remove-Item Env:PORTO_SHOTS
~~~

`endurance.json` includes the game hash, renderer, buffer sizes, each minute, the whole run, first and last five minutes, time by section and intervals above 250 ms. The script uses six existing menu visits per minute to check whether soft focus is available. The lens is only active when the cat is resting. A final `last.png` records Auto after timing has stopped.

### Thirty-minute N95 results

The three matched runs used Auto in a 1280 × 764 window on 13 December 2026. Each used headless Chrome 159.0.8154.58 with the N95's Intel UHD Graphics through ANGLE D3D11. They ran consecutively in the order C7 Stop motion, C6 and C7 Smooth, without simultaneous builds or other 3D tests. No temperature data was collected. During development an earlier C6 run averaged 15.90 fps with a longest interval of 2,183.4 ms. The table uses the repeat under matched conditions.

| Build | Frames | Average fps | First 5 min fps | Last 5 min fps | Median ms | 95th ms | 99th ms | Longest ms | Frames over 250 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C6 | 29,836 | 16.58 | 18.01 | 16.50 | 66.6 | 83.4 | 100.0 | 1,766.7 | 3 |
| C7 Smooth | 30,909 | 17.17 | 18.67 | 16.96 | 66.5 | 83.4 | 83.7 | 183.2 | 0 |
| C7 Stop motion | 31,369 | 17.43 | 19.18 | 17.41 | 50.2 | 83.3 | 83.6 | 167.1 | 0 |

| Build | 1157 × 691 frames | 1003 × 598 frames | Soft focus available at menu checks | Results |
| --- | ---: | ---: | ---: | --- |
| C6 | 209 | 29,627 | 4 / 180 | [Log](../work/qa-clay-c7/endurance-match6/endurance.json) |
| C7 Smooth | 881 | 30,028 | 17 / 180 | [Log](../work/qa-clay-c7/endurance-smooth/endurance.json) · [Final frame](../work/qa-clay-c7/endurance-smooth/last.png) |
| C7 Stop motion | 65 | 31,304 | 21 / 180 | [Log](../work/qa-clay-c7/endurance-c7/endurance.json) · [Final frame](../work/qa-clay-c7/endurance-c7/last.png) |

All three runs finished in Eco. At least 97% of frames in each run used the smaller drawing buffer. Auto can also draw full effects at that size. The menu samples show how often the full effects were available at those moments. The two counts measure different things.

The largest improvement was the absence of the long rooftop pause in both C7 runs. Over the roofs C7 averaged 14.07 fps with Smooth and 14.55 fps with Stop motion. At the harbour it averaged 14.64 and 14.83 fps, and while sitting it reached 20.87 and 20.92 fps. Neither C7 mode sustained 30 fps on the circuit. The difference between the animation modes was small enough to choose by eye. One run per setting cannot establish a general speed advantage. Start with Auto for play and use High for a close look at the handmade details.

### Fixed view on the N95

Hardware tests used Chrome 159.0.8154.58 with Intel UHD Graphics via ANGLE D3D11 on the fanless Intel N95. Each figure below is the median of three separate test runs, alternating which version ran first. `tests/graphics.mjs` uses a fixed camera, steps the game clock and waits for a pixel read on each of 25 measured frames per mode. This reports synchronous rendering cost. The wall-clock walking circuit is a better measure of play.

| View | C6 ms | C7 ms | C6 draws | C7 draws | C6 triangles | C7 triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 800 × 500 High | 35.1 | 36.9 | 265 | 291 | 495,322 | 473,306 |
| 800 × 500 Eco | 34.1 | 31.7 | 264 | 290 | 495,502 | 473,486 |
| 1280 × 764 High | 57.1 | 56.8 | 268 | 292 | 499,808 | 478,574 |
| 1280 × 764 Eco | 38.4 | 42.4 | 267 | 291 | 499,988 | 478,754 |

The C7 square uses fewer triangles but more draws. Performance varied with machine load. In particular the three C7 Eco medians at the larger window were 71.7, 42.4 and 35.5 ms. The corresponding C6 values were 29.9, 38.4 and 46.7 ms. These results do not establish that one graphics setting or build always wins. The `small` and `wide` directories in `work/qa-clay-c7/` hold the original measurements. A trailing `6` denotes C6 and suffixes `-b` and `-c` identify the repeats.

### Stationary Auto with the normal clock

After dropping the creator and the first 28 frames in the square, `tests/offline.mjs --native --trace` measured just over 32 seconds per window. The C7 lens was available at the end of all three checks. Timings are frame intervals, including real scheduling delays. The median should not be converted into an average frame rate.

| Window | Final drawing buffer | Frames | Median | 95th percentile |
| --- | --- | ---: | ---: | ---: |
| 800 × 500 | 800 × 500 | 1,238 | 32.7 ms | 33.7 ms |
| 1280 × 764 | 1157 × 691 | 852 | 33.4 ms | 50.1 ms |
| 1920 × 1080 | 1192 × 670 | 812 | 33.5 ms | 50.2 ms |

The separate SwiftShader smoke test at 800 × 500 passed the offline, export, import, reload and standard-save checks. Its short initial sample took 1,133.4 ms per frame at the median. Hardware acceleration is important. No physical touch device was measured.

## C6 measurements and verification

Both C6 builds are 1,068,839 bytes with SHA-256 `0078b7d27287e70399512a7e7232647ce6be87d775efecb0c6ec6505a73178e2`. This adds 23,610 bytes to C5.1. The standalone file contains the models, textures, shaders, fonts and game code. No assets are fetched at runtime. All 15 archived files passed checksum verification. A clean source archive of `26ad93d` rebuilt both HTML files byte for byte with the existing installed dependencies. The archived source and reproduced outputs are in `work/qa-clay-c6/source-26ad93d/`.

Tested in Chrome 159.0.8154.58 with Intel UHD Graphics through ANGLE D3D11. Each fixed-camera result is the median of 25 frames after warmup. `graphics.mjs` waits for the GPU by reading one pixel per frame, so these values measure synchronous rendering cost. Both games used identical camera input and a stepped clock. Times vary with machine load.

| View and setting | C5.1 time | C6 time | C5.1 draws | C6 draws | C5.1 triangles | C6 triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 800 × 500 High | 33.6 ms | 35.6 ms | 245 | 265 | 392,998 | 495,322 |
| 800 × 500 Eco | 30.8 ms | 32.4 ms | 244 | 264 | 393,160 | 495,502 |
| 1280 × 764 High | 51.6 ms | 53.1 ms | 248 | 268 | 396,298 | 499,808 |
| 1280 × 764 Eco | 35.4 ms | 36.0 ms | 247 | 267 | 396,460 | 499,988 |

Before tuning Auto, three additional 1280 × 764 High runs measured the effect of changing the draw order. With the original C6.6 order the medians were 62.3, 63.8 and 60.9 ms. Drawing the cats first and shading the stones, grout and island foundation from front to back reduced those measurements to 52.1, 54.3 and 52.1 ms. The same geometry takes two extra draws. The 800 × 500 High frame was pixel-identical. At 1280 × 764 only 8 of 977,920 pixels changed in the matched High frame and 9 in the separate sunset focus frame.

The ordinary clock test ran at 800 × 500 with Auto. It now drops all frames from the creator before warming up for 28 in-game frames. Over the following 32 seconds C5.1 recorded 1,013 frames with a 33.3 ms median and 49.7 ms p95. C6 recorded 922 frames with a 33.3 ms median and 50.0 ms p95. Both refreshed the sun map twice. C6 kept focus available. The longest frame in that run was 166.5 ms during a refresh with 2,037,528 submitted triangles.

At 1280 × 764 Auto used a 1157 × 691 drawing buffer with focus available. In the 32-second sample 682 frames had a median interval of 50.0 ms and p95 of 66.4 ms. The two sun refreshes both took 150 ms.

In a 1920 × 1080 browser window, Auto reduced the 3D buffer to 1192 × 670 and kept soft focus available. The HUD remained at the window resolution. After warmup, 674 frames had a median interval of 50.0 ms and p95 of 51.5 ms. The initial resolution adjustment took a frame of up to 283.3 ms. Earlier tests that switched into Eco on this hardware included first-use pauses of 2.23 and 2.85 seconds. Auto now lets the buffers settle and tries a smaller full-detail image before switching. That long pause did not recur in this final full-HD trace. Devices that need Eco may still pause on the first switch.

The simulation checked 203 geometry buffers, 18 moving batches, all 1,440 lighting samples and the existing story, world and companion checks. It verified that all eight café lights and their glows leave and re-enter view together at the window seat. The stepped focus test measured a mean absolute change of about four RGB levels in the distance with zero change in the sampled face, whiskers and lemon box. The test for slow frames verified that focus stayed available at both smaller full-detail sizes. It also checked the Eco explanation and return to High.

Both C5 and C5.1 upgraded in place with two independent stories intact. C5.1 kept the Soft finish, while a malformed setting in the C5 test fell back to Handmade. A second save called Miso with 12 fish, five friends and five feathers exercised the reward state and the café nameplate. The original Miso still had zero collectibles after switching back. The café walk also covered adoption, both naps, the loose spoon and both home recalls.

The SwiftShader compatibility check at 800 × 500 on Auto recorded a median interval of 1,783.3 ms and p95 of 3,116.7 ms for frames 9–28 in the square. It selected Eco. Software rendering is too slow for normal gameplay. Use hardware-accelerated WebGL 2.

The final hardware logs are in `work/qa-clay-c6/c6/`. The paired C5.1 timings and isolated controls are in `work/qa-clay-c6/verified/`. The six stages, sunset, day and night views and matched routes live under `work/qa-clay-c6/`. All tests used isolated browser storage. Only the supplied concept in the local gallery comes from outside the game.

These measurements describe a stationary camera in Chrome on this PC. More testing on physical touchscreens and under sustained play is needed before deciding whether to publish the experiment.

## C5.1 measurements and verification

The two C5.1 outputs are 1,045,229 bytes each. SHA-256 is `1a3e03dfd3ab521b8efa5beeaf70381168d1622af5f5c1d8c561ab6c8fd6fbca`. The size increase from C5 is 23,050 bytes. The saved C5 and regular 4.4 copies retain the checksums below.

For a controlled comparison, pass the original or current game path to `tests/graphics.mjs` with `--native`. The test steps the clock by 16.667 ms and switches graphics through the game menu. It measures 25 frames per mode after warmup, including a one-pixel read to wait for the GPU. `--wide` uses 1280 × 764. The default is 800 × 500. Use distinct `PORTO_SHOTS` directories to retain each run’s PNGs and timings.json. These timings measure synchronous frame cost. The ordinary game can overlap work on the CPU and GPU.

The following paired runs used Chrome 159.0.8154.58, Intel UHD Graphics and ANGLE with D3D11. Each time is a median. Draws and triangles count actual WebGL submissions from the game canvas.

| Drawing area and setting | C5 time | C5.1 time | C5 draws | C5.1 draws | C5 triangles | C5.1 triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 800 × 500 High | 35.2 ms | 33.9 ms | 461 | 245 | 387,672 | 392,998 |
| 800 × 500 Eco | 31.3 ms | 29.6 ms | 462 | 244 | 387,790 | 393,160 |
| 1280 × 764 High | 58.0 ms | 56.4 ms | 464 | 248 | 390,708 | 396,298 |
| 1280 × 764 Eco | 36.2 ms | 35.2 ms | 465 | 247 | 390,826 | 396,460 |

The new petals and moving contact shadows add some geometry. Grouping animated pieces cut submissions by about 47% in these views. Frame time improved by 1.0–1.7 ms per measured frame. Timing can vary between runs.

The separate `offline.mjs --native --trace` check used the ordinary clock at 800 × 500 on Auto. After 28 initial frames, it observed a stationary camera for at least 32 seconds, including two changes to the sun map. C5 recorded 925 frames and C5.1 recorded 965. Both had a 33.3 ms median and 50.0 ms p95. Median submissions fell from 522 to 248. The longest observed frames were 166.7 ms and 100.0 ms respectively. On the heavier refresh, submissions dropped from 2,922,460 to 1,762,760 triangles. There can still be a short pause when the light changes.

The original 20-frame offline smoke test, covering frames 9–28 at 800 × 500 on Auto, recorded 33.3 ms median and 83.4 ms p95 on the Intel GPU. On SwiftShader it recorded 1,716.7 ms median and 2,116.7 ms p95 with 247 draws and 393,640 triangles. The historical C5 software median below was 1,650.1 ms. Software rendering is useful for compatibility checks and too slow for ordinary gameplay. Early samples include startup work and can span more than one Auto quality level.

The local test logs and timings are in `work/qa-clay-c51/final/`. The original C5 captures are in `work/qa-clay-c51/original/`. The CPU simulation also checks all 14 surface profiles, deterministic gradients, the shader insertion points, shadow map limits, complete off-camera caster coverage and animated paw contacts on the ground, in the air and after switching scenes.

The game requires WebGL 2. These results describe this PC and these views only. Check sustained performance, thermal limits and input on a physical touchscreen before deciding on a release.

## C5 measurements and verification

Both standalone copies are 1,022,179 bytes. SHA-256 is `bde4383c8a54bc49ff13393634f77e52027ce7e5cd29331f3a5e3d1aa7d68d2d`. The game gained 15,868 bytes (1.58%) over the regular 4.4 playtest. The original 4.4 files retained their hashes. The 15 archived release files passed checksum verification.

| Chrome 159.0.8154.58, SwiftShader, 800 × 500, Auto | Frame median | Frame p95 | Median draws | Median triangles |
| --- | ---: | ---: | ---: | ---: |
| Regular 4.4, recorded baseline | 733.4 ms | 833.3 ms | 437 | 289,070 |
| Clay C5, final local run | 1,650.1 ms | 1,783.4 ms | 521 | 388,082 |

The software renderer took about 2.25 times as long per median frame. Simplifying the first clay meshes reduced the starting view from 486,400 triangles to 388,082. A repeat sample of the final build in staging gave 1,600 ms median and 2,216.8 ms p95. Recheck on hardware GPUs before deciding on a default. In particular, compare the close café view, looking down the flower wall and walking through the square in High and Eco on the same device.

Simulation, all five controlled browser routes and the offline test passed. Tests covered creator poses, graphics changes, portrait resize, touch emulation, clock changes, cat greetings and departure, visiting customers, both box exits, spoon play, file export and import, and restoring both homes. A first launch seeded a disposable standard book. Saving a graphics change affected only the clay book. For that test the new document clears the temporary clay key between the prior page's final autosave and the first read.

The local QA folder `work/qa-clay-c5/` includes captures and a separate offline `Compare.html` viewer with five matched scenes from 4.4 and C5. These local files are excluded from Git and the game build.

## 4.4 playtest measurements

The 1,006,311-byte HTML passed the full simulation, all four browser routes and the offline creation, export, import and reload checks. Both output files have SHA-256 `72efa7bed591be2b17beec73e5d17193a250ea343889598506e57ce58e7288ad`. Chrome 159.0.8154.58 at 800 × 500 with Auto and SwiftShader recorded a 733.4 ms median frame, 833.3 ms p95, 437 median draws and 289,070 median triangles at spawn. Compared with 4.3 the file grew by 15,030 bytes, with two fewer draws and 8,510 more triangles in this view. Short software samples vary. Performance on physical phones and hardware GPUs remains unmeasured.

## Working tree

- Edit src/ only for game code. The dependency lockfile and the regression suite (check.mjs) live alongside the modules.
- The clay build replaces outputs/clay/Porto Miao.html and outputs/clay/index.html. Both are disposable builds. Keep the same path and browser profile for continuing a local story.
- releases/ contains immutable copies of the original HTML and source archives. The 4.0 project ZIP also contains the original documentation. SHA256SUMS uses paths relative to the repository root.
- work/ and outputs/ are local and ignored by Git. The original work/ folder includes earlier development and QA copies. Leave those intact.
- Keep exported player files outside the repository. Export each cat before changing file locations or testing migrations.

## Build and check

From the repository root in PowerShell with Node.js 22 or 24, run

```powershell
Set-Location src
npm.cmd ci
npm.cmd test
npm.cmd run build
Set-Location ..
Get-FileHash 'outputs/clay/Porto Miao.html', 'outputs/clay/index.html'
```

Use npm on macOS or Linux. The tests stub rendering. Open the built file offline and run the play checks in HANDOVER.md with a disposable browser profile. For an optional local server run npm.cmd run preview from src/.

## Release history

| Version | Play offline | Main additions |
| --- | --- | --- |
| 1.0 | [Classic](../releases/v1.0-classic/Porto%20Miao%20Classic.html) | Island, cats and golden fish |
| 2.0 | [Rooftop Friends](../releases/v2.0-rooftop-friends/Porto%20Miao%20Rooftop%20Friends.html) | Roof routes, friendships and companions |
| 3.0 | [Summer Days](../releases/v3.0-summer-days/Porto%20Miao%20Summer%20Days.html) | Day cycle, residents and adoption |
| 4.0 | [Nine Lives](../releases/v4.0-nine-lives/Porto%20Miao.html) | Creator, cat actions and three save slots |
| 4.1 | [Through the Café Door](../releases/v4.1-through-the-cafe-door/Porto%20Miao.html) | Caffè Sole interior, companion naps and furniture |
| 4.2 | [Curious Paws](../releases/v4.2-curious-paws/Porto%20Miao.html) | Following distance, attention, boxes, scents and spoon play |
| 4.3 | [Cats About Town](../releases/v4.3-cats-about-town/Porto%20Miao.html) | Daily walks, journal plans, greetings and automatic goodbyes |

For rollback open the archived HTML in a separate browser profile or extract the matching source ZIP to a separate folder. Earlier versions may be unable to import later saves. Keep the original browser data and exported backups.

For each approved stable release, add a new version directory, record checksums, update README.md and HANDOVER.md, and tag the tested commit. Leave earlier releases unchanged.

## 4.0.1 foundations · 12 December 2026

The tag v4.0.1 adds checks and documentation. Its game is byte-identical to Nine Lives v4.0.0. To roll back without replacing the working tree, open the archived v4.0 HTML above, or extract a source snapshot into a new empty directory with `git archive --format=zip --output=../porto-4.0.1.zip v4.0.1`. Export cats first. Git does not store player data.

After building, run `node tests/verify.mjs` from the root. Add `--nine-lives` for exact v4.0 reproduction. Install the test-only dependency with `npm.cmd ci --prefix tests`, then run `node tests/offline.mjs` with Chrome installed. An optional HTML path selects another build. The test uses a disposable offline profile, samples the square, exports a cat, imports into another slot and reloads.

| Chrome 159.0.8154.58, 800 × 500, Auto, SwiftShader | Bytes | Median frame ms | p95 ms | Median GL draws | Median triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Archived 4.0 | 961048 | 733.4 | 1016.6 | 441 | 308708 |
| Rebuilt 4.0.1 | 961048 | 816.6 | 916.7 | 436 | 279480 |

These are short software-rendering samples of 20 world frames after eight warm-up frames at spawn. Animated scenery, shadow refreshes and machine load vary even for identical files. Use for comparison only. This is too slow for comfortable play on software rendering. Test on real mobile and desktop GPUs before inferring device frame rates.

## Publishing to GitHub Pages

[The repository](https://github.com/TheBlueSonic-Coder/miso) now contains source and the separate deployment history. GitHub Pages serves the root of `gh-pages` at [the original game URL](https://thebluesonic-coder.github.io/miso/). The default branch `main` holds the 4.3 source. Work on the clay game belongs on `experiment/clay-piazza`. A regular `git push` there updates the source and committed `outputs/` files. The `work/` directory contains local test results, dependencies and a separate checkout, and stays out of the development repository.

For an approved clay release, build and verify the current game, then use a clean checkout of `gh-pages`. On the development PC that checkout is `work/pages-publish`. On a new machine create it once with `git clone --single-branch --branch gh-pages https://github.com/TheBlueSonic-Coder/miso.git work/pages-publish`.

1. Check the publishing checkout with `git -C work/pages-publish status -sb`. Confirm it is clean and on `gh-pages`. Run `git -C work/pages-publish pull --ff-only`.
2. Copy the verified `outputs/clay/Porto Miao.html` to both `index.html` and `Porto Miao.html` in that checkout. Update the player guide there if needed.
3. Commit the reviewed files in that checkout and run `git -C work/pages-publish push origin gh-pages`. After deployment check that the live homepage and the offline download have the same SHA-256 as the build.
4. If the development checkout also has a local `gh-pages` branch, fast-forward it from the project root with `git fetch origin refs/heads/gh-pages:refs/heads/gh-pages` while on the clay branch. This keeps later all-branch pushes in sync.

## 4.1 release checks

Build from src/ and run the full simulation suite. From the project root run the following checks after installing the test-only dependency as described above.

~~~powershell
node tests/verify.mjs
node tests/offline.mjs
node tests/cafe.mjs
~~~

The café walkthrough drives the built HTML with a controlled clock in an offline Chrome profile. It uses keyboard movement, mouse look and emulated touch taps. It samples the game canvas for blocked views and tests the entry, both nap spots, companion return, second visit, dismissal, jumps, night, recall and compatibility with an edition-four test backup. Set PORTO_SHOTS to a directory outside the tracked source to save review frames.

The same 800 × 500 square benchmark measured 975,569 bytes, 800 ms median, 866.7 ms p95, 440 median draws and 309,406 median triangles. The HTML grew by 14,521 bytes. This measures the starting view only. Software graphics timings vary and cannot establish hardware playability.

Published 12 December 2026 from the separate [Pages commit](https://github.com/TheBlueSonic-Coder/miso/commit/95f5d6f68b85f7b67cf5fbe7f1ea8e397c38ec6f). The root, index.html and Porto Miao.html all returned HTTP 200 and matched the archived SHA-256. Local development tag v4.1.0 includes the release archive.

## 4.2 playtest measurements

The final 982,394-byte build passed both scripted browser runs, offline creation and export/import/reload. Chrome 159.0.8154.58 at 800 × 500 with Auto and SwiftShader measured 816.7 ms median frame time, 950 ms p95, 440 median draws and 280,562 median triangles at spawn. These short software-rendered samples compare the starting scene only. Measure on physical GPUs before judging hardware performance.

## 4.3 release measurements

The 991,281-byte HTML passed the full simulation, three browser routes and the offline creation, export, import and reload checks. Both output files have SHA-256 `f39aa453caefe9515ac90007a561faef863f5ad755bc29b729a105cc54360a7c`. Chrome 159.0.8154.58 at 800 × 500 with Auto and SwiftShader recorded a 750 ms median frame, 883.4 ms p95, 439 median draws and 280,560 median triangles at spawn. The build grew by 8,887 bytes. Draw counts are close to 4.2. Software timing and emulated touch leave real phone and GPU performance unmeasured.

Published on 12 December 2026 from [Pages commit 422c65f](https://github.com/TheBlueSonic-Coder/miso/commit/422c65f8cfa1c69732b41b125d5bf39d4f4edd7a). The homepage, index.html and Porto Miao.html returned HTTP 200 and matched the archived 4.3 SHA-256. The source ZIP contains the approved development snapshot at 56bd00c. Local tag v4.3.0 includes both archived files.
