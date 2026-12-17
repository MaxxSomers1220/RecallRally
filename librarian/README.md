# The Librarian

Open **Quick travel → The Librarian** in Panther Academy. In the classic home, use **Midnight Stacks**. The Librarian greets the saved hero, who notices a growling book. Choose **Reply**, then **Hear her answer** to discover the rules and unlock a practice session. **Start quiz** is always available to returning players.

## Playing

- **Practice** repeats a four-book sequence. It costs no hearts, awards no points and creates no question or journal entries.
- **Move** with the arrow keys, A/D, the left and right buttons or a tap on the floor. Press Up, W, Space or Jump to leap. Tapping higher in the room sets a destination and jumps. You can steer in midair and queue another jump in the last 160 ms before landing.
- **Answer** eight literature questions by selecting a choice or pressing 1–4. Each has a 16-second timer. A wrong answer or timeout starts a four-book storm. Later storms vary the order.
- **Dodge** high books by jumping or holding Duck, Down or S. Jump over low books. Walk or dash out of the marked lane before a falling book arrives. Horizontal books come from the farther shelf. The cue changes as each book approaches. The next warning waits until the current book hits or clears the player.
- **Dash** with Shift. **Shield** with Q once per storm. Both have touch buttons. A dodge earns 25 points and a shield block earns 15. If all four hearts are lost, the answer still appears and the next question restores the hearts.
- **Review** the correct answer, explanation and source, then move to the next question. The final verdict changes for a perfect round. Use Leave or Escape to return home.

## Integration

The isolated encounter uses the shared reviewed question bank, learning journal, wallet, sound settings and customized hero. Local question history uses `recall-rally-librarian-v1`. Demonstration questions remain separate from journal metrics. The intro and practice never start the answer timer.

The physical arena uses a 960 × 460 coordinate system. The hero moves at 300 units/s, with a jump velocity of 592 and gravity of 890 units/s², matching Neon Moon's Moonwalk. On taller screens, drawing and horizontal collision extents use the same scale factor so art keeps its proportions. Stage resize, pointer cancellation, interrupted holds and closing the game use the existing mobile adapter and local cleanup. Reduced motion removes decorative effects and keeps hazard cues.

## Artwork and delivery

The moon gallery painting and the two dialogue portraits are original OpenAI image generation work for Recall Rally. The existing Midnight Stacks painting guided the new room. Portraits are frames of a single transparent WebP. The smaller animated Librarian uses the existing six-expression vector rig, with an animated spellbook during casting. The three book poses are local SVGs. The illustrated hero comes from `renderGameHero(avatarLook)`. The artwork manifest records the original and optimized image hashes, dimensions and file size limits.

Run both builds from the repository root. The standalone build embeds all game assets into one HTML file. The hosted build extracts the same assets into `dist`. Serve that directory only for hosted testing.

```sh
node scripts/build-standalone.cjs
node scripts/build-hosted.cjs
node tests/librarian-art.test.cjs
node tests/librarian-v4-smoke.test.cjs
python scripts/check-librarian-assets.py
node tests/librarian-illustrated-browser.test.cjs
node tests/library-moonwalk-browser.test.cjs
```

The browser checks use Playwright and Chromium. Set `CHROMIUM_PATH` if Chromium is elsewhere. Set `LIBRARY_PREVIEW` to verify a particular standalone HTML and `LIBRARY_EVIDENCE` to save screenshots in the Moonwalk test. The browser tests step the simulation clock to check precise movement, while actual clicks, taps and keyboard events drive the new test.
