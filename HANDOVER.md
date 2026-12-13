# Porto Miao · Development handover

**Clay Edition C5.1 · The Clay Workshop** · Local experiment on `experiment/clay-piazza` based on the 4.4 playtest at `98b6c23`. Local main and the published release remain at 4.3.

## Art experiment

Open **outputs/clay/Porto Miao.html** at the existing C5 location. Press **T → Sunset**, then **B → Sit**. Press **L** or open **Clay Workshop** from Pause. Try the three finishes, drag a dial and tap **Before** to compare. **Done** or **L** saves the new look for this browser. **Esc** or **×** discards it. The panel can be minimised while exploring.

The local comparison is **work/qa-clay-c51/Compare.html**. Five pairs use the same camera, clock and controls in C5 and C5.1. A sixth compares Soft with Pressed. The C5 rollback HTML is in **outputs/clay-c5/** and its source is at `64b738b`. The regular 4.4 build in **outputs/** is unchanged. Keep the game’s existing file path to continue a story. See [development and checks](docs/DEVELOPMENT.md) for hashes and test commands.

| Step | Included |
| --- | --- |
| C1 | A repeatable height field for thumbprints and mottled clay, mapped in each object's own coordinates. |
| C2 | Sculpted coat markings, rounded features, glazed eyes, toe pads and whiskers on the shared cat model, including the creator. |
| C3 | Tumbled paving in Piazza del Sole, lemon crates, vines, blossoms, fountain details, thicker pennants and café awnings. |
| C4 | Rose and gold sunsets, warmer windows and lamps, and a depth pass for contact shadows on High and when Auto has headroom. |
| C5 | Tactile creator, HUD, menu surfaces, keys and touch buttons. |
| C5.1 | Stronger relief, 14 material profiles, waxy edges, cupped flowers, moving street and paw shadows, and six live controls. |

The whole town is playable. The detailed remodelling is concentrated in the piazza. The wider town shares the surface shaders and lighting, with many earlier models intact. Animation still runs continuously. The experiment introduces no new story, save schema or release number.

Review the final art direction, mobile frame times, input and graphics settings on real hardware before considering a merge or publication. Keep any work on stepped animation or a wider rebuild separate until agreed.

Porto Miao is a playable, single-player, third-person 3D cat simulator. The player creates a cat and explores a sunny Mediterranean island town. Keep the colourful cartoon style, the low camera, expressive cat movement and the freedom to wander without a timer or penalties. The player should be able to open one HTML file and play offline.

## Pick up the project

The repository root contains this handover, README.md and the active src/ tree. Read [development and rollback](docs/DEVELOPMENT.md) before editing. The first local Git snapshot records the unchanged Nine Lives source and archived releases. Local main is tagged v4.3.0. Foundations is preserved at v4.0.1.

Use src/ for all changes. Build from that directory to regenerate outputs/clay/. Existing local players should keep using the same file path and browser profile. A clean checkout also includes a playable copy under releases/v4.3-cats-about-town/.

## Move player progress separately

The ZIP contains the game and source. **Player saves stay in the browser.** A different file path, browser profile or preview address can show an empty game.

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

Caffè Sole opens from the blue paw door. The other buildings remain closed. The shoreline keeps cats on land.

## Where to change things

| Work | Start in `src/` |
| --- | --- |
| Movement, interaction, camera | `game.js` owns state `S`. Follow `frame()` → `advance()` → `physics()` → `player()`. See `interact()`, `S.action`, `view()` and `hud()`. |
| Menus, input, sound | `ui.js` and `index.html`. Most menus pause world simulation. The creator renders its own scene. |
| Clay Workshop | `clay-settings.js` defines Soft, Handmade and Pressed. `workshop.js` manages preview, compare, keep and cancel. `clay.css` covers the overlay and responsive controls. |
| Surface and light | `clay.js` builds and applies the height derivatives, tint and cavity data. `mould.js` builds props. `motion.js` batches moving scenery, `cast.js` projects street shadows and `finish.js` adds ambient occlusion. |
| Cat art and animation | `cats.js` supplies the shared model. `looks.js` validates appearances and draws portraits. `maker.js` and `studio.js` run the editor and 3D preview. |
| Town and collisions | `engine.js` handles rendering, batching, visibility, floors and collision. `world.js` places objects. `village.js`, `coast.js` and `roofs.js` build the surroundings and routes. Add both collision and interaction data where needed. |
| Town life | `summer.js` handles the clock and lighting. `neighbours.js` manages resident schedules and adoption. `residents.js` animates people. `friends.js` manages cat relationships and following. |
| Persistence | `saves.js` handles slots and backups. `friends.js` owns `restore()` and `serialize()`. `neighbours.js` owns `loadTown()` and `saveTown()`. Check `restoreCat()` in `game.js` when switching profiles. |

### Save compatibility

- The Clay Workshop writes six visual preferences to `porto-miao-clay-workshop-1` only on acceptance. Invalid values fall back to defaults or the nearest allowed step. If storage fails, the edit still works during the session. Keep these preferences out of `serialize()` and single-cat JSON exports.
- The experiment continues to save stories under `porto-miao-clay-c5`. If there is no clay book and the same origin exposes `porto-miao-nine-lives-4`, it can seed from that standard book. File URLs may have separate storage. Each book holds an edition, active slot index and three slots. The importer accepts single-cat JSON backups marked `game: "Porto Miao"` and `edition: 4`.
- If no usable v4 book exists, the game checks `porto-miao-neighbours-3`, `porto-miao-rooftops-2` and `porto-miao-summer-1` in that order. It preserves the old keys.
- Existing saves use numeric IDs. Fish are 0–11, feathers and rooftop homes 0–5, and cat friends 1–5. Preserve their order or migrate IDs explicitly. `bond` tracks Sofia. `bonds` tracks cat friendships.
- Add new persistent fields to both loading and saving, supply defaults for older saves, and test switching slots, older data and JSON round trips. Changing the edition also needs a plan for importing earlier backups.

## Verification and remaining checks

The handover source matched all 22 files in the v4.0 source archive. In a separate working copy, the automated suite passed and a rebuild using the existing installed dependencies reproduced both HTML files byte for byte. Each is 961,048 bytes. A subsequent isolated rebuild reproduced the release hash. An offline Chrome test entered town, moved Miso and downloaded a JSON backup. Importing it via the browser file input filled slot two and both slots survived reload.

**SHA-256 for the original v4.0 HTML**

```text
7125CE101A9F3BF63E3670E86D62B42D27931383B4AA70CFBC285058B7B282AA
```

`check.mjs` covers approximate street reachability, roof traversal, friendships, 1,440 sky samples, resident schedules, adoption, both homes, nine starting looks, 13 animation states per cat and save round trips. It stubs the renderer. The v4.0 Chrome preview was also checked for character creation, slot switching, reload, actions, camera, scratching, companion interaction and narrow layouts.

**Still worth testing** · Physical touchscreen input, hardware performance and the native file picker. Screen-size emulation and JSON round trips cover only parts of those workflows.

### Five-minute play check after changes

1. Create a cat with different eye colours. Use **K** to edit it. Check the portrait and a resident’s greeting.
2. Use **WASD**, **Space**, **C**, **F**, **B**, **V** and **R**. Check movement, a charged pounce, a pose and camera recovery near a wall.
3. Greet Luna with **E**, bat a ball, climb a trellis and nap on a rooftop rug. Check **J** for friendship progress.
4. Meet Sofia, eat, nap on the striped cushion, then skip to the next morning with **T**. Check that adoption keeps the rooftop home.
5. Switch cats, reload and verify that progress stays separate. Use a disposable test slot for backup and reset checks.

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
