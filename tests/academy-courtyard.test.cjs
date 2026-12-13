'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['academy-model.js', 'courtyard-paths.js']
  .map(file => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8')).join('\n');
const {academyPlan, academyTrails, academyGeometry} = vm.runInNewContext(
  source + '\n({academyPlan, academyTrails, academyGeometry})',
  {ACADEMY_PAINT: {court:'courtyard', courtPortrait:'courtyard-portrait',
    workshop:'workshop-court', workshopPortrait:'workshop-portrait'}}
);

for (const field of [false, true]) {
  for (const portrait of [false, true]) {
    const plan = academyPlan(field, portrait);
    const {width, height, vertices} = academyGeometry(field, portrait);
    const {tracks, plaza, nearest, route, distance} = academyTrails(plan);
    const art = fs.readFileSync(path.join(__dirname, '..', 'assets', 'home', plan.image + '.webp'));
    // The four VP8 plates must match the original camera's pixel coordinates.
    assert.equal(art.toString('ascii', 12, 16), 'VP8 ');
    assert.equal(width, art.readUInt16LE(26) & 0x3fff);
    assert.equal(height, art.readUInt16LE(28) & 0x3fff);
    assert.equal(height > width, portrait);
    assert.equal(vertices.length % 12, 0, 'Three four-component vertices per triangle');
    assert(vertices.every(Number.isFinite));
    assert(vertices.some((value, i) => i % 4 === 2 && value > 0), 'Elevated architecture');

    for (const channels of [plan.drops, plan.currents]) {
      assert(channels.length, 'Each painting needs falls and running water');
      for (const rows of channels) {
        assert(rows.length >= 2);
        let previous = -1;
        for (const [y,left,right] of rows) {
          assert([y,left,right].every(Number.isInteger));
          assert(previous < y && y <= height, 'Water flows downslope within the painting');
          assert(left >= 0 && left < right && right <= width, 'Banks stay inside the painting');
          previous = y;
        }
      }
    }

    assert(plaza(plan.centre));
    assert.equal(plan.labels.length, field ? 4 : 5);
    assert.equal(plan.facades.length, plan.labels.length, 'Each activity has a clickable building');
    // The landscape courtyard also has a walkable stairway without a door.
    const entrances = tracks.slice(0, plan.labels.length).map(track => track.at(-1));
    assert.equal(entrances.length, plan.labels.length);
    for (const [i, track] of tracks.entries()) {
      const end = track.at(-1);
      assert.deepEqual(track[0], plan.centre);
      assert.deepEqual(end, plan.paths[i].at(-1));
      assert.equal(nearest(end).trail, i);
      assert(!plaza(end));
      if (i < entrances.length) assert(distance(plan.labels[i], end) < 10, 'Label near doorway');

      const outside = track.filter(point => !plaza(point));
      assert(outside.length > 2);
      // A turn back on a curved path must retrace its samples, without a shortcut.
      assert.deepEqual(route(outside[0], end), outside);
      assert.deepEqual(route(end, outside[0]), outside.slice().reverse());
      assert.deepEqual(route(end, plan.centre).at(-1), plan.centre);
      for (const door of entrances) assert.deepEqual(route(end, door).at(-1), door);
    }
    for (const x of [0, 100]) for (const y of [0, 100]) {
      const {point} = nearest([x, y]);
      assert.deepEqual(route(plan.centre, point).at(-1), point, 'Corner tap resolves to trail');
    }
    console.log('PASS', plan.image, 'geometry, paths, reversals, corner taps and entrances');
  }
}

const academyEnergy = vm.runInNewContext(
  fs.readFileSync(path.join(__dirname,'..','src','courtyard.js'),'utf8') + '\nacademyEnergy');
const now = Date.UTC(2026, 0, 2);
const attempt = (hours, outcome='correct') => ({
  outcome, answeredAt:new Date(now-hours*3600000).toISOString()
});
assert.equal(academyEnergy([],now),0);
assert.equal(academyEnergy([attempt(0)],now),100);
assert.equal(academyEnergy([attempt(12),attempt(0,'incorrect'),attempt(18)],now),50);
assert.equal(academyEnergy([attempt(30),attempt(-1),attempt(0,'passed')],now),0);
console.log('PASS energy reflects the most recent correct answer within 24 hours');
