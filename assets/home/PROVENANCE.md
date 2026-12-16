# Homepage artwork provenance

Original artwork created for Recall Rally on 2026-11-01 with OpenAI image_gen. No third-party stock, copied commercial characters, fonts or game assets were introduced. The images are decorative environments and objects; questions, progress, labels and controls remain live HTML.

- `source/study-hall.png`: newly generated clean enchanted academy environment. Prompt requested carved walnut shelves, antique books, brass lanterns, warm candlelight and a moonlit arched window, quiet left side for live text, clear right foreground for the existing customized hero. No baked character or interface.
- `source/practice-tools.png`: newly generated two-panel object painting, brass recall bell/book and feather quill/journal. Cropped into independent thumbnails; no readable writing or UI.
- `source/science-workbench.png`: newly generated fantasy science-workbench painting, glass vessel, brass fittings, condensation coil, botanical specimen and notebook. A decorative fantasy symbol, not an instructional scientific diagram. Actual Science Lab equipment/explanations remain unchanged.
- `library.webp`: thumbnail prepared from approved `librarian/library-painted.webp` (PR #16). The original remains unchanged.
- `adventure.webp`: thumbnail prepared from approved `assets/adventure/mosswood.webp` (PR #17). The original remains unchanged.
- The live hero uses the approved shared renderer/materials from PR #20, with the player's saved configuration. No fixed hero painting or new character preset was added.

The three generation outputs are preserved in `source/`; runtime WebPs are prepared by `python3 scripts/prepare-home-art.py`. `manifest.json` records source/runtime SHA-256 hashes, dimensions and byte budgets. Artwork is embedded in both builds; the game makes no requests to image generation services. Source PNGs are not copied to the Amplify output.

Runtime artwork budget: all six WebPs together under 400 kB, before base64 embedding. Existing art and license/provenance files elsewhere in the repository remain authoritative for the reused illustrations.

Licensing: the repository's existing MIT `LICENSE` remains in place for this contribution. No additional third-party asset license or external font was introduced. Reused project paintings retain their existing provenance.

### Lantern Academy & Field Workshops, December 2026
OpenAI image generation produced original decorative environment art: a moonlit
academy cover and a four-quadrant vignette sheet (geometry desk, sea and stars,
conservatory, microscope). High-quality WebP archival masters live in source/.
Cropped variants are 600 × 400; the home cover is 1440 × 960. Live labels,
character, controls and scientific diagrams remain separate; no third-party
game assets are used. SHA-256, display dimensions and byte limits are in the manifest.

### Lantern Academy arrival diorama
OpenAI image generation created the isometric observatory and bridge painting.
The archival WebP master is source/academy-diorama-master.webp. The browser
composites the painting, sky and light overlays as distinct layers. Rigby is
the existing project puppet on a separate live button; there are no baked-in
controls, labels or characters. Dimensions, hashes and size budget are in
manifest.json. The earlier home cover remains available in the repository.

### Academy finishing details
The engraved lantern and nine room stamps are original line drawings, stored
as small decorative SVG data images in src/academy-finish.css. They carry no
information or controls not already available as live text.

## Playable Panther Academy

Original OpenAI-generated environment paintings for Recall Rally. The academy
gate, bell hall, open book, magical library and domed laboratory appear in
courtyard.webp (1672 × 941). The adjoining workshops use workshop-court.webp
(1536 × 1024). Separate portrait compositions, courtyard-portrait.webp and
workshop-portrait.webp (941 × 1672), use their respective landscape paintings
as references. Each opaque texture fills the viewport, under 800 KiB per image.
The original mesh geometry, paths, lights and effects use these compositions
as their coordinate references. The hero comes from the saved character rig.

The compass, workshop map and return gate (court-travel.webp) were generated
for Recall Rally with OpenAI image generation and encoded as one transparent
768 × 256 WebP sheet. The bottom row reuses the existing Suncrest rocket,
storefront and cottage. Its compass face turns with the hero's movement.

Suncrest and Neon Moon
----------------------
The original rocket sprite (suncrest.webp) and panoramic lunar city
(neon-moon.webp) were generated for Recall Rally with OpenAI image generation
and encoded as WebP. The landing deck, lights, flight effects, and playable
character are rendered in the game.

The landscape and portrait views of the Neon Moon courtyard (lunar-court.webp
and lunar-portrait.webp) were generated for Recall Rally with OpenAI image
generation and encoded as WebP. The game adds the signs, lights, astronaut,
equipped pet and Suncrest on the return ramp.

The Gravity Assist Workshop observatory (gravity-workshop.webp) was generated
for Recall Rally with OpenAI image generation and encoded as WebP. The game
draws its sign, lights and animated solar system.

Starlight Store and My House
----------------------------
The paired storefront and cottage (village.webp), four home scenes
(cottage.webp) and sixteen object and robot pet illustrations (market.webp)
were generated for Recall Rally with OpenAI image generation and encoded as
WebP. The wall prints reuse the existing courtyard and Neon Moon paintings.
The hero accessories and clothing details are original SVG drawings in
src/academy-store.js.

Neon Moon Nights
----------------
The shopkeeper, crescent rug, planet lamp, charging bed, star projector and
sleeping Sprout in moon-nights.webp were generated for Recall Rally with
OpenAI image generation using market.webp as a visual reference. The game
adds the projection, flowers, lighting and movement at runtime.

Starlight Market
----------------
The landscape and portrait markets (starlight.webp and starlight-tall.webp),
nine shop interiors (shops.webp), shopkeeper portraits (merchants.webp),
robot animals and vehicles (companions.webp), furniture and garden props
(furnishings.webp) and four room interiors (extensions.webp) were generated
for Recall Rally with OpenAI image generation and encoded as WebP. New
accessories and lunar toys use original SVG in src/academy-store.js. The
gallery frames existing Recall Rally scenes and the new market painting.

Gravity Assist flight school
----------------------------
gravity-classroom.webp is an original observatory background generated for
Recall Rally with OpenAI image generation and encoded as WebP. The scene
uses the Science Lab's Professor Fizzwick, the current pilot portrait,
the Kestrel and the Solar Atlas planet renderer. The orbits, spacecraft
motion, gates and trails are drawn by the game.
