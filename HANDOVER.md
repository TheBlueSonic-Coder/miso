# Porto Miao · Development handover

**Clay Edition C12 · The Secret Courtyard** · Development continues on `experiment/clay-piazza` from the 4.4 work at `98b6c23`. The [public repository](https://github.com/TheBlueSonic-Coder/miso/branches) includes the development branches and release tags. `main` holds the 4.3 source. The [play link](https://thebluesonic-coder.github.io/miso/) uses the root of `gh-pages`.

**24 December 2026 · C12 published.** [The Secret Courtyard](https://thebluesonic-coder.github.io/miso/) is live. The [C12 source](https://github.com/TheBlueSonic-Coder/miso/commit/b791658fa1fefe8651fc25c26563f1f07633cd90) is on `experiment/clay-piazza`. The [Pages commit](https://github.com/TheBlueSonic-Coder/miso/commit/489864ebf77c7b8c8407f7fac019b36d5490c503) updates both HTML files and the guide. The homepage, both HTML URLs and the GitHub download matched the C12 checksum below. A live Chrome check with touch emulation reached Il Cortile and opened the Courtyard journal without page or WebGL errors. For rollback, C11.9 remains at `960a27f` on the Pages history and in [the C11.9 build](outputs/clay-c119/Porto%20Miao.html). The release left `main` unchanged.

**23 December 2026 · GitHub recovery.** The clay branch tracks all 39 files under `outputs/` at `9960b27`. The `work/` directory stays local. The separate checkout at `work/pages-publish` follows `origin/gh-pages`. The earlier site history through `b3eea5b` continues on that branch, with matching C11.9 game and download at `960a27f`. See [publishing instructions](docs/DEVELOPMENT.md#publishing-to-github-pages).

## The Secret Courtyard · 23 December 2026

[Play C12](outputs/clay/Porto%20Miao.html) · [Postcards](work/qa-clay-c12/Postcards.html) · [First visit](README.md#a-first-visit-to-the-courtyard) · [Checks](docs/DEVELOPMENT.md#repeat-the-courtyard-checks) · [N95 results](docs/DEVELOPMENT.md#c12-performance-on-the-n95) · [Play C11.9](outputs/clay-c119/Porto%20Miao.html)

**Start with Pause → Courtyard.** Follow the flour to the basket under the laundry. Sit, blink slowly and play bow. If you lose the kitten, use **J → Little footprints** or tap the paw counter. After the introduction her page is called **Farina**. She waits for you by the striped awning. The teal step leads to the open shutter. The stairs inside Il Forno also reach the quilt.

**Three more doors.** Visit the bakery in the morning and knead the towel. Look for a paw roll on Sofia’s tray. Aldo’s shop is in the original piazza, under the west balcony. Choose a fabric and rattle the button tin to earn two scarves. Choose a decoration from the old trunk in the attic. After the first visit you can return with **Pause → La Soffitta**. Your rooftop perch and Caffè Sole adoption are unchanged.

**Bring a friend.** Try **Actions → Hide & seek** at the shop. Follow a meow or scent, find your friend and take a turn hiding. The game is also available in the other rooms, the piazza, Pescatori, the courtyard and the fig garden. After Farina’s story you can invite her when she is nearby. She can walk with you for a little while even if you already have a companion.

| Stage | Local commit | Contents |
| --- | --- | --- |
| C11.9 rollback | `ecabd73` | Exact previous game pair in `outputs/clay-c119` with both digests in the release manifest. |
| C12.1 | `43e21b6` | Shared indoor stages, navigation, lights and door handoff. |
| C12.2 | `5235682` | Four houses, new western shore, roof links, garden and laundry. |
| C12.3 | `1a080c5` | Il Forno, Pia, warm bread, paw rolls and flour. |
| C12.4 | `6d6c6f2` | Aldo’s workshop, fabrics, toys and scarves. |
| C12.5 | `568bdeb` | La Soffitta, quilt, decorations, treasure display and window. |
| C12.6 | `398ad39` | Farina, a slow greeting, the awning route and daily schedule. |
| C12.7 | `5ec3d3d` | Two-way hide-and-seek with all seven playmates. |
| C12.8 | `867dde1` | The new journal, local sounds, town routines and map. |
| C12.9 | `8af3994` | Companion landings, camera, extra garden hiding place, verification and offline pair. |

**Published C12 build.** Source and build checkpoint `8af3994` on `experiment/clay-piazza` contains the identical game and index at **1,394,198 bytes** each. SHA-256 `86f33c7935e2054a2f6f96b405704d67103e4223b1fb359cf790a4858e94ed69`. This adds 85,807 bytes (6.56%) to C11.9. Installing both lockfiles offline in a clean archive reproduced that digest. All 17 protected files passed their checksums. The game needs just one HTML file.

**Saves.** The clay book continues with three edition 4 slots. C12 adds an optional `court` record and two scarf choices. A reload starts in the piazza with discoveries intact. The visitor and a hide-and-seek round can be found again through normal play. Export each cat to JSON before trying an older game. C11.9 can discard C12 progress when it saves.

**Verification.** The full simulation covered 26 connected roofs, all four rooms, ten paired arrivals, 658 rounds of hide-and-seek, the kitten at three simulation rates and all seven story states. All eight [focused browser checks](work/qa-clay-c12/86f33c7935/checks.json) exercised C11.9 upgrades, local backup and restore, keyboard, touch, Stop motion, rotation with phone safe areas, a mid-story reload, importing a completed C12 cat, island saves and journal, and a café visit with a companion. The [11 postcards](work/qa-clay-c12/Postcards.html) switch between paired landscape and portrait captures. The album and test outputs stay under the ignored `work/` folder.

**N95.** In six-second Auto samples at 1280 × 764, the piazza averaged 30.17 fps against 28.91 fps on C11.9. The new courtyard averaged 35.93 fps, the bakery 46.67, the sewing room 43.00 and the attic 46.30. These are short samples on the development PC. Phone tests used Chrome emulation. Safari on a physical iPhone and longer thermal behaviour remain unverified.

## A Light Across the Bay · 23 December 2026

[Play C11.9](outputs/clay-c119/Porto%20Miao.html) · [Island postcards](work/qa-clay-c11/Postcards.html) · [Player guide](README.md#a-first-trip-to-isola-del-faro) · [Repeat the checks](docs/DEVELOPMENT.md#repeat-the-island-checks) · [N95 results](docs/DEVELOPMENT.md#c11-performance-on-the-n95)

**Start here.** From the square choose **Pause → East pier**. The bell calls La Lucciola. Press **E** or tap the prompt again to board. Invite a companion first if you like. Turn the camera on the crossing. The first complete voyage unlocks skipping on later trips. Call the launch at the island jetty to return. The boat is a passenger launch with a fixed route. You can also use a pause-menu destination. The lighthouse keeper’s cottage has a playable garden, washing line, trellis and roof. The building itself is closed.

**The blue thread.** Set the clock to **Morning**. Olive is at the baskets until 10:00. Try **H** or **Actions → Sniff** on the island jetty, then follow the blue trail towards the cave on the left. Sniff again as the trail runs out. Meow in the cave, carry the toy home and look for Olive on the map. **G** or the named action picks up, gives, drops or stores an item. **Y** bats it. Use **Actions → Drop here** if you want to put something down beside a friend. The **Memories** page in the journal also tracks the Market Lane wool, dawn shell, evening bell and ten postmarks.

**A quiet hello.** Look for the cream cat with ginger ears past the jetty in the afternoon, in Echo Cave at midday or near the tower at sunset. Sit still, nap or offer a toy until Faro trusts you. Invite him along. Give him a toy or pull the lighthouse bell together. Walk round to the striped cushion behind the lantern and nap there as close friends to unlock the Sailor scarf. Try a trip with Fig to the stepping stones or follow Sunny into the lavender. The circled teal arrows take the cat across five leaps. The stairs offer a gentler route.

| Stage | Git commit | What changed |
| --- | --- | --- |
| C10 rollback | `2e393a7` | Last harbour source. Its documentation was recorded at `a94ca3a`. |
| C11.1 | `952b5a8` | New shore, fixed-route crossing, companion boarding and a lower-detail distant view. |
| C11.2 | `9df7180` | Faro, Ada, the light, the mouse, toys and gifts. |
| C11.3 | `67d81bd` | Sniff trails, map, basket and Memories journal. |
| C11.4 | `3058f5e` | Wildlife, poses, companion walks and house visits. |
| C11.5 | `4d1c115` | Amber lens, animated cord, interrupted crossings, adventures and saves. |
| C11.6 | `a657d47` | Garden and skyline, Fig’s five leaps, pier fishing, Olive’s prompt and island tests. |
| C11.7 | `ed0b309` | Wider balcony cushion, clearance tests for sleeping faces, closer camera, audio tests and touch checks. |
| C11.8 | `de2a6d8` | Separate landings for Fig, live crossing position on the island chart and a full summer with one cat. |
| Transfer check | `acb94db` | Download the completed desktop story and import it into a fresh touch profile using the other HTML filename. |

**Archived build · C11.9** (`03a88e4`). The three island gulls open their eyes on takeoff and close them on landing without stretching past their faces. The two copies in `outputs/clay-c119/` are 1,308,391 bytes each, SHA-256 `97c48638b5d9f9b0a11e785d1939c1d2005f41176c57dfbe02e5285a1408163f`. The island checks passed in both animation modes and the sunset view was checked in Chrome. [Before](work/qa-clay-c11/eyes-before/gull-62.png) · [After](work/qa-clay-c11/eyes-after/gull-62.png). Save data is unchanged.

**Earlier C11 build.** Source `de2a6d8` produced the identical **1,308,369-byte** pair now preserved in [outputs/clay-c11/](outputs/clay-c11/) with SHA-256 `e5b7b16332614c80ab8c245431e460a9c18a0da32996a32bba74a483592669d9`. A clean Git archive with both lockfiles installed from the offline npm cache passed the simulation and the release checksum test, and reproduced the same digest. This adds 104,264 bytes to C10 (8.66%). Only copy the single game HTML to play elsewhere. The separate album, timings, checks and clean build live in `work/qa-clay-c11/`. The GitHub Pages version, release folders and regular 4.4 playtest were left alone.

**One summer.** Run `node tests/playtest.mjs isle-summer` to start from a new cat. The walk finds the mainland toys, brings the mouse back to Olive, gives Pip the shell, races Sunny, gets to know Faro, earns Sailor and takes Fig’s shortcut. It finishes with all six friends, four adventures, ten postmarks and eleven discoveries. Two reloads check the basket and the lasting choices. The final step saves that cat, moves the 1,492-byte file to another offline profile and reloads it in `index.html`. Both slots matched their saved contents. The entire walk uses disposable browser profiles.

**C11.8 verification.** A clean offline build, both file names, 15 archived files and the simulation passed. All 125 browser cases passed, including 39 island cases and upgrades from nine earlier copies. The [18 postcards](work/qa-clay-c11/Postcards.html) come from this build. Rotating touch checks use Chrome emulation. Performance on an actual iPhone in Safari still needs a device check.

**C11.8 on the N95.** The island averaged 47.64 fps over 30 minutes with Auto and Smooth. The slowest minute averaged 41.15 fps. The two completed Stop motion minutes averaged 45.92 and 48.67 fps. The longer run was stopped. Use focused checks and a brief timing sample for routine work. The [performance report](work/qa-clay-c11/Performance.html) compares the finished island run with historical C10 recordings.

**Progress.** The save envelope stays at edition 4. Keep the browser profile, file URL, three slots and `porto-miao-clay-c5` key. The C11 fields hold completed crossings, Faro’s trust, memories, discoveries, a carried object, three display places and a permanent dawn-shell choice. The Sailor scarf uses accessory 10. Loading a cat starts in the square. A fresh outing clears the passenger state, the visiting cat, the temporary path of a loose toy and active tricks. The little basket moves to the inside of Caffè Sole when Sofia adopts Miso. The original outside window seat and the favourite rooftop still work.

**Rollback.** Before stepping back, open **Your cats & saves → Save file** for each cat worth keeping. Older games can drop C11-only progress on save. Keep the JSON backups until you are back on C11. Close the game and copy both HTML files from [the C10 folder](outputs/clay-c10/) into `outputs/clay/` to keep the same URL. The rollback HTML is 1,204,105 bytes with SHA-256 `3aba5aa74194ad7812cd5524ff594ebf66a8144772e31b0a404649fea3e5f37a`. Run `node src/build.mjs` from this branch to restore C11. Web addresses and different file URLs can have separate browser storage. Reimport each saved JSON if needed.

## When the Boats Come In · 22 December 2026

[Play C10](outputs/clay-c10/Porto%20Miao.html) · [15 harbour postcards](work/qa-clay-c10/Postcards.html) · [Repeat the checks](docs/DEVELOPMENT.md#repeat-the-port-checks) · [N95 results](docs/DEVELOPMENT.md#c10-performance-on-the-n95)

**First trip** · Tap the clock or press **T**, choose **Morning**, then **Pause → Visit port**. Walk forwards to the cart beside the bell. Tap **Ride the Sardine Express** or press **E**. Leave the camera alone to watch the bends or drag to take over. Stay in the basket all the way to Ines. Board again during the stop for a ride back. **Hop off** or **Jump** works on either journey. The other way home runs through the arch marked *Mercato*. Find the dotted cart route on the Streets map.

**After the delivery** · Try **Go to square**, set **Noon** and greet Sofia on the terrace. Look for the chalkboard and Bea’s plate. A completed outward trip earns a personal greeting during the same day’s lunch. The delivery also runs without a rider. Look for Pip around the morning landing, Luna by the cork in late morning and Sunny at the café in the afternoon. At sunset approach the net by yourself and give Fig a moment to show you where he sleeps. Bring a friend another day to share the blanket.

| Stage | Git commit | What changed |
| --- | --- | --- |
| C10.0 | `7adfa39` | Cull scenery in small groups, index collisions, share a single outdoor walking grid and record long frame intervals. |
| C10.1 | `6dc1ef4` | Connect the western inlet, four cottages, market arch, net climb and roof paths. Update maps and both Visit port controls. |
| C10.2 | `81bec1a` | Add the fishing fleet, landing, wicker basket, shoal and rooftop blanket. Open shutters and hang washing by time of day. |
| C10.3 | `3281086` | Run the cart, animate the wheels and porter, find safe jumps off the cart and bring the catch to the market and café. |
| C10.4 | `180be09` | Give the cats four visits of their own. Add the residents’ walks, shared activities and gulls. |
| C10.5 | `a630933` | Animate Nico’s tools, roll the orange, change the lunch board, add sounds and tune the cart camera. |
| C10.6 | `bc08ee6` | Clear the flowered bend after a phone rotation and repeat the offline walks against one identified build. |
| C10.7 | `58358cd` | Check the original coastline and both automatic runs, then build the separate harbour album. |
| C10.8 | `82a94ca` | Test 1,903 times to jump off the cart. Curve the leap around the porter, turn along the lane to clear Miso’s head and check compact touch controls. |
| C10.9 | `eec0685`, `3ffb088` | Check the port with simulated phone cutouts, steer around the cats on the timed walk and compare individual N95 runs offline. |
| C10.10 | `2e393a7` | Keep the sunset portrait clear, leave space at the café door, frame both cats on the way out and clear flowers from the lens. This build supplies the two C10 HTML files. |

**Build** · A clean archive of `2e393a7` reproduced both **1,204,105-byte** HTML files offline. SHA-256 is `3aba5aa74194ad7812cd5524ff594ebf66a8144772e31b0a404649fea3e5f37a`. The game gained 44,357 bytes over C9. Keep the gallery, captures, reports and clean checkout under `work/` separate from the game. The public page, release files and regular 4.4 build remain unchanged.

**Checks** · All 85 offline browser checks passed. These include eight same-file upgrades, six rollbacks and returns, two mid-ride cat switches, two café doorway walks with Luna and phone controls in both orientations with simulated cutouts. Phone testing used Chrome emulation, with physical iPhone and Safari performance unmeasured.

**Reference machine** · [Compare the N95 runs](work/qa-clay-c10/Performance.html). In 160 minutes on Auto every one-minute lap averaged above 30 fps. The port averaged 46.40 fps in Smooth, then 45.90 and 45.42 in Stop motion. Most port frames rendered at 1003 × 598 inside a 1280 × 764 window. The longest of 26 intervals above 100.1 ms was 199.8 ms in the town Stop motion walk. The 435.8 ms hitch in the [earlier build](work/qa-clay-c10/1ebbe4c3c2/Port-performance.html) did not recur. Keep Auto and Smooth as the defaults.

**Saves** · Continue using the same browser profile and the same file URL. Edition 4, all three slots, the `porto-miao-clay-c5` storage key and the device settings are unchanged. Each new day, reload and switch of cat clears the temporary ride credit and orange encounter. The scheduled catch is reconstructed from the clock. The new sleeping spots leave both existing homes intact.

**Rollback** · [The C9 copy](outputs/clay-c9/Porto%20Miao.html) corresponds to `35e21c3`. Close the game and copy both files from `outputs/clay-c9/` over the files in `outputs/clay/`. Open the original path again. To return to C10 run `node src/build.mjs` on this source. A new file location or another browser can have separate storage. Use **Your cats & saves → Save file** for each cat before moving to another location or device.

## Paws in the Sand · 14 December 2026

[Play C9](outputs/clay-c9/Porto%20Miao.html) · [Twelve postcards](work/qa-clay-c9/Postcards.html) · [Checks and measurements](docs/DEVELOPMENT.md#c9-performance-on-the-n95)

**Getting there** · From the square, head through Windmill Park. Take the steps beside the wooden sign with a starfish. For a shortcut choose **Pause → Visit beach** or **T → Visit beach**. This places Miso at the top of the steps facing the sea. Try **Test the water** at the foam, follow the huts past the sandcastle to the blue boat, dip a paw in the pools and walk north along the boardwalk. The east gate leads back into town. The entire route is outdoors and open all day. The cats stay in the shallows.

**Things to try** · Arrive at the park entrance alone in the morning. When Sunny is nearby, look for an offer to lead the way. The invitation is optional and does not recruit a companion. Arrive with a friend to nap together on a striped towel or under the boat. Try prowling towards a gull, meowing at a crab, batting a bucket and uncovering the five shells. The strand on the boat fills as you go. Tap the clock for the count. Try **Hold clock** before a long search.

| Stage | Source | What changed |
| --- | --- | --- |
| C9.0 | `46f8702` | Joined the beach to the park and quay. Added the tide, sand slope, footsteps on uneven ground, map and new route. |
| C9.1 and C9.2 | `2be3dfe` | Set out the huts, pool rocks, parasols, fishing gear and shelter. Added tracks, splashes, slower sprints on dry sand and local surf. |
| C9.3 | `e38da82` | Added beach actions, shell garland, water reactions, gulls, crabs and shared rests. |
| C9.4 | `3b474b9` | Added Sunny’s invitation, visits from the cats, morning net repairs, sandcastle builders, afternoon gelato, evening walks and lights. |
| C9.5 | `4e38561` | Prepared materials before the first visit, tuned portraits, kept the hull solid, made room on occupied towels and fixed missed taps after movement. |
| C9.5 checks | `35e21c3` | Updated the editor title and suspended beach sound during edits. This is the source for the two C9 HTML files. |

**Build** · A fresh offline install and rebuild from `35e21c3` gave two identical files of 1,159,748 bytes. SHA-256 is `da9aabb8c298da1baa91f9bf97c2b93373c510b26808191182b643b033def380`. The album is a separate local viewer. Its captures stay outside the game and Git.

**Checks** · The simulation, 15 release files, both playable pages, 68 browser runs and the offline postcard album passed. Tests covered the continuous loop on keyboard and a touch stick, activities, a companion round trip, the five finds and the next-day reset. The suite used disposable profiles for upgrades from C5, C5.1, C6, C7, C7.8, C8 and C8.1. It rolled back and returned to C9 with two intact slots on the last five builds.

**Performance** · At 1280 × 764 on the N95, Auto averaged 47.07 fps in Smooth and 43.07 in Stop motion over five minutes each on the beach. The 30-minute town runs averaged 43.28 fps in Smooth, then 36.56 and 38.11 in Stop motion. A severe slowdown affected the end of the first long Stop motion run and the start of its repeat. The longest gap was 1.69 seconds. The next five-minute launch averaged 33.09 fps with a 249.8 ms maximum frame time. The cause is unresolved. Keep Auto and Smooth as the defaults. See the [timing notes](docs/DEVELOPMENT.md#c9-performance-on-the-n95) for frame times, internal sizes and sampling limits. Chrome emulated the iPhone controls and layout. Safari and the physical phone remain untested.

**Rollback** · The [C8.1 backup](outputs/clay-c81/Porto%20Miao.html) matches source `fdf6f24`, with the C8.1 notes at `4dafd91`. Close the game. Copy both files from `outputs/clay-c81/` over the ones in `outputs/clay/`. Keep the same file name, path and browser profile to continue a cat’s story. Use **Your cats & saves → Save file** for each cat before switching locations, profiles or devices. The Workshop, focus and animation settings are local to the device. To return to C9, copy the pair in `outputs/clay-c9/` to the original location.

## Earlier experiment · C8.1 · The Lemon Grove · 14 December 2026

Open [the C8.1 copy](outputs/clay-c81/Porto%20Miao.html) to revisit these changes. From **Pause → Go to square**, walk back towards the windmill. Turn towards the tree between the cypresses in Windmill Park. Compare it with the grove on the east side. On Sunset Terrace, walk up the ten steps. Follow the waterfront west past the fish crates, look for **Take a catnap** by the bench, then walk out to **Watch the fish**.

[Compare C8 with C8.1](work/qa-clay-c81/Compare.html) shows the four reported locations in the actual games. Use **Foliage** on desktop for the closest side-by-side view of the tree. The phone images use Chrome touch emulation. The comparison and the captured images are local review files outside the game and Git.

**Source** · `fdf6f24` builds softly modelled trees with visible fruit, turned cypresses, wildflowers, wound rope and rounded edges on the terrace, furniture, cargo and piers. The bench beside the west cargo stack moved 1.06 units along the quay. Its collision and nap prompt moved with it. The original stair heights, walkable pier regions, trunk collisions and save format remain in place. For version history, the C8.1 lighting row below was a development step within C8. The Lemon Grove follows the finished C8.

**Build** · A clean offline rebuild from the source archive matched both playable files. Each has 1,107,102 bytes and SHA-256 `6f36bd61e64ed00310b3811a3b1e765ed8d6a703e20d5d270d96f953d1c849a3`. See [development notes](docs/DEVELOPMENT.md) for tests, performance and repeatable comparison captures.

**N95 and touch** · Auto at 1280 × 764 averaged 33.28 fps on the five-minute outdoor walk against 34.07 fps for C8. Windmill Park was the slowest section at 27.53 fps. The two 30-minute runs of the usual route averaged 28.99 fps in Smooth and 28.76 in Stop motion, with the 1157 × 691 drawing buffer and full effects available throughout. [Results and commands](docs/DEVELOPMENT.md#outdoor-walk-on-the-n95) cover both circuits. The bench nap and the fish interaction passed with keyboard and emulated touch. Physical iPhone Safari play remains untested.

**Verification** · The simulation, 15 archived release files, both HTML files, 38 browser regression runs and 13 comparison pairs passed. Two filled slots survived the same-file upgrade from C8, a rollback to C8 and a return to C8.1. Test profiles are disposable.

**Rollback** · To return to [C8](outputs/clay-c8/Porto%20Miao.html), close the game and copy both files from `outputs/clay-c8/` into `outputs/clay/`. Open the original path in the same browser profile. C8 source and documentation are preserved at `6291a85`. For a different path, profile or device use **Your cats & saves → Save file** for each cat before moving. The Workshop, focus and animation settings stay on the original device.

## Earlier experiment · C8 · The Handcrafted Piazza

Open [C8](outputs/clay-c8/Porto%20Miao.html) to revisit the earlier build. Choose **Pause → Go to square** to start beside the lemon box. Choose **T → Sunset**, **B → Sit**, then **V**. On touch use **Clock → Sunset**, **Actions → Sit**, then **Sitting → Face camera**. Wait about four seconds for the petal. Watch the ears, eyes and blink. Use **V** again, **R** or **Follow view** to return. A standing cat still gets a close-up. **N** or **Pause → Stop motion** holds poses at 12 per second. Smooth and Auto remain the defaults.

The [offline comparison](work/qa-clay-c8/Compare.html) includes the reference, matched C7.8 and C8 views, eight stages, the gallery and a pair of six-second performances. The original art, screenshots, frames and the generated comparison stay out of the game and Git. The game renders the new composition in 3D. Luna, café customers and the boat move and can be elsewhere when you visit. The day 34 test save includes the named seat, all five friends and all collectibles.

| Stage | Local checkpoint | Main change |
| --- | --- | --- |
| C8.0 | `4c6efb6` | Cull hidden scenery behind solid walls and simplify distant props and cats |
| C8.1 | `47c23a3` | Rose sunset fill, paw and pot contacts, awning shade and folded box shadows |
| C8.2 | `dbbffa2` | Five patterns of relief, smoother faces and turned pottery |
| C8.3 | `6bc12e5` | Pinched buds, cupped petals, folded leaves and open trellises |
| C8.4 | `423a0c0` | Hanging lights, lantern, café sign and seated portrait |
| C8.5 | `abf95cb` | Settled shoulders and toes, eyes, smile, whiskers and a falling petal |
| C8.6 | `e1a8144` | Cloud banks, layered headlands, sailboat, gulls and raised wave crests |
| C8.7 | `9a62e5e` | Reframe the lantern and harbour, preserve the climb with a companion |
| C8 tuning | `7fada5f` | Eliminate live width measurements of moving labels and refine phone framing |
| C8 touch | `6b7e02a` | Protect controls, menus and the creator from device cutouts and the home indicator |
| C8 final | `0599d37` | Fade the moon and its reflection in after the solar disc sets |

**Build verification** · Both files are 1,099,101 bytes with SHA-256 `1e26e0c56c7e078235aef803cb73aa863b6e278e5ee270840844acb8bf4e6b41`. A clean archive of `src/` plus the locked packages installed from the local npm cache produced exactly the same bytes. The simulation tests, 15 archived release files, both game files, 37 browser checks and the offline viewer passed. See [C8 measurements](docs/DEVELOPMENT.md#c8-measurements-and-verification) for the four sustained N95 runs and phone test limits.

**N95 results** · Auto in a 1280 × 764 window averaged 29.10 fps in Smooth and 29.08 in Stop motion, up from 17.17 and 16.73 in C7.8. Both C8 passes kept a 1157 × 691 drawing buffer, full effects at all 180 checks and about 29 fps through the final five minutes. The longest intervals were 216.4 ms and 233.3 ms, both in the opening minute. Touch input, rotation, safe areas and menus passed in Chrome emulation. A physical iPhone and Safari were not tested.

**Rollback** · Close the game. Copy both files from `outputs/clay-c78/` back into `outputs/clay/` to keep the same URL and browser storage. The [C7.8 build](outputs/clay-c78/Porto%20Miao.html) is preserved from `ec1037a`. The same-file tests cover upgrades from C5, C5.1, C6, C7 and C7.8 and a return trip through C6, C7 and C7.8. No edition 4 save conversion is required. Back up a cat with **Your cats & saves → Save file** before moving it between file locations.

## Earlier experiment · C7 · The Puppet Workshop

The archived [C7.8 game](outputs/clay-c78/Porto%20Miao.html) predates the seated C8 camera. Use **Auto** for the N95. For the reference view choose **T → Sunset**, **B → Sit**, then drag slightly up and left. Choose **High** to inspect fine detail.

**N** or **Pause → Stop motion** toggles held expressions for cats, people and wildlife. Smooth is the default. The pose clock can skip a missed exposure without slowing game time. Walking, jumping, controls and the camera use continuous updates. The same switch works in Eco and applies to the next creator preview. The separate key `porto-miao-clay-animation-1` stores `smooth` or `stop`. The edition 4 book, Workshop and focus keys stay unchanged.

[Compare C6 and the original C7](work/qa-clay-c7/Compare.html). **In motion** contains two six-second performances from the WebGL canvas. These use a fixed clock for comparison. Tap the **1×** button to cycle through half speed and quarter speed, or drag the slider for individual frames. See [the walking test](docs/DEVELOPMENT.md#thirty-minute-n95-results) for real-time performance.

| Stage | Local checkpoint | Main change |
| --- | --- | --- |
| C7.0 | `e863800` | Matched walking circuit, distant meshes and simpler sun casters |
| C7.1 | `7a47225` | Inlaid eyes, pressed muzzle, ears, grounded paws and raised tail |
| C7.2 | `34fb865` | Fingerprints, rubbed edges and tinted creases |
| C7.3 | `5806249` | Rolled box flaps, paving, flowers, windows and terrace |
| C7.4 | `e8f8ee9` | Five neighbours and three café guests, gestures, clothing and hands |
| C7.5 | `bc92b40` | Sunset pigment, amber glass, reflected light and softer focus |
| C7.6 | `d33819e` | Optional 12-pose timing, controls, preview and save isolation |
| C7.7 | `5c9bb2c` | Auto reuses compiled shaders, with final scarf, flower and touch adjustments |
| C7.8 | `c68d8d1` | Coordinated paw, whiskers and head in Wash, with stripes on Marco's shirt surface |

**C7.8 archive** — both C7.8 HTML files are 1,087,543 bytes with SHA-256 `b936122eccadb3a76b2e40b0edc5921033fc49242e11b7f7b27b8b33b451d4bb`. The title and file location are unchanged. Choose **B → Wash** in either animation mode. At sunset, look for Marco at the far terrace table in a coral and cream shirt. The [test notes](docs/DEVELOPMENT.md#c7-wash-and-shirt-fixes) cover the two fixes. Existing saves need no conversion.

To undo these two fixes, close the game and copy both files from **outputs/clay-c7/** into **outputs/clay/**. Keep the same file name and browser profile. The [original C7](outputs/clay-c7/Porto%20Miao.html) is preserved at `52583b8`.

Both original C7 game files are 1,085,675 bytes with SHA-256 `adf6d6ce3d2c1fc8481754a3fd5b5172790718f8306f466acc9b3c25487b16bd`. A clean build reproduced them exactly. All 29 browser checks passed, including upgrade tests from C5, C5.1 and C6. Two populated slots survived a return to C6 and back to C7. Physical touchscreen performance still needs a device test.

See [C7 measurements](docs/DEVELOPMENT.md#c7-measurements-and-verification) for the matched 30-minute walks on the N95. C6 averaged 16.58 fps, C7 Smooth 17.17 fps and C7 Stop motion 17.43 fps in a 1280 × 764 window. All three finished in Eco. The longest C6 interval was 1,766.7 ms. Both C7 runs stayed below 184 ms per frame. Expect lower frame rates on the roofs and at the harbour.

To return to C6, close the game and restore both HTML files from **outputs/clay-c6/** to **outputs/clay/** to keep the same URL. C6 source is available at `452b464`. Its two HTML files have SHA-256 `0078b7d27287e70399512a7e7232647ce6be87d775efecb0c6ec6505a73178e2`. Keep the supplied art and the review files outside the game and source repository.

## Earlier art experiment · C6 · The Miniature Set

The local C6 backup is [outputs/clay-c6/Porto Miao.html](outputs/clay-c6/Porto%20Miao.html). Try **T → Sunset**, **B → Sit**, a small drag up and left, then a little zoom out. Use **High** to see the full detail. At rest, **Pause → Soft focus** toggles background blur. On Eco the view stays sharp. **L** opens the Clay Workshop. **Done** or **L** keeps your edit. **Esc** or **×** cancels. **Reset** previews Handmade. Existing custom finishes survive this upgrade.

The local [review file](work/qa-clay-c6/Compare.html) contains six matched C5.1 and C6 scenes, a focus comparison and a Soft versus Pressed comparison. **Six stages** isolates the successive art passes. **Gallery** includes the supplied concept as a separate reference alongside actual views from C6. The review file and game run independently. The reference is absent from the game and repository.

For rollback, use the HTML copies in **outputs/clay-c51/** (source `4ca31ee`) or **outputs/clay-c5/** (`64b738b`). The regular 4.4 build in **outputs/** is unchanged. Keep the same clay game URL and browser to resume a story. See [development and checks](docs/DEVELOPMENT.md) for reproducible commands and hashes.

| Step | Included |
| --- | --- |
| C1 | A repeatable height field for thumbprints and mottled clay, mapped in each object's own coordinates. |
| C2 | Sculpted coat markings, rounded features, glazed eyes, toe pads and whiskers on the shared cat model, including the creator. |
| C3 | Tumbled paving in Piazza del Sole, lemon crates, vines, blossoms, fountain details, thicker pennants and café awnings. |
| C4 | Rose and gold sunsets, warmer windows and lamps, and a depth pass for contact shadows on High and when Auto has headroom. |
| C5 | Tactile creator, HUD, menu surfaces, keys and touch buttons. |
| C5.1 | Stronger relief, 14 material profiles, waxy edges, cupped flowers, moving street and paw shadows, and six live controls. |

### The Miniature Set · local checkpoints

| Step | Source | What to look for |
| --- | --- | --- |
| C6.1 | `72bfedc` | Miso’s seated silhouette, paws, raised tabby stripes, eyes, muzzle and whiskers |
| C6.2 | `40cf5d6` | Pressed and smoothed clay, the folded LIMONI box, applied lettering and lemon |
| C6.3 | `b811bab` | Shaped paving, shutters, terracotta tiles, awning, fountain, flowerpots, yarn and the café’s personalised seat |
| C6.4 | `2baf8f6` | Low light, ear glow, sky fill, ground contacts and night colours |
| C6.5 | `4ee6269` | Sculpted clouds, sails, hulls, gulls, sea relief and the far shore |
| C6.6 | `6ace75c` | Optional soft focus on distant scenery, responsive to motion, camera position and a nearby friend |

The playtest build also includes `26ad93d`. It reduces hidden shading, steps down resolution before falling back to Eco, and keeps the café lights clear of the window-seat camera. Inspect **Gallery → Piazza** and **Gallery → Window seat** in the review file for the late-game scenes. These were captured with a disposable edition 4 save imported through the game.

The whole town is playable. The most detailed remodelling is in the piazza and along the harbour. The wider town shares the surface shaders and lighting, with many earlier models intact. Animation still runs continuously. The experiment introduces no new story, save schema or release number.

**Reference machine** · Use the fanless Intel N95 mini PC with Intel UHD Graphics for Porto Miao performance comparisons. See [the comparison method](docs/DEVELOPMENT.md#reference-machine) for matching graphics settings and checking sustained play.

The verified 1,068,839-byte C6 HTML was rebuilt from the committed source. With hardware acceleration on Intel UHD, the median Auto interval was 33.3 ms at 800 × 500 and 50.0 ms at both 1280 × 764 and 1920 × 1080. Auto used smaller internal buffers at the two larger sizes. C6 can pause on its first automatic switch to Eco. C7 now reuses the scene programs for this transition. SwiftShader took 1.78 seconds per frame in the short check and is too slow for play. See [C6 measurements](docs/DEVELOPMENT.md#c6-measurements-and-verification) for the conditions.

Review the final art direction, mobile frame times, input and graphics settings on real hardware before considering a merge or publication. The stepped animation experiment was subsequently approved for C7.

Porto Miao is a playable, single-player, third-person 3D cat simulator. The player creates a cat and explores a sunny Mediterranean island town. Keep the colourful cartoon style, the low camera, expressive cat movement and the freedom to wander without a timer or penalties. The player should be able to open one HTML file and play offline.

## Pick up the project

The repository root contains this handover, README.md and the active src/ tree. Read [development and rollback](docs/DEVELOPMENT.md) before editing. The first local Git snapshot records the unchanged Nine Lives source and archived releases. Local main is tagged v4.3.0. Foundations is preserved at v4.0.1.

Use src/ for all changes. Build from that directory to regenerate outputs/clay/. Existing local players should keep using the same file path and browser profile. A clean checkout also includes a playable copy under releases/v4.3-cats-about-town/.

## Move player progress separately

**Player saves stay in the browser.** A different file path, browser profile or preview address can show an empty game.

1. Open the original v4.0 game where your progress is visible. Press **Esc → Your cats & saves**. Select a cat, then choose **Save file**. Repeat for every occupied slot. Each JSON file holds one cat and its story.
2. Open the new copy. If the creator appears, enter town first. Open **Esc → Your cats & saves → Import file**. The game fills an empty slot. When all three are occupied it offers to replace the active cat. Keep the original backups.
3. Switch to the imported cat, reload and check its name, day, friends, fish, feathers and homes. Returning to the square without a companion is expected.

## Build and run

From the extracted project root on Windows PowerShell, use Node.js and npm. The handover was checked with Node.js 24.21.0 and npm 11.19.0.

```powershell
Set-Location src
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

On macOS or Linux, use `cd src` and `npm` in place of `npm.cmd`. The first installation requires access to the npm registry. The archive excludes `node_modules`. The optional preview serves the built game at [127.0.0.1:48716](http://127.0.0.1:48716/). Rebuild and refresh after edits. Stop the preview with **Ctrl+C**.

The lockfile pins Three.js 0.180.0, esbuild 0.25.11 and Fredoka and Nunito 5.3.1. `build.mjs` bundles JavaScript, fonts and licence notices into the HTML. Scenery and characters are generated in code. Sound uses Web Audio. No backend or external asset host is needed during play.

## What is already playable

| Release | Features carried forward |
| --- | --- |
| 1 · Classic | Town square, market, harbour, lemon grove, windmill, five cats, objects and 12 golden fish |
| 2 · Rooftop Friends | 18 connected roofs, eight trellises, 12 marked leaps, six beams, six feather rugs, companions, friendship activities and a rooftop home |
| 3 · Summer Days | Day and night, five residents with schedules, café meals, Sofia’s adoption story and a second home |
| 4 · Nine Lives | Live 3D creator with nine presets, independent eye colours, custom names, articulated movement, actions, prowl, zoomies, four scratching posts, three save slots and JSON backups |
| 4.1 · Through the Café Door | One playable café, furniture, basket and window naps, indoor camera and companions |
| 4.2 · Curious Paws | More space for friends, expressive turns and idle attention, scent interactions, two delivery boxes and a loose café spoon |
| 4.3 · Cats About Town | Five daily routines, shared meeting places, greetings, a journal timetable and friends who return to their own plans |
| 4.4 · Life in the Piazza | Changing resident duties, café customers, pigeons and evening fireflies |
| Clay C9 · Paws in the Sand | Cala dei Limoni, two entrances, sand and surf, wildlife, beach activities, shared naps and eight scheduled visitors |
| Clay C10 · When the Boats Come In | A working fishing quarter, four more roofs, the Sardine Express, shared naps, market and café deliveries, and four new encounters with familiar cats |

Caffè Sole opens from the blue paw door. The other buildings remain closed. The shallow surf marks the limit of the new beach.

## Where to change things

| Work | Start in `src/` |
| --- | --- |
| Movement, interaction, camera | `game.js` owns state `S`. Follow `frame()` → `advance()` → `physics()` → `player()`. See `interact()`, `S.action`, `view()` and `hud()`. |
| Menus, input, sound | `ui.js` and `index.html`. Most menus pause world simulation. The creator renders its own scene. |
| Clay Workshop | `clay-settings.js` defines Soft, Handmade and Pressed. `workshop.js` manages preview, compare, keep and cancel. `clay.css` covers the overlay and responsive controls. |
| Surface and light | `materials.js` generates five relief fields. `clay.js` applies the height derivatives, tint and cavity data. `imprint.js` bakes in rubbed edges and crease colours. `mould.js` builds props. `motion.js` batches moving scenery, `cast.js` projects street shadows and `finish.js` adds ambient occlusion. |
| Beach terrain and set | `shore.js` defines the boundary, two gates, toy locations, heights and waves. `beach.js` builds the sand and surf. `lido.js` and `shoreline.js` place the huts, promenades, boats and pools. |
| Beach activities | `beach-play.js` handles context prompts, water reactions, poses, camera framing and cancellation. `sand-toys.js` keeps outing state. `tracks.js` handles prints, puffs and splashes. |
| Beach life | `beach-day.js` schedules visitors using the shared people in `residents.js`. `routines.js` handles cat plans and Sunny’s invitation. `shore-wildlife.js` handles gulls and crabs. |
| Set details | `sculpt.js` makes pressed blocks, rolled shapes and turned profiles. `lettering.js` makes the raised letters. `set-pieces.js` supplies the canopy, café sign, roof tiles and yarn. `harbour.js` builds boats, cloud banks and gull wings. |
| Fishing quarter | `quayside.js` defines the outline, `borgo.js` models the streets, `port-props.js` builds the fleet and play spots, and `roofs.js` connects the net, beams and rooftop paths. |
| Catch and town life | `express.js` and `fish-cart.js` handle delivery and lunch. `promenade.js` walks the residents, `greengrocer.js` rolls the orange, `breeze.js` moves shutters and laundry, and `soundscape.js` times nearby sounds. |
| Landscape and harbour | `orchard.js` makes the trees and gardens. `sculpt.js` and `mould.js` make the reusable rounded sections. `world.js` places stairs and crates, `coast.js` builds the piers and `village.js` makes the seats and parasols. See `check-scenery.mjs` for geometry checks. |
| Focus and portrait | `focus.js` frames seated cats, calculates the clear range and saves the switch. `finish.js` uses the colour and depth buffers from the current frame. `ui.js` adds the Pause controls. |
| Stop motion | `animation.js` handles the preference and calculates pose times. `game.js`, `cats.js`, `residents.js`, `wildlife.js` and `studio.js` keep the world moving between poses. |
| Cat art and animation | `cats.js` supplies the shared model. `faces.js` builds the pressed features. `petal.js` owns the brief ear, gaze and blink response. `looks.js` validates appearances and draws portraits. `maker.js` and `studio.js` run the editor and 3D preview. |
| Town and collisions | `engine.js` handles rendering, batching, visibility, floors and collision. `distance.js` manages wall visibility, simpler silhouettes and shared instance buffers. `world.js` places objects. `village.js`, `coast.js` and `roofs.js` build the surroundings and routes. Add both collision and interaction data where needed. |
| Town life | `summer.js` handles the clock and lighting. `neighbours.js` manages resident schedules and adoption. `puppets.js` builds clothing, faces and gestures. `residents.js` animates people. `friends.js` manages cat relationships and following. |
| Persistence | `saves.js` handles slots and backups. `friends.js` owns `restore()` and `serialize()`. `neighbours.js` owns `loadTown()` and `saveTown()`. Check `restoreCat()` in `game.js` when switching profiles. |

### Save compatibility

- C9 keeps edition 4, the existing clay book and all item IDs. Shells, the garland and sand toys reset at the next day, on reload or when a cat is loaded. They persist through the walk back to town and a return on the same day. The beach adds no permanent collectible or save field.

- `porto-miao-clay-animation-1` defaults to smooth. Keep pose timing out of physics, movement, timers and saved stories.
- `porto-miao-clay-focus-1` stores the soft focus choice independently. Missing or unavailable storage defaults to on. Eco bypasses focus without discarding the choice. No story migration is required.
- The Clay Workshop writes six visual preferences to `porto-miao-clay-workshop-1` only on acceptance. Invalid values fall back to defaults or the nearest allowed step. If storage fails, the edit still works during the session. Keep these preferences out of `serialize()` and single-cat JSON exports.
- The experiment continues to save stories under `porto-miao-clay-c5`. If there is no clay book and the same origin exposes `porto-miao-nine-lives-4`, it can seed from that standard book. File URLs may have separate storage. Each book holds an edition, active slot index and three slots. The importer accepts single-cat JSON backups marked `game: "Porto Miao"` and `edition: 4`.
- If no usable v4 book exists, the game checks `porto-miao-neighbours-3`, `porto-miao-rooftops-2` and `porto-miao-summer-1` in that order. It preserves the old keys.
- Existing saves use numeric IDs. Fish are 0–11, feathers and rooftop homes 0–5, and cat friends 1–5. Preserve their order or migrate IDs explicitly. `bond` tracks Sofia. `bonds` tracks cat friendships.
- Add new persistent fields to both loading and saving, supply defaults for older saves, and test switching slots, older data and JSON round trips. Changing the edition also needs a plan for importing earlier backups.

## Verification and remaining checks

For C9, repeat the simulation, [beach checks](docs/DEVELOPMENT.md#repeat-the-cove-checks), the [offline browser suite](docs/DEVELOPMENT.md#browser-regression-suite) and three N95 walking routes. The browser tests cover seven upgrades and five rollbacks from C6 through C8.1. Try the seated sunset portrait with focus on and off and in both animation modes. Walk away mid-petal, turn the camera, return, then climb the left trellis and come back down with a companion. Check the controls and frame pacing on a physical iPhone before a mobile release decision.

### Original Nine Lives archive

The handover source matched all 22 files in the v4.0 source archive. In a separate working copy, the automated suite passed and a rebuild using the existing installed dependencies reproduced both HTML files byte for byte. Each is 961,048 bytes. A subsequent isolated rebuild reproduced the release hash. An offline Chrome test entered town, moved Miso and downloaded a JSON backup. Importing it via the browser file input filled slot two and both slots survived reload.

**SHA-256 for the original v4.0 HTML**

```text
7125CE101A9F3BF63E3670E86D62B42D27931383B4AA70CFBC285058B7B282AA
```

`check.mjs` covers approximate street reachability, roof traversal, friendships, 1,440 sky samples, resident schedules, adoption, both homes, nine starting looks, 13 animation states per cat and save round trips. It stubs the renderer. The v4.0 Chrome preview was also checked for character creation, slot switching, reload, actions, camera, scratching, companion interaction and narrow layouts.

**Still worth testing** · Physical touchscreen input, mobile graphics performance and native file pickers. Desktop Chrome on Intel UHD, screen-size emulation and JSON round trips cover only parts of those workflows.

### Five-minute play check after changes

1. Create a cat with different eye colours. Use **K** to edit it. Check the portrait and a resident’s greeting.
2. Use **WASD**, **Space**, **C**, **F**, **B**, **V** and **R**. Check movement, a charged pounce, a pose and camera recovery near a wall.
3. Greet Luna with **E**, bat a ball, climb a trellis and nap on a rooftop rug. Check **J** for friendship progress.
4. Meet Sofia, eat, nap on the striped cushion, then skip to the next morning with **T**. Check that adoption keeps the rooftop home.
5. Visit the beach. Move after a wave, tap the shell prompt once after using the stick and check the count in Town life. Rest with a companion under the blue boat. Walk out through the east gate.
6. Switch cats, reload and verify that progress stays separate. Use a disposable test slot for backup and reset checks.

## 4.4 · Life in the Piazza

The original 4.4 build is on **feature/life-in-the-piazza**. The stable game and source are at v4.3.0. To play with an existing save, use the original outputs/Porto Miao.html path and browser profile. The storage keys, format, resident IDs and adoption steps remain unchanged.

- **neighbours.js** keeps five residents on their original working hours. Duties change the stops where they linger and the jobs they perform. A normal shift change keeps their position. Loading a save or skipping the clock starts them at the appropriate stop. Keep the path indices in sync with the duty tables.
- **piazza.js** handles three customers and twelve scheduled visits. Bea approaches from the south and Marco from the harbour. Celia approaches the far chair from the café door. They are temporary visitors and have no saved friendship IDs. Keep the near chair free for the player. The Town life panel in ui.js shows service and current duties.
- **residents.js** shares instanced body parts between the street and café scenes. Cull figures outside the camera view or directly between the camera and cat. When changing the table layout, check the approach, foot rails, spoon, and cup and hand positions.
- **wildlife.js** owns the landing places, pecking, walks, staggered takeoffs, moving shadows and night lights. The flock uses active physics time and the existing cat attention system. The player can prowl closer. Nearby meows also trigger takeoff. The positions and visits are transient.

Run the 4.4 checks in docs/DEVELOPMENT.md. For visual checks, start at 16:30, meow, walk to the terrace, enter the café, look left and wave to Celia with a meow. Bat the spoon, return to the square, choose Night, then Morning. Check the changing residents, customers and wildlife.

## 4.3 · Cats About Town

Released on 12 December 2026. Local **v4.3.0** preserves the approved game and source under releases/v4.3-cats-about-town/. The tested source is commit 56bd00c on **feature/cats-about-town**. [Pages commit 422c65f](https://github.com/TheBlueSonic-Coder/miso/commit/422c65f8cfa1c69732b41b125d5bf39d4f4edd7a) publishes the same game and the player guide. The previous approved game and its matching source are archived under releases/v4.2-curious-paws/ and tagged v4.2.0. Public hosting is separate.

Each cat has six stops in routines.js, indexed by the existing cat ID. The last wraps through midnight. Loading a slot or skipping time places independent cats according to the saved hour, with a proximity check on skips. During play they walk to each stop, even while the player is in the café. The town map shows actual positions. **J → Around town** uses the same schedule for the current activity and next destination.

streets.js builds a walking grid for the street and a separate one for café exits. The grids use the level geometry after construction. A change of destination triggers a route search. Turn points are joined into straight stretches, then engine.js checks each step against the actual colliders. Keep new destinations on clear ground and exercise new furniture and pier crossings with check.mjs.

The companion timer uses active physics seconds. Tune warningAt and quietLimit in routines.js together. At 150 seconds the buddy card offers another walk. At 180 seconds the cat leaves for the current stop. A meow in earshot, nuzzle, nearby slow blink or wave, shared activities and the Stay together button restart it. Menus and hidden tabs suspend the simulation. Naps, hiding, climbing and elevated positions suspend the walk timer. Skips do not count elapsed town hours. Manual dismissal on a roof keeps the friend there until both the roof and destination are away from the player.

The saved clock and bond levels still determine the story. Paths, greetings, active companions and quiet time are temporary. The save key, format and export version are unchanged. Test instructions and the previous build measurements are in docs/DEVELOPMENT.md.

## 4.2 · Curious Paws

Approved locally and archived at **v4.2.0**. The original playtest commit is on **feature/curious-paws**.

The follow-distance change addresses a friend standing nose-to-tail in the café. In friends.js the walking trail is 3.12 units behind the leader with a lateral offset on clear level ground. The normal stationary target is 2.48 units, within the 2.73 nuzzle range. Check climbs, beams and leaps before changing this. Naps have their own closer placements.

curiosity.js owns the boxes, scents, spoon motion and attention selection. game.js handles state transitions. cats.js animates the body, head, ears and tail. The spoon resets on café entry. Hiding and prop position are temporary. No save fields were added. Test with the two café browser runs in docs/DEVELOPMENT.md and the full simulation suite.

## 4.1 · Through the Café Door

Use cafe.js for the room layout and portal positions, salon.js for scenery, and game.js for scene switches, movement, prompts and the camera. The room is built once on first entry on a disconnected collision island. Its static batches live in their own scene. The main cat, companion, their shadows and the aiming rings transfer between scenes. The map pins indoor cats to the exterior door. The windows show a stylised coastal illustration. Time, resident schedules and independent cat routines advance while outdoor scenery animation pauses.

Both indoor rests are optional and independent of Sofia’s adoption steps. Keep the outdoor bowl and cushion. Saves remain edition 4 and do not persist room position or a walking companion. Existing cats resume in the square. No save migration was needed.

Follow the new README walkthrough alone and with Luna. Verify the return to the piazza, the basket and bench share space with Luna, and the camera stays clear near walls. Run the browser checks described in docs/DEVELOPMENT.md. Check real touch devices and hardware performance before drawing conclusions about mobile play. The approved game went live at [GitHub Pages](https://thebluesonic-coder.github.io/miso/) with public commit 95f5d6f.

## 4.0.1 · Foundations

Local tag v4.0.1 retains the v4.0 game and adds save recovery tests, archive validation and a repeatable offline Chrome benchmark. See docs/DEVELOPMENT.md. Public Pages remains a separate release checkout.
