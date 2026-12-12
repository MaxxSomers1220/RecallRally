# Panther Academy: The Navigator’s Globe

The sea atlas initially presents all eight voyages and 43 stops. A course tap, the color-keyed voyage list, or the native dropdown focuses one voyage. Its log, numbered ports, sponsor/emblem, context and sources remain visible. Use **All voyages** to reset; **Flat map** works in both overview and focus. On a true globe only the front hemisphere is visible, so turn it to see routes around the back, or use the flat overview to see the whole world at once.

The globe uses Canvas 2D to render an orthographic projection of three-dimensional coordinates. Coastlines are the same bundled public-domain Natural Earth land polygons already used by the flat map. Routes are the existing authored waypoints and simplified courses, with short wrapped segments at the dateline and far-side paths hidden by the sphere. Rotation only repaints on interaction; there is no WebGL, tile service or new dependency. Arrow controls work without drag, and the voyage/stop buttons and dropdown supply equivalent non-canvas navigation.

No change to the five space missions or the existing Apollo 8 view. These are approximate historic routes, not navigation charts.
