# Developing Porto Miao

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
