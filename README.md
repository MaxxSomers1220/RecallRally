# Ellery's Recall Rally

A self-contained academic-team practice game with Quick Recall, Written warm-up,
the Rescue Rigby adventure, customizable heroes, and a local learning journal.

## Explore Panther Academy

Tap a building or its sign to enter. Tap a path to walk, or hold the arrow
keys or WASD. Release to stop. Try the star over the water in each courtyard.

The bottom row stays in place as you walk. **Quick travel** opens all nine
school activities. **Store**, **Neon Moon** and **My House** work from either
courtyard. Tap the **Workshops** map to explore the second courtyard, then
use the castle gate in the same spot to come back.

Select your portrait to customize your hero. The book opens My learning.
Settings contains sound, adventure backups, instructions and the classic menu.
You can also bookmark `#classic` to start in that menu. Both views use the
same active player, progress and game controls.

The camera follows the hero over a textured WebGL diorama with a small orbit.
The entrances and paths still work without WebGL. Reduced motion disables the
camera movement and ambient animation and makes tap travel immediate.

Run `node scripts/build-standalone.cjs` and `node scripts/build-hosted.cjs`
to regenerate both versions. Run `node tests/academy-courtyard.test.cjs` for
the geometry and routes. With Playwright and Chromium installed, run
`node tests/academy-courtyard-browser.test.cjs` for the hosted desktop and
offline phone journeys. Set `CHROMIUM_PATH` if needed.

## Starlight Market and My House

Tap the red **Store** awning on the bottom row to enter Starlight Market.
Tap a destination or use the arrow keys or WASD to walk around the fountain
with your equipped pet. Enter a shop to try its wares for free. Select
**All shops** for the original catalog. Press Escape or use the back button
to return to the village, then **Academy** to return to the courtyard.

The coin counter sits beside the hero’s energy meter. A correct answer earns
1 coin in Quick Recall (including team play), Written Practice, Rescue Rigby,
Science Lab, The Librarian, the plant and cell quizzes and flight quizzes.
Team answers credit the active player and stay out of the solo learning journal.

Finish a practice round, experiment, Librarian run, guardian duel, flight
school course or a plant, cell or gravity assist quiz for 10 more coins.
A duel that earns a seal still pays one completion bonus. Ending a practice
round early keeps the answer coins and skips the bonus. Worked examples
and ungraded exploration remain free.

In a specialty shop, tap hearts to add favorites to your **Dream Book**.
Choose **Pin goal** to track one wish. The original catalog's heart saves and
pins in one tap. Unpinning keeps the favorite. No coins are reserved.
Tap the picture by the courtyard wallet to visit the item. The Quick
Recall and Written Practice results show the coins earned and offer a trip
to the store or another round. A wish never appears on a question.

In the Dream Book, filter favorites by category, view purchase history under
**Treasures** and mix owned and wished-for pieces with **+ Design**.
**Looks** shows Neon Moon Nights, Briar Hollow, Sugarplum Stage and Ocean
Explorers. Previewing a collection leaves the personal design and house alone.

In **All shops**, use **Affordable**, **Wished** or **Owned** to browse. Check the subtraction
before you confirm. Select **Equip now** for wearable items or **Place now**
to decorate. Sprout's first **Take Sprout home** visit includes a welcome
by the lamp. The **Owned** filter lets you switch or remove hero accessories.

Dream Builders offers the Treehouse, Observatory, Ocean hall and Cloud palace.
A purchased room appears as a new tab in **My House** and a doorway in the
yard. Move house furniture and art there with **Decorate**.
In **My House**, visit the house, yard, garden or garage. Tap the floor to
walk or choose an object to interact. Try the lamps at night, a reading
chair with Pixel, or a ride in a parked car. Roses and sunflowers grow extra
blossoms over three completed rounds and never wilt. **Keepsakes** shows the
active adventure's seals and your own flight quiz and recovery souvenirs.

Open **Decorate** for your things. Select a piece and tap the floor or wall,
drag a piece or use the arrow keys. **Undo** reverses the last placement,
move or removal during that visit. **Put away** keeps your item. Switch to
**Explore** to put the tray away. **Moon Nights** previews all four pieces
together in a staged room. Try each individually in your furnished room.

A 5-, 10- or 15-question practice round at 80% accuracy earns 14, 18 or 22
coins including the completion bonus. From zero, with no other spending,
these are the completed rounds needed to afford each piece on its own.

| Neon Moon Nights piece | Coins | 5 questions | 10 questions | 15 questions |
| --- | ---: | ---: | ---: | ---: |
| Crescent rug | 6 | 1 | 1 | 1 |
| Planet lamp | 18 | 2 | 1 | 1 |
| Charging bed | 28 | 2 | 2 | 2 |
| Star projector | 54 | 4 | 3 | 3 |

Balances, wishes, purchases and home details are saved per player in this browser,
separately from adventure and learning backups. If local storage is
unavailable, the store shows a warning and works for the current visit.
On first load the active player receives the browser’s old Space Coins
once, including 5 for each previously earned flight quiz and 3 for each
previously recovered satellite.

Run `node tests/academy-wallet.test.cjs` for storage and purchase checks.
After the hosted build, run `node tests/academy-store-browser.test.cjs`
with Playwright for rewards, touch controls, furnishing and player changes.
Run `node tests/starlight-market-browser.test.cjs` to exercise the nine shops,
free trials, Dream Book, room unlocks, save isolation and phone layouts.
Set `MARKET_REPORT` to an existing directory to capture screenshots.

## Fly from Neon Moon

Take Suncrest from Panther Academy to the Neon Moon courtyard. Tap a building
or its sign to walk there. You can also use the arrow keys or WASD. The three
star signs mark the Power Relay, Comms Tower and Habitat Hub. Visit each
station to restore it, or pick a destination from **Missions**.

Choose **Moonwalk** to explore the original landing deck. Walk left or right
and press Space to jump into power stars. Choose **Courtyard** to return to
the plaza. Both views share the three repairs for the duration of your visit.

Choose **Flight Base** in the courtyard and board the Kestrel in the hangar.
In the cockpit, **Vostok 1** follows one orbit and shows Gagarin and the
capsule landing separately. Try **Apollo 11** for a Pacific splashdown or
**Sputnik 1** for a satellite that burns up.

To return to Panther Academy, tap **Fly home** or walk down the central
ramp to Suncrest. In Moonwalk, walk left to the ship. The hero boards
automatically. Choose **Skip flight** to go straight to the academy.

Pause, replay or drag the flight timeline to study a particular moment. With
reduced motion enabled, each sequence opens on a still frame. Choose **Play**
to watch from the beginning. The scenes compress time and exaggerate sizes
and distances for visibility.

Collect the satellite at the last stop for 3 coins. Choose **Fly again**
at the first stop on the path, or launch another mission, to collect again.
Each launch pays once. Replaying the landing or opening the same stop in
the Atlas keeps the cargo aboard. The counter and souvenir shelf track the
nine different missions, even when a pilot repeats a favorite.
Each correct flight quiz answer earns 1 coin, including on a replay.
Both rewards go directly into the courtyard wallet. Run
`node tests/suncrest-browser.test.cjs` after building the hosted version to
check all nine flights with Playwright.

## Gravity Assist Workshop

Tap **Gravity Assist** in the Neon Moon courtyard. In Moonwalk, walk right
past the Flight Base and choose **Enter** at the observatory. Professor
Fizzwick introduces gravity assists with a model of the Solar System.
Use **Next** to see how a moving planet can speed up or slow down your
ship, or choose **Fly Kestrel** to go straight to flight school.

Try a boost at Jupiter, a slowdown at Saturn and a precision pass at
Neptune. Drag the Kestrel left or right to aim, or choose **Pass behind**
or **Pass ahead** and adjust **Flyby distance**. Arrow keys move the focused
slider. Aim the dotted line through the gold gate and choose **Launch**.
The two speed readings compare the approach and departure far from the
planet, relative to the Sun. A miss gives a hint. Replaying and replanning
cost nothing. Gates are tracked during this workshop visit. With reduced
motion on, launching shows the completed trajectory immediately.

Choose **Quiz** during the briefing or simulator to try three questions with
Fizzwick. A miss gives a hint. A correct answer pays immediately, even if
you leave before finishing. A new quiz can earn the full reward again.

| Flight school activity | Coins |
|---|---:|
| See all three briefing pages | 3 |
| Answer three quiz questions and finish | 3 + 10 |
| Clear the Jupiter, Saturn and Neptune gates | 3 each + 10 for all three |
| Visit every chapter in an Atlas tour | 3 per spacecraft |
| Compare both directions in the Flyby lab | 3 |

Completing each activity once earns **47 coins**. Replaying a flight
animation, repeating a gate or reopening a completed tour in the same
visit keeps the original reward. Leave for Moon Base and return to start
a new visit. With reduced motion, the stills count for both lab passes.

The three flight gates are independent simulations. Each uses an idealized
hyperbolic pass with a moving planet. The flight path and the preview use the same
calculation. The planet moves to the right, the Kestrel approaches from
below and the engines stay off. The closer settings produce a stronger
turn. The planets and ship are enlarged for visibility.

Choose **Atlas tour** to follow Professor Fizzwick through the Solar Atlas
with Voyager 2, Voyager 1 or New Horizons.
Pause, choose a chapter or scrub the timeline. The gold arc traces a
planet’s orbit to the future meeting point. Drag or use the arrow keys
to rotate the map. Pinch or scroll to zoom.

In **Flyby lab**, try passing behind Jupiter, then ahead. Compare each
probe’s speed relative to the Sun. The lab models an unpowered hyperbolic
flyby with Jupiter moving at a constant velocity over the short encounter.

The tour animates the Atlas’s NASA/JPL samples through the final encounters
and uses approximate planetary orbits. Purple paths illustrate later travel.
The Voyagers reach the heliopause in 2012 and 2018. New Horizons is still
inside it at the end of its tour in January 2025. The Atlas compresses
distances and time and enlarges planets and spacecraft.

Run `node tests/workshop-embedding.test.cjs` and, after the hosted build,
`node tests/gravity-workshop-browser.test.cjs` to check the workshop.

## Explore Rescue Rigby

Choose **Rescue Rigby** at the academy. Follow the glowing pawprints, tap
a stretch of open road to walk there, or choose a building to meet its
guardian. Each new seal clears the mist and raises the next bridge. Select
Rigby’s portrait for a glimpse of the rescue or tap the distant castle in
the moonstone to bring it into view. The journal holds the route list,
rematches, practice record, question bank, pace, audio and instructions.

Each victory over the Moonstone Keeper plays a short film. Watch the last
key open the gate, Rigby race across the terrace and your own hero greet
him. Pause or drag the timeline to revisit a moment. Choose **Skip film**
or press Escape to go straight to victory. Reduced motion shows three
still illustrations.

Choose **Watch Rigby’s escape again** on the victory screen to replay the
film as often as you like. Replays leave coins and progress unchanged.
A full **Rematch** earns the usual answer coins and a single duel bonus.
Your ten seals, souvenirs and adventure stay intact.

Drag or use the arrow keys to pan. Use Q and E to rotate, pinch or scroll
to zoom, or use the on-screen controls. The compass or Home key restores
the whole map. The crosshair finds your hero. The classic menu still
offers the chapter maps with the same saves and progression.

The landscape uses a local bundle of Three.js r180 under the MIT license
in `src/vendor/three.LICENSE.txt`. See `scripts/bundle-quest-engine.cjs`
for regeneration. Neither build needs a package install. A software
renderer draws the same terrain on devices without accelerated WebGL 2.

Run `node tests/quest-landscape.test.cjs` for the geometry and routes.
With Playwright and Chromium installed, serve `dist` on port 3000 and run
`node tests/quest-landscape-browser.test.cjs` to play through the rescue.
Set `QUEST_URL` to test another local server.

## The Alchemist's Science Lab

See [the three-out-of-five outcome review](docs/science-lab-outcomes/REVIEW.md)
for the current result rule, animation checks and validation details.

The **discovery workshop** adds optional predict-and-observe models, three
question trails (Explore, Review, Stretch), a collectible field notebook, clearer
repair steps, and a player-triggered Prism celebration. Each model changes one
condition and cites an existing Science-bank explanation. Model guesses are not
graded and cannot skip questions. Comparing both conditions keeps a field note;
three correct answers out of five earn each discovery badge. Old lab saves and
backups remain supported; the optional `notes` and `prismLit` fields default safely.
See [the four-pass review and validation report](docs/science-lab-review/REVIEW.md)
for exact checks, screenshots, limitations and fifth-grade playtesting questions.

Choose the gold-domed **Science Lab** in the courtyard or **Enter the Science Lab**
on the adventure map. Professor Fizzwick and your existing customized hero guide
five playable experiments in an illustrated laboratory:

| Station | Existing topic coverage | Equipment response |
| --- | --- | --- |
| Potion Mixer | Materials, inquiry and scientific tools | Five dispensers activate, the mixture changes color and bubbles |
| Circuit Constructor | Motion, light, heat, electricity and magnetism | Connections power up and the central lamp lights |
| Creature Incubator | Organisms, plants, animals and body systems | The chamber stabilizes and a fictional Moonwing emerges |
| Weather Machine | Earth systems, weather, climate and the water cycle | Controls repair, the cloud clears and a magical rainbow appears |
| Star Observatory | Solar-system topics | Telescope alignment and a fictional constellation are revealed |

Each experiment uses **five different, existing four-choice science questions**.
The built-in bank currently has 390 science records. Station selection favors
matching curriculum metadata; if a station has fewer than five eligible matching
records, the broader science pool fills the deck. Questions recently presented
in the lab or answered in the active player's journal are deprioritized. Eligible
science questions from **My study pack** can be included with the hub's checkbox.
The lab retains the selected records' IDs, answers, distractors, explanations,
sources, topic metadata and difficulty. There is no separate lab question bank.

Click, tap, or press **1–4** to answer. Correct answers activate the equipment.
A mistake produces a harmless, station-specific magical mishap and shows the
original answer and explanation. **Apply the explanation & continue** repairs
that step; it never changes an incorrect journal entry into a correct one.
After the fifth explanation, **3–5 correct** makes the experiment shimmer and
earns its discovery badge; **0–2 correct** triggers a harmless fantasy mix-up
and a chance to try again. Failed replays keep earlier badges and the Prism.
Succeeding at all five stations earns **The Alchemist's Prism**, displayed on the
adventure map as a cosmetic artifact. It does not answer or skip questions, alter
guardian scoring, or remove earned seals. The imaginary equipment effects and
creatures are explicitly distinguished from the real question-bank science.

The lab uses the same stable learning-profile ID and the `QuestSaves` storage
interface, with a **separate side-quest record**. It never replaces the Rigby
run's level, keys, location, statistics or hero. Completed stations survive browser
close/reopen and normal deployments at the same origin. An unfinished experiment
restarts from the hub, retaining previously completed badges and recorded answers.
Separate profiles have separate discoveries. Lab progress also survives starting
a fresh Rigby adventure. Use **Export lab backup** / **Import lab backup** to move
discoveries between browsers; the main adventure and learning journal have their
own existing backup controls. Browser storage does not provide automatic device
synchronization. Failed or damaged saves show a warning; damaged records are kept
until the player explicitly replaces them or imports a validated lab backup.

The laboratory runs from embedded SVG artwork, CSS and JavaScript, with no new
runtime library or external asset requests. Laptop and landscape-tablet layouts
show the question beside the active equipment; small screens stack the panels.
Reduced motion, the existing sound setting, keyboard focus and large touch
targets are supported. The complete downloadable HTML includes the lab, saved
Quest for Rigby and Librarian v4; static Amplify output includes the same lab.

Shared code reused:

- `SAMPLES`, `sourceQuestions('custom')`, `supportsMode`, `stableQuestionId` and
  `shuffle`: existing records, custom-pack access, eligibility and deck selection.
- `RallyLearning.activeProfile()` and `snapshot()`: stable player identity and
  recent answers; `present()`, `record()` and `syncPause()`: the existing attempt
  journal and active response time. The journal validator now accepts the
  `science-lab` session mode so these records remain valid after reload/import.
- `sourceLink()`: existing source/reference rendering; explanations are taken
  directly from the selected question record.
- `renderGameHero()`, `tone()` and `setSoundPreference()`: the selected hero and
  the game's existing sound behavior.
- `QuestSaves.readSideQuest()` / `saveSideQuest()`: additive profile-scoped save
  methods. The lab key is `recall-rally-sidequest-science-lab-v1:<profile-id>`;
  the main adventure's key and data remain separate.

Editable implementation: `src/science-lab.js`, `src/science-lab.css`, and original
artwork/provenance in `assets/science-lab/`. Run
`node scripts/build-standalone.cjs` to synchronize the embedded modules and artwork
in `index.html` and regenerate `Ellery_Recall_Rally_Librarian_v4.html`.

Science Lab validation:

```sh
node tests/science-lab.test.cjs
node tests/science-lab-browser.test.cjs
node tests/science-lab-review.test.cjs
node tests/science-lab-static.test.cjs
```

The browser suite uses Playwright and Chromium, exercises every station with
correct answers and mishaps, checks original content and journal IDs, retains
three main-quest seals, tests persistence/profile switching/backups/storage
failures, and exercises keyboard, simulated tablet touch, reduced motion and
1366×768, 1024×768, 820×1180 and 390×844 layouts. Set `CHROMIUM_PATH` as needed and
`SCIENCE_LAB_SCREENSHOTS=/tmp/lab-review` to save actual rendered test states.
These tests do not establish a live AWS deployment or physical iPad validation.

## Quest for Rigby: automatic save and resume

Adventures now save automatically for the active **learning profile**, using its
stable profile ID. Return to the home screen and choose **Continue the Quest for
Rigby** to restore your map, earned seals, defeated guardians, unlocked worlds,
next objective, hero and run record. No travel animation replays when resuming.
Switch players in **My learning** to load another child's independent adventure
and hero appearance. A hero nickname is never used as a save identifier.

If a duel was interrupted, the map offers **Restart encounter**. That encounter
starts at question one with fresh duel health, charge and temporary protections;
previously earned seals and their assistance remain available. Questions already
answered stay in the learning journal and run statistics. A victory is saved
before the seal/rescue cutaway, so closing during that animation keeps the seal.

**Start a New Adventure** asks for confirmation before replacing an existing
quest. It clears only adventure progress and run statistics, keeping the player's
hero, question exposure history, learning records, study packs and preferences.
The map reports whether saving succeeded. If storage is blocked or full, export
an adventure backup before closing; an unsaved run may last only for that visit.

On the home screen, open **Adventure backup & device storage** for **Export
Adventure Save** and **Import Adventure Save**. Import validates the file before
asking permission to replace a quest. It associates the imported adventure with
the selected learning profile and restores the backup's hero. Import learning
history separately with the existing **My learning** backup controls; adventure
backups do not replace learning records or study packs.

Saves belong to the current browser and site origin. They survive ordinary
Amplify code deployments at the same origin; they do not automatically sync
between a laptop and iPad. A different browser, cleared site data, private
browsing, or a new domain can make previous saves unavailable. Export backups
before changing devices or site addresses. Offline play works from the complete
downloaded HTML where the browser supports local files; hosting alone does not
install an offline app.

Developer validation from the repository root:

```sh
node tests/adventure-save.test.cjs
node tests/bank-v29.test.cjs
node tests/worlds.test.cjs
node tests/adventure-effects.test.cjs
node tests/librarian-v4-smoke.test.cjs
node tests/adventure-save-browser.test.cjs
```

The browser suite requires Playwright and Chromium (set `CHROMIUM_PATH` if it is
not `/usr/bin/chromium`). It starts its own local HTTP server and tests actual
browser close/reopen, reloads, profile switching, confirmation, backup handling,
network-free gameplay, corrupted saves, quota failures and same-origin updates.
It does not validate a live AWS deployment or physical iPad hardware.

`src/adventure-save.js` is embedded verbatim in `index.html` for offline play;
`node scripts/build-standalone.cjs` synchronizes it from the source module.
Save schema version 1 uses keys of the form
`recall-rally-rigby-save-v1:<learning-profile-id>`. It stores the map position,
sequential completed encounters and seals, run counts, hero identity and an
interrupted-encounter marker. Unlocks, rewards, rescue stage, next objective,
answer-point score, accuracy and persistent seal assistance are reconstructed
from those validated fields and the world's definitions. Imported extra fields
cannot unlock destinations. Invalid or unsupported saves are kept until the
player explicitly replaces them.

Run `node scripts/build-standalone.cjs` after changing the game or Librarian
assets to regenerate **Ellery_Recall_Rally_Librarian_v4.html**, the complete
self-contained game suitable for static hosting. The save test checks that this
file and `index.html` embed the current save implementation.

This package uses the version 29 Ten Worlds game. It includes 1,950 built-in
questions across 64 curriculum areas: 1,818 eligible for Quick Recall and 132
written-only questions. Adventure can use all 1,950.

The uploaded-guide expansion adds 200 original practice questions, 40 per subject,
in `data/study-guide-expansion-2026.json`. Each has four choices, an explanation,
a stable ID, curriculum and difficulty metadata, and the source PDF filename and
1-based PDF page numbers. These records join **Study-guide practice** and the
shared bank used by the adventure, Librarian, learning journal, and Science Lab.
Quick Recall excludes the nine new math questions in the three written-only
curriculum areas. The build embeds the JSON into both HTML editions, preserving
offline play. See [the source and validation notes](docs/question-expansion-2026.md).

Round two adds a further 200 questions, again 40 per subject and spanning all 64
areas, in `data/study-guide-round-two-2026.json`. It uses the same source inventory
and shared-bank integration, with a separate stable ID prefix so all 1,750 earlier
records remain unchanged. Nine round-two math additions are written-only. See
[the round-two review](docs/question-round-two-2026.md) for coverage and validation.

Optional custom-question tools are under **My learning → Optional study tools →
Study pack tools**. The home navigation, introductory cards, and storage reminders
focus on the built-in games. Existing custom questions and their import/export
controls remain available from the learning journal.

## Upload to GitHub — no terminal required

1. Extract `Ellery_Recall_Rally_GitHub.zip` on your computer.
2. Create a GitHub repository, for example `ellery-recall-rally`. A private
   repository is recommended. Leave the automatic README, license, and gitignore
   options unchecked because this package supplies its own files.
3. In the empty repository, use **uploading an existing file**. For an existing
   repository, choose **Add file → Upload files**.
4. Open the extracted `ellery-recall-rally` folder and upload its contents:
   `index.html`, `amplify.yml`, `README.md`, `CHANGELOG.md`, and `.gitignore`.
   Your computer may hide `.gitignore`; include it if available. It is optional
   for running this game.
5. Commit the files to the `main` branch.

Upload the extracted files, not the ZIP. `index.html` and `amplify.yml` must appear
at the top level of the repository, rather than inside an extra folder. GitHub's
file page previews source code; use Amplify's URL to play the hosted game.

## Connect the repository to AWS Amplify Hosting

1. Open the AWS Amplify console and start a new hosted app.
2. Choose **GitHub** as the source and authorize the Amplify GitHub App for this
   repository.
3. Select the repository and its `main` branch.
4. Keep the build settings supplied by `amplify.yml`. This is a static HTML app:
   no Node packages, framework, backend, environment variables, or API keys are
   required. If the console asks for a framework, choose **Other** or the static
   option. The output directory is `dist`.
5. Review the configuration and deploy. Open the HTTPS URL Amplify provides.

The build runs the game checks, stages `index.html` and the Librarian v4 assets
in `dist`, and adds the Librarian launch scripts to the staged page. Repository
documentation and configuration are not included in the deployed site. Later commits to the
connected branch deploy automatically when Amplify automatic builds are enabled.
AWS usage and pricing are controlled by your AWS account; this package does not
configure budgets or guarantee free hosting.

Official references:

- [Amplify GitHub connection](https://docs.aws.amazon.com/amplify/latest/userguide/setting-up-GitHub-access.html)
- [Amplify build specification](https://docs.aws.amazon.com/amplify/latest/userguide/yml-specification-syntax.html)

## Play locally or on a tablet

On a desktop computer, open `index.html` in a modern browser to play offline.
The artwork, styles, questions, and audio synthesis are included in the HTML.
On an iPad, open the hosted HTTPS URL in Safari; an HTML preview in the Files app
may not run the complete game. Hosting does not add offline installation or
cross-device synchronization.

## Player progress and moving to a new URL

Profiles, attempts, question history, character choices, and preferences are
stored in the player's browser when browser storage is available. They are not
saved in this repository or automatically sent to AWS. A hosted URL does not
create shared player accounts or a server-side database.

Browser storage is specific to the browser and site address. Before moving from
the old game URL, use the **My learning** progress export. Import that backup in
the game at the new Amplify URL. Custom study packs have their own export/import
in **Study pack**. Character and audio preferences may need to be selected again.
Do not upload player progress exports to GitHub.

## Updating and recovery

Replace `index.html` with a revised self-contained game and commit the change.
Keep `amplify.yml` unless the application structure changes. GitHub keeps previous
commits so an earlier version can be restored. The original uploaded HTML was
left unchanged while preparing this separate package.

## Content and validation

These are original, unofficial practice questions, not an official KAAC match or
question set. Difficulty ratings are editorial estimates. Recent-events coverage
still needs its previously identified 2024–26 expansion.

The package was checked for JavaScript syntax, question counts and IDs,
unchanged question-bank content, self-contained assets, ZIP integrity, and the
Amplify build's output. Live GitHub upload, AWS deployment, and physical iPad
testing were not performed while preparing this package.

## Ten Worlds adventure (version 29 draft)

The five original lands lead to five new worlds: Crystal Caverns, Clockwork City,
Sunken Library, Skygarden Isles, and Moonstone Citadel. Each world has one guardian,
one seal, distinctive arena scenery and an evolving response to correct answers.
The map has two selectable chapters of five worlds each. The second chapter can be
previewed early, but its guardian encounters remain locked until reached.

The new worlds mix related subjects. The final citadel includes all five subjects
in every seven-question deck. The final rescue happens after ten seals, never at
the old five-seal endpoint. New adventures start at level zero and preserve hero
preferences and question exposure history. The 50 new questions remain included.

`src/world-expansion.js` documents the new artwork and world definitions. The same
code is embedded in `index.html` to preserve offline play; keep the two in sync when
editing. The new question rows are also provided in `data/adventure-v29-questions.json`.

Self-contained validation commands:

- `node tests/bank-v29.test.cjs`
- `node tests/worlds.test.cjs`
- `node tests/adventure-effects.test.cjs`

Nine automated suites passed during development. Actual SVG game artwork was
rendered for visual inspection. Browser layout and physical iPad checks remain
outstanding. This draft replaces the rejected repeated-trail-duel proposal.
