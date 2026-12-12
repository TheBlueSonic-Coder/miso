# Porto Miao · Summer Days

Play as Miso, a ginger tabby on a Mediterranean island. The town is one outdoor area with streets, a market, a windmill, a harbour and 18 connected rooftops. Watch the sun set over the harbour, get to know the residents and find a second home at Caffè Sole. Explore at your own pace.

## A day in Porto Miao

Open **Porto Miao.html** in a browser with WebGL 2 enabled. The finished file bundles the game, graphics, fonts and sound code for offline play.

Press **T** or click the clock to see the residents’ hours, your next step with Sofia and the time controls. One day lasts about 12 minutes of active play. Pick Morning, Noon, Sunset or Night to skip forward to the next occurrence. **Hold clock** keeps the current light and opening hours while you explore. **Resume clock** starts time again. Opening menus and switching to a hidden tab pause the game.

### A home for Miso

1. Walk towards the café with the red and white awning to the right of the fountain. Press **E** near Sofia, the café owner in the red apron.
2. Find the blue bowl beside the window and press **E** for a snack. Move to the striped cushion and press **E** again to nap.
3. Return to Sofia on a later game day between 07:00 and 22:00. If it is afternoon or evening, choose **Morning** on the clock for a quick visit the next day.
4. Choose whether to move in with Sofia. You can choose **Maybe later** and come back when you like. If you accept, a heart charm appears on Miso’s scarf and a nameplate on the seat. Use **Caffè Sole** in Town life or the pause menu to return there.

Breakfast refills at 06:00. You do not lose energy or progress for missing a meal. The window seat is outdoors, and adoption leaves your rooftop choice intact.

Select **Find people** in Town life or **People** on the map to locate each neighbour. Greet them with **E** when they are outside. Use **Q** near a neighbour to call out.

| Resident | Find them | Outside |
| --- | --- | --- |
| Sofia | Serving at Caffè Sole | 07:00 – 22:00 |
| Nico | Unloading fish at the west pier | 05:00 – 19:00 |
| Ines | Carrying fruit in Market Lane | 08:00 – 20:00 |
| Aldo | Hanging washing on the west balcony | 08:00 – 18:00 |
| Rosa | Tending the garden in Windmill Park | 06:00 – 21:00 |

### An afternoon with Luna

1. Walk forward and a little to the right to meet Luna, the blue-grey cat near the fountain. Press **E** to greet her. She will join you.
2. Find the striped beach ball to the left of the fountain and press **E** to bat it while Luna is nearby. Check the journal with **J** to see her next wish.
3. Find a flower-covered wooden trellis marked with a paw. There is one on each side of the starting square. Press **E** to climb. Look for teal arrows near a roof edge and press **E** to leap across. You can also walk over wooden beams.
4. Follow a blue feather to a rooftop rug. Press **E** to take a nap with Luna. Best friends give Miso a new scarf colour. Pick any unlocked colour in the journal.

## Controls

| Action | Control |
| --- | --- |
| Move relative to the camera | W, A, S, D |
| Run | Hold Shift while moving |
| Look around | Drag or use arrow keys |
| Centre the camera behind Miso | R |
| Adjust camera distance | Scroll wheel |
| Hop | Tap Space |
| Pounce | Hold Space to crouch, aim with the landing ring and release |
| Greet a cat, climb, leap or use a nearby object | E or click the prompt |
| Meow | Q |
| Say goodbye to a companion | X or the cross on their panel |
| Friendships and scarf colours | J or the paw counter |
| Clock, neighbours and café story | T or the clock |
| Town map | M or the folded map icon |
| Rooftop routes | Feather counter or the rooftop layer of the map |
| Pause and settings | Esc or P |

On a touchscreen, use the stick on the left, swipe the view to look around and tap the action buttons. Push the stick all the way to run. Landscape orientation gives you more room.

The hearts beside Miso show running energy. Slow down to recover. To reach a fish on stacked crates, jump onto the smaller crate first. For the longest assisted leaps, use the marked take-off points. The island boundary keeps Miso on dry land. The interiors of houses are closed.

## Friends and homes

Each cat has a favourite activity. Invite one companion at a time. Friends follow your path across the roofs as well as through town. Press **E** near a companion to nuzzle them and hear a hint. You can invite a different cat at any time. Friendship progress stays with each cat.

| Cat | Favourite activity | Scarf |
| --- | --- | --- |
| Luna | Bat a beach ball | Lagoon |
| Olive | Nap by a bench | Cornflower |
| Pip | Watch fish at the end of a harbour pier | Marigold |
| Fig | Climb a trellis | Bougainvillea |
| Sunny | Pounce on a butterfly near the windmill | Leaf |

When your companion becomes a close friend, share a nap at any rooftop rug to become best friends. The last rooftop rug where Miso slept becomes home. Use **Rooftop home** in the pause menu to visit it, or **Go to square** to return to the starting point. You can collect 12 golden fish and six rooftop feathers in any order.

## Saved games

The game saves the day, time, clock setting, neighbours, adoption progress, fish, feathers, cat friendships, the chosen scarf, homes, graphics and sound settings in browser storage when available. Each session starts in the square. Invite a companion again to pick up where you left off. **New game** asks before resetting progress in this edition. The pause menu includes Eco and High graphics settings.

On the first run, Summer Days imports a Rooftop Friends save when available. Otherwise it looks for the original Porto Miao save and starts previously greeted cats as friends. Both earlier save slots stay separate. Use the same browser profile and keep the file in the same location for the best chance of carrying progress over. Browser storage can differ between individual local files, private sessions and web addresses.

## Building from source

Extract the ZIP and open a terminal in its folder. Use Node.js 22 or 24 and npm. On Windows PowerShell, run the following commands.

```powershell
Set-Location src
npm.cmd ci
npm.cmd test
npm.cmd run build
```

On macOS or Linux use `cd src`, then `npm ci`, `npm test` and `npm run build`. Installation needs access to the npm registry. The build writes identical **outputs/Porto Miao.html** and **outputs/index.html** files alongside the src folder. Rebuilding replaces that generated HTML. Edit the files in src to make lasting changes.

For an optional local preview from src, run `npm run preview` and open http://127.0.0.1:48716/ in a browser. Stop the server with Ctrl+C. The server exposes only the built game at the root path. The preview and a directly opened file use separate browser storage.

## Where to edit

| File | What it controls |
| --- | --- |
| summer.js | Clock, sky, sea, lighting and shadows |
| neighbours.js | Working hours, resident paths, meals, Sofia’s story and save validation |
| residents.js | Animated neighbours, laundry, café window and fishing crates |
| game.js | Player movement, jumping, camera, cat behaviours, collecting, object interactions and progress |
| cats.js | Cat models, coats, walking, ears, expressions and tail motion |
| friends.js | Companion movement, personalities, friendship milestones and save validation |
| roofs.js | Trellises, beams, marked jumps, rugs and feather locations |
| world.js | Town layout, cats, collectibles, fountain, garden, pier and windmill |
| village.js | Architecture, plants, market stalls, café tables and props |
| coast.js | Sky, sea, shoreline, boats, birds and paving |
| engine.js | Rendering, lighting, visibility and collision helpers |
| ui.js and index.html | Map, sound, input, menus and HUD |
| check.mjs | Town routes, rooftop traversal, companion movement, friendship milestones and save tests |
| build.mjs | Single-file bundling and licence inclusion |

The tests search a grid of walkable surfaces to approximate street access and use the movement code on stairs, beams and rugs. They check the roof network, traverse the marked climbs and leaps in both directions with a companion, and exercise all five friendship progressions and save migration. They also check 1,440 samples of the sky, the residents’ walking routes and schedules, breakfast, adoption and saving both homes. Graphics are stubbed during these checks. Play in a browser to review camera angles, animations and free jumps.

## Credits

Three.js is distributed under the MIT licence. Fredoka and Nunito are bundled through Fontsource under the SIL Open Font License. The build embeds those notices in the HTML. All scenery and characters are constructed in code.
