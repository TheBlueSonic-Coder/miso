# Developing Porto Miao

## Clay Edition C6 · The Miniature Set · 13 December 2026

The art experiment is local to `experiment/clay-piazza`. Its base is the 4.4 playtest on `feature/life-in-the-piazza` at `98b6c23`. Local main holds v4.3.0. There is no deployment step on the clay branch. See [the handover](../HANDOVER.md) for the six source checkpoints.

The build and preview use outputs/clay/. C6 reuses the same clay HTML location and edition 4 book as C5 and C5.1. Keep this path and the same browser profile. Each cat can also be exported as JSON. No save migration is necessary.

For a local rollback, close the game and copy both files from `outputs/clay-c51/` into `outputs/clay/`. Their SHA-256 is recorded below. The C5.1 sources are at `4ca31ee`. The C5 backup is in `outputs/clay-c5/` with source at `64b738b`. Generated HTML and QA files are local. Keep the regular 4.4 files directly under outputs/ and release archives separate from the experiment.

Rebuild before testing. The commands below assume the locked dependencies are installed in src and tests. Use the project root.

~~~powershell
npm.cmd test --prefix src
npm.cmd run build --prefix src
node tests/verify.mjs
node tests/cafe.mjs --workshop --native
node tests/cafe.mjs --workshop --touch --native
node tests/cafe.mjs --clay --native
node tests/cafe.mjs --clay --native --sculpt
node tests/cafe.mjs --clay --native --focus
node tests/cafe.mjs --clay --native --budget
node tests/cafe.mjs --clay --native --homecoming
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

The browser checks use isolated, offline Chrome profiles. `--native` lets Chrome choose its graphics backend. Without it, game tests request SwiftShader. The benchmark reports the actual renderer in `tests/graphics.mjs`. With both earlier clay games available, run `node tests/upgrade.mjs --native` for C5.1 and `node tests/upgrade.mjs --native "outputs/clay-c5/Porto Miao.html"` for C5. Each check creates a disposable copy at a stable file URL, starts two slots with different progress, replaces that temporary HTML with C6, then compares both stories. It checks existing and corrupted preferences, an Eco slot and a blocked storage write.

The workshop test changes each dial from minimum to maximum at a fixed clock time and measures the WebGL image separately from the HUD. It also walks through the café door with the panel open on Eco and checks relief, sunlight and warmth inside. It covers keyboard stepping, both tabs, presets, undo, comparison, save, reload, walking and cancellation. The touch run exercises the pause button, focus toggle, slider, minimisation, jump and six viewport sizes from 320 × 568 to 768 × 1024, including short landscape screens.

The focus check compares actual WebGL pixels in front of and behind the focus plane, with the overlay excluded. It then switches quality, reloads, walks, toggles the effect and simulates a blocked preference write. The separate Auto test feeds in slow frames, checks both reductions and verifies the switch to Eco, the Pause explanation and the High override. The homecoming test imports a late-game cat with the same name as the starter, checks the collection counters, visits the adopted window seat and switches back to the original slot.

The clay run visits the creator, the initial square, a sunset wave and seated pose, each quality setting and portrait orientation. It checks for graphics errors and verifies that the regular save key stays untouched. The offline test also seeds an isolated disposable browser with standard progress and compares its original bytes after saving in Clay Edition. The simulation checks deterministic surface generation, repeated coat editing without accumulating displacement, and which book wins when both are present.

The piazza run checks the afternoon visitors, the indoor reply to a meow, closing time, morning duties and the phone layout. Use the optional PORTO_SHOTS environment variable to save screenshots. Inspect pigeon flights, the terrace, Celia, the evening lights and the journal. The simulation runs a day at 20 steps per second, covering all 25 duties and 12 visits, terrace clearance, reachable chairs, greetings in both scenes, seven birds, takeoff, landing, prowling and unchanged saves.

The routines run checks the journal, a paused menu and clock skip, the 150-second warning, tapping Stay together, meowing, nuzzling, automatic farewell, re-invitation and an indoor exit. It checks the view beside the flower wall and the journal at phone width. The curious run checks both boxes, sniffing, following on the street and inside the café, and the pastry case. The café run checks the round trip, the spoon and Celia’s reaction, slot import and recall. Keyboard, mouse and touch emulation run in an isolated Chrome profile. The browser checks use a controlled clock for movement. The offline benchmark uses the normal clock. Use a physical device for hardware and touch performance.

The simulation walks all 30 scheduled legs against the built town, checks overnight plans, encounters and wake-ups, and exercises return paths from the café. It also checks that departures skirt a stationary player on open ground, that the warning appears only once per walk and that a roof or jump suspends quiet time. Use the game clock for daily plans and active play seconds for the warning and farewell. Keep path and timer fields out of saved stories.

The simulation suite checks all five companions at four movement speeds and at rest, the nuzzle threshold, turn clearance, both boxes, attention priority and spoon bounces at three time steps. The nominal following distance is measured along the trail. Sideways movement on open ground increases the straight-line distance, and corners and obstacles can reduce it. Check the window seat and rooftop rugs separately because their closer shared nap positions are intentional.

## Recreate the C6 comparison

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

The build embeds clay.css and the renderer generates a seamless 512 × 512 RGBA texture once. Both the model shader and the interface use this field. New geometry has its own seed, independent of the town's random sequence. Keep wall and interaction positions in the existing world modules.

The red and green channels contain height gradients. Blue carries pigment variation and alpha stores local depressions. The shader perturbs surface normals, adds directional sheen and approximates warm transmission through thin clay. The fine ridges change reflected light. They do not displace the silhouette or cast separate geometric shadows. Coat markings and cupped petals have their own geometry.

Each material profile specifies texture scale, relief, polish and transmission. Fixed instances keep a four-component attribute tied to their original transform as the camera culls them. Animated parts sample in local coordinates. In `motion.js`, register opaque scenery under `moving` before `prepareMotion()`. Preserve ancestor visibility, particularly for fish and feathers. The current shader replacement targets Three r180’s PCFSoft branch. Re-run the shader tests and inspect rendered samples when upgrading Three.

The cached sun map updates each half-hour of game time and on scene or shadow resolution changes. High requests 4096 × 4096. Auto uses 3072 × 3072 above a million drawing-buffer pixels, otherwise 2048 × 2048. Eco uses 2048 × 2048. The device texture limit applies in every case. During a refresh, `visibility()` packs visible instances first and keeps off-camera transforms at the end. Shadow callbacks temporarily include all casters for depth only. Keep the same visible count for the colour pass before and after a refresh. At street level, soft projections follow animated joints on cats and residents. The extra contact underneath each paw follows the foot height, stage and supporting surface.

High and the initial Auto path use a colour and depth target. The final pass reconstructs positions for short contact shadows and optional background blur. Eco releases the target, draws directly and samples a single projection of the clay field.

Auto uses 16-frame samples. Above 39 ms the drawing budget can fall from 2.27 million pixels through 1.49 million, 1.05 million and 800,000. Above 65 ms on a large display it tries 800,000 directly. Above 56 ms at 640,000–849,999 pixels it tries 601,000 with full lighting. If the median still exceeds 65 ms below 640,000 pixels it uses Eco. Auto excludes the first five frames after a reduction while the new buffers settle. A median above 160 ms goes straight to Eco. High overrides this decision. The Pause menu explains when Auto has selected Eco. Auto never changes the stored focus preference.

Keep the opaque cat batches ahead of the town. Draw stones before grout, grout before the wider pavement, and the island foundation last among those surfaces. This lets the GPU skip lighting on concealed surfaces. Water and sky come after them. The shadow map still covers the whole town.

Place hanging lights in an `overheadGroup`. Its shared sightline state lets the bulbs and glow sprites disappear and return on the same frame. Run `drawLights()` after `visibility()` so it sees the current camera. The camera eases down near the window seat to keep the nameplate clear of the interaction prompt.

The C6 field includes thumb impressions and short smoothing strokes. In `sculpt.js` continuous profiles create physical silhouettes, and `lettering.js` combines the strokes for each sign into one raised mesh. `harbour.js` and `coast.js` share the waterfront shapes with the rest of the world. Keep their random sequences independent of story state and preserve the existing number of layout samples.

The optional focus effect uses the existing depth target. `focus.js` sets the clear distance from the head and torso in camera space and extends it for a nearby visible companion. The six background samples in `finish.js` reject nearer surfaces. Focus eases in gradually when standing still and clears for movement, jumps, prowling, climbing and high roofs. The indoor effect is gentler. Eco bypasses the entire pass. The switch in Pause uses `porto-miao-clay-focus-1` and defaults to on. Story exports and Workshop presets remain independent.

## Reference machine

As of 13 December 2026 the project’s reference machine is the fanless Intel N95 mini PC with Intel UHD Graphics. Use hardware-accelerated Chrome and Auto for the main play comparison. The C6 measurements below give a starting point for this machine. They describe short stationary samples and do not establish a minimum supported frame rate.

Compare builds at the same window size, camera position, time of day and save state. Report the internal drawing resolution and active effects alongside median and 95th-percentile frame times. Auto can trade resolution for speed. For sustained performance, repeat the same walking route and compare the opening and closing minutes. Keep fixed-camera rendering costs, software rendering and physical touchscreen results separate.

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

The public miso repository is a separate three-file deployment history. Use the publishing checkout in work/pages-publish for approved releases only. Never push the development main branch to that remote.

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
