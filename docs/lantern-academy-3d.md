# Lantern Academy 3D moments

The prior home screen and flat study paths remain the default. These visuals
ship offline and add no packages, network calls or required animations.

- **Apollo 8:** Explorer Routes Map → Space missions → Apollo 8 → 3D view.
  Rotate the schematic by dragging, pressing the camera buttons or using
  arrow keys on the canvas. Reset restores the selected milestone’s view.
  Choose a milestone to change the view; return to the flat chart without
  losing that selection. Only Apollo 8 has this optional view. It is an
  educational sketch, not a simulation or scale diagram. Historical source:
  https://www.nasa.gov/mission/apollo-8/.
- **Cell Explorer:** Open 3D cutaway, choose plant or animal, rotate the
  specimen and peel back or replace the outer layer. The live readout
  describes what to notice. Return to 2D labeled diagrams for the numbered
  parts or the unmodified quiz. This is a simplified model, not to scale.
- **Rescue Rigby:** A newly earned seal turns once on the victory screen.
  Reduced motion shows the finished face immediately, and Continue never
  has to wait for the animation. The map stays flat and the earned seal
  state is unchanged.

Local build and review: run `node scripts/build-standalone.cjs` and open the
offline HTML in a full browser. The repository's `amplify.yml` checks also
verify local hosted output, without changing the public game.
