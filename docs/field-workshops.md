# Field Workshops v3

Home → Field workshops opens Math Workshop and Explorer Routes Map.
Science Lab → Life science field stations opens Plant Anatomy Explorer and Cell Explorer.

The four modules and their common launcher live in `src/workshop-*.js`, with shared
styles in `src/workshops.css`. The normal repository build inlines them in both
distributions. The astronomy paths are schematic rather than to scale; marine
routes are approximate and use Natural Earth public-domain land outlines.
Voyage references appear in the map. Other diagrams and math examples are
original vector artwork. Math explanations are scripted and work offline.

Run from the repository root:

```sh
node scripts/build-standalone.cjs
node tests/workshop-math.test.cjs
node tests/workshop-science.test.cjs
node tests/workshop-embedding.test.cjs
node scripts/build-hosted.cjs
node tests/hosted-build.test.cjs
```

The offline file is `Ellery_Recall_Rally_Librarian_v4.html`; the `v4` in that
historical filename refers to the Librarian, not the workshop edition.
Open the game in a browser, not a chat or file preview. The hosted output is
only staged locally in `dist/` by this build, not deployed.

For an iPad playtest: draw and type a line of working in Math Workshop, tap
**Show me how**, advance a step, then tap **My work**. Both marks and text
should still be there. Switch questions, return, and check again. A new file
or website can have separate browser progress; export it from the old one
first if needed.
