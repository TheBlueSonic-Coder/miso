# Developing Porto Miao

## Clay Edition C5.1 · Local experiment

Use **experiment/clay-piazza**. The base is **feature/life-in-the-piazza** at 98b6c23. Local main holds v4.3.0. The build and preview on this branch use outputs/clay/. To compare, open the normal 4.4 build in outputs/ or check out the base branch with a clean tree and rebuild there. Do not replace either normal file with the experiment.

C5.1 builds directly over the local C5 game path so the browser can keep using its existing stories. The saved C5 files under `outputs/clay-c5/` have the original C5 checksum below. For a local rollback, copy the matching C5 HTML back to the original location with the game closed. The source snapshot is `64b738b`. Keep the 4.4 outputs and release archives separate. The clay branch has no deployment step.

Rebuild before testing. The commands below assume the locked dependencies are installed in src and tests. Use the project root.

~~~powershell
npm.cmd test --prefix src
npm.cmd run build --prefix src
node tests/verify.mjs
node tests/cafe.mjs --workshop --native
node tests/cafe.mjs --workshop --touch --native
node tests/cafe.mjs --clay --native
node tests/cafe.mjs --piazza --native
node tests/cafe.mjs --routines --native
node tests/cafe.mjs --curious --native
node tests/cafe.mjs --native
node tests/offline.mjs --native --trace
node tests/graphics.mjs --native --wide
node tests/offline.mjs
~~~

The browser checks use isolated, offline Chrome profiles. `--native` lets Chrome choose its graphics backend. Without it, game tests request SwiftShader. The benchmark reports the actual renderer in `tests/graphics.mjs`. Where the original local C5 HTML exists, also run `node tests/upgrade.mjs --native`. An alternate C5 path can be supplied as a positional argument. This check creates a temporary file, starts two C5 slots with different progress, replaces the game at that exact URL with C5.1, reloads, and checks both stories, invalid settings, an Eco slot and a blocked preference write.

The workshop test changes each dial from minimum to maximum at a fixed clock time and measures the WebGL image separately from the HUD. It also walks through the café door with the panel open on Eco and checks relief, sunlight and warmth inside. It covers keyboard stepping, both tabs, presets, undo, comparison, save, reload, walking and cancellation. The touch run exercises the pause button, slider, minimisation, jump and six viewport sizes from 320 × 568 to 768 × 1024, including short landscape screens.

The clay run visits the creator, the initial square, a sunset wave and seated pose, each quality setting and portrait orientation. It checks for graphics errors and verifies that the regular save key stays untouched. The offline test also seeds an isolated disposable browser with standard progress and compares its original bytes after saving in Clay Edition. The simulation checks deterministic surface generation, repeated coat editing without accumulating displacement, and which book wins when both are present.

The piazza run checks the afternoon visitors, the indoor reply to a meow, closing time, morning duties and the phone layout. Use the optional PORTO_SHOTS environment variable to save screenshots. Inspect pigeon flights, the terrace, Celia, the evening lights and the journal. The simulation runs a day at 20 steps per second, covering all 25 duties and 12 visits, terrace clearance, reachable chairs, greetings in both scenes, seven birds, takeoff, landing, prowling and unchanged saves.

The routines run checks the journal, a paused menu and clock skip, the 150-second warning, tapping Stay together, meowing, nuzzling, automatic farewell, re-invitation and an indoor exit. It checks the view beside the flower wall and the journal at phone width. The curious run checks both boxes, sniffing, following on the street and inside the café, and the pastry case. The café run checks the round trip, the spoon and Celia’s reaction, slot import and recall. Keyboard, mouse and touch emulation run in an isolated Chrome profile. The browser checks use a controlled clock for movement. The offline benchmark uses the normal clock. Use a physical device for hardware and touch performance.

The simulation walks all 30 scheduled legs against the built town, checks overnight plans, encounters and wake-ups, and exercises return paths from the café. It also checks that departures skirt a stationary player on open ground, that the warning appears only once per walk and that a roof or jump suspends quiet time. Use the game clock for daily plans and active play seconds for the warning and farewell. Keep path and timer fields out of saved stories.

The simulation suite checks all five companions at four movement speeds and at rest, the nuzzle threshold, turn clearance, both boxes, attention priority and spoon bounces at three time steps. The nominal following distance is measured along the trail. Sideways movement on open ground increases the straight-line distance, and corners and obstacles can reduce it. Check the window seat and rooftop rugs separately because their closer shared nap positions are intentional.

## Recreate the comparison

The local viewer at **work/qa-clay-c51/Compare.html** embeds the original PNG frames and its font. It works offline with mouse, touch or keyboard. The **Finishes** tab compares Soft and Pressed at the same instant in C5.1. All other pairs compare C5 with Handmade in C5.1. This viewer stays outside the playable HTML.

~~~powershell
foreach ($version in @('original','current')) {
    if ($version -eq 'original') {
        $env:PORTO_GAME = '../outputs/clay-c5/Porto Miao.html'
    } else {
        $env:PORTO_GAME = '../outputs/clay/Porto Miao.html'
    }
    $env:PORTO_SHOTS = "work/qa-clay-c51/$version"
    foreach ($route in @('--clay','--curious','--piazza')) {
        node tests/cafe.mjs $route --native --study
        if ($LASTEXITCODE) { throw "Failed $version $route" }
    }
}
Remove-Item Env:PORTO_GAME, Env:PORTO_SHOTS
node tests/compare.mjs work/qa-clay-c51/original work/qa-clay-c51/current work/qa-clay-c51/Compare.html
~~~

## Rendering and performance

The build embeds clay.css and the renderer generates a seamless 512 × 512 RGBA texture once. Both the model shader and the interface use this field. New geometry has its own seed, independent of the town's random sequence. Keep wall and interaction positions in the existing world modules.

The red and green channels contain height gradients. Blue carries pigment variation and alpha stores local depressions. The shader perturbs surface normals, adds directional sheen and approximates warm transmission through thin clay. The fine ridges change reflected light. They do not displace the silhouette or cast separate geometric shadows. Coat markings and cupped petals have their own geometry.

Each material profile specifies texture scale, relief, polish and transmission. Fixed instances keep a four-component attribute tied to their original transform as the camera culls them. Animated parts sample in local coordinates. In `motion.js`, register opaque scenery under `moving` before `prepareMotion()`. Preserve ancestor visibility, particularly for fish and feathers. The current shader replacement targets Three r180’s PCFSoft branch. Re-run the shader tests and inspect rendered samples when upgrading Three.

The cached sun map updates each half-hour of game time and on scene or shadow resolution changes. High requests 4096 × 4096. Auto uses 3072 × 3072 above a million drawing-buffer pixels, otherwise 2048 × 2048. Eco uses 2048 × 2048. The device texture limit applies in every case. During a refresh, `visibility()` packs visible instances first and keeps off-camera transforms at the end. Shadow callbacks temporarily include all casters for depth only. Keep the same visible count for the colour pass before and after a refresh. At street level, soft projections follow animated joints on cats and residents. The extra contact underneath each paw follows the foot height, stage and supporting surface.

High and the initial Auto path use a colour and depth target. The final pass reconstructs positions for short contact shadows. Eco releases the target, draws directly, and samples a single projection of the clay field. Auto first limits resolution under load. A sustained median above 65 ms over 16 sampled game frames selects the lighter path for this session. High overrides that decision. A slow software renderer can therefore sample both paths during the 28-frame Auto check. Benchmark a fixed quality setting separately for a like-for-like GPU comparison.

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
