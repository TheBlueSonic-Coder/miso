# Developing Porto Miao

## 4.4 · Life in the Piazza playtest

Develop on **feature/life-in-the-piazza**. Local main holds the approved game and source at **v4.3.0**. The published version is 4.3. Rebuild before testing. The commands below assume the locked dependencies are installed in src and tests.

~~~powershell
npm.cmd test --prefix src
npm.cmd run build --prefix src
node tests/verify.mjs
node tests/cafe.mjs --piazza
node tests/cafe.mjs --routines
node tests/cafe.mjs --curious
node tests/cafe.mjs
node tests/offline.mjs
~~~

The piazza run checks the afternoon visitors, the indoor reply to a meow, closing time, morning duties and the phone layout. Use the optional PORTO_SHOTS environment variable to save screenshots. Inspect pigeon flights, the terrace, Celia, the evening lights and the journal. The simulation runs a day at 20 steps per second, covering all 25 duties and 12 visits, terrace clearance, reachable chairs, greetings in both scenes, seven birds, takeoff, landing, prowling and unchanged saves.

The routines run checks the journal, a paused menu and clock skip, the 150-second warning, tapping Stay together, meowing, nuzzling, automatic farewell, re-invitation and an indoor exit. It checks the view beside the flower wall and the journal at phone width. The curious run checks both boxes, sniffing, following on the street and inside the café, and the pastry case. The café run checks the round trip, the spoon and Celia’s reaction, slot import and recall. Keyboard, mouse and touch emulation run in an isolated Chrome profile. The browser checks use a controlled clock for movement. The offline benchmark uses the normal clock. Use a physical device for hardware and touch performance.

The simulation walks all 30 scheduled legs against the built town, checks overnight plans, encounters and wake-ups, and exercises return paths from the café. It also checks that departures skirt a stationary player on open ground, that the warning appears only once per walk and that a roof or jump suspends quiet time. Use the game clock for daily plans and active play seconds for the warning and farewell. Keep path and timer fields out of saved stories.

The simulation suite checks all five companions at four movement speeds and at rest, the nuzzle threshold, turn clearance, both boxes, attention priority and spoon bounces at three time steps. The nominal following distance is measured along the trail. Sideways movement on open ground increases the straight-line distance, and corners and obstacles can reduce it. Check the window seat and rooftop rugs separately because their closer shared nap positions are intentional.

## 4.4 playtest measurements

The 1,006,311-byte HTML passed the full simulation, all four browser routes and the offline creation, export, import and reload checks. Both output files have SHA-256 `72efa7bed591be2b17beec73e5d17193a250ea343889598506e57ce58e7288ad`. Chrome 159.0.8154.58 at 800 × 500 with Auto and SwiftShader recorded a 733.4 ms median frame, 833.3 ms p95, 437 median draws and 289,070 median triangles at spawn. Compared with 4.3 the file grew by 15,030 bytes, with two fewer draws and 8,510 more triangles in this view. Short software samples vary. Performance on physical phones and hardware GPUs remains unmeasured.

## Working tree

- Edit src/ only for game code. The dependency lockfile and the regression suite (check.mjs) live alongside the modules.
- The build replaces outputs/Porto Miao.html and outputs/index.html. Both are disposable builds. Keep the same path and browser profile for continuing a local story.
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
Get-FileHash 'outputs/Porto Miao.html', 'outputs/index.html'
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
