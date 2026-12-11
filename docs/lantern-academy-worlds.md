# Lantern Academy: arrival & play rooms

This local art pass uses the previous Lantern Academy build as its base
(commit cf5b5c5). The menu was rebuilt around an isometric diorama. The sky,
painting, light accents and live Rigby puppet are separate depth layers.
Mouse parallax is optional, touch works without camera controls, and reduced
motion turns off parallax and wag animation. The Play link focuses the
ordinary mode menu. Existing hero controls and adventure backup remain live.

- Rescue Rigby: ten silhouette crests, corresponding duel headers, and a
  completed-route light driven by the game's existing seal state. Earned
  markers also use a check, not color alone.
- Quick Recall: tournament scoreboard and a high-contrast live buzzer.
  Written Practice: a quieter lined field journal for the same answer controls.
- The Librarian: the previous launch warning also lights the shelf layer.
  Science Lab: a decorative meter illuminates on correct feedback using the
  existing correct-answer count.
- Math, Routes, Plant and Cell: illustrated instruments and frames for the
  existing modes. Cell links luminous diagram features to the adjacent readout.

No question bank, score, saved progress, audio catalog, difficulty, game timing
or input binding was rewritten. Art provenance is in assets/home/PROVENANCE.md.
This is layered 2.5D art, not a WebGL scene; no external runtime is required.

Build the offline HTML with `node scripts/build-standalone.cjs`. The normal
`amplify.yml` sequence also builds and checks the hosted assets, independently
of publication. Test a real iPad before merging. In Files, an HTML preview may
not execute the game; the build needs a full browser.
