'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the same offline engine and scene builders used in both releases.
const context = vm.createContext({AbortController, console, Math});
for (const file of ['vendor/quest-three.min', 'quest-geography', 'quest-groves', 'quest-landmarks', 'quest-realm']) {
  const filename = path.join(__dirname, '..', 'src', file + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, {filename});
}
const {QuestThree, questGeography, questRealm} = context;

function checkTrails({sites, tracks, start, sample}) {
  assert.equal(sites.length, 10);
  assert.equal(tracks.length, sites.length);
  let previous = start;
  for (const [i, track] of tracks.entries()) {
    const {door} = sites[i];
    assert(sample(i, 0).distanceTo(previous) < 1e-6, 'Consecutive paths meet in 3D');
    const end = sample(i, 1);
    assert(Math.hypot(end.x - door.x, end.z - door.z) < 1e-6, 'Path reaches the door');
    assert(Math.abs(end.y - door.y) < 0.25, 'Landing is within a step of the door');
    for (const [j, point] of track.entries()) {
      assert(point.y > 0, 'The hero stays above water');
      assert(sample(i, j / (track.length - 1)).distanceTo(point) < 1e-6);
      if (j) assert(point.distanceTo(track[j - 1]) < 1, 'No jumps on the way out or back');
    }
    previous = end;
  }
  const elevations = sites.map(site => site.y);
  assert(Math.max(...elevations) - Math.min(...elevations) > 5, 'Elevated worlds');
}

function checkMeshes(scene) {
  scene.traverse(node => {
    if (!node.isMesh) return;
    const {attributes, index} = node.geometry;
    const count = attributes.position.count;
    assert(count >= 3);
    for (const attribute of [attributes.position, attributes.normal, attributes.color]) {
      assert.equal(attribute.count, count);
      assert(attribute.array.every(Number.isFinite), 'Finite vertex data');
    }
    assert(index.count > 0 && index.count % 3 === 0);
    assert(index.array.every(n => n >= 0 && n < count), 'Faces reference real vertices');
  });
}

function checkSeals({scene, progress}, {sample}) {
  function covers(group, point) {
    return group.children.some(({geometry}) => {
      geometry.computeBoundingBox();
      const {min, max} = geometry.boundingBox;
      return point.x >= min.x && point.x <= max.x && point.z >= min.z && point.z <= max.z;
    });
  }
  const groups = scene.children.filter(node => node.isGroup);
  const hidden = () => groups.filter(group => !group.visible);
  progress(0);
  const gaps = hidden();
  assert.equal(gaps.length, 9, 'Only the first hall is accessible');
  const opened = new Set();
  for (let seals = 1; seals <= 9; seals++) {
    const before = hidden();
    progress(seals, seals, 0.5);
    const lifting = before.filter(group => group.visible);
    assert.equal(lifting.length, 1, 'One span rises');
    const [bridge] = lifting;
    assert(gaps.includes(bridge) && !opened.has(bridge));
    assert(covers(bridge, sample(seals, 0.5)), 'The span crosses the next road');
    opened.add(bridge);
    const midway = bridge.position.y;
    progress(seals, seals, 1);
    assert(bridge.visible && bridge.position.y > midway);
    const after = hidden();
    assert.equal(after.length, 9);
    const wards = after.filter(group => !before.includes(group));
    assert.equal(wards.length, 1, 'One ward disappears');
    assert(covers(wards[0], sample(seals, 0.33)), 'The ward leaves the same road');
    progress(0);
    progress(seals);
    assert.deepEqual(hidden().map(node => node.id), after.map(node => node.id),
      'Restoring a save gives the same bridges and wards');
  }
  progress(10);
  assert(gaps.every(group => group.visible), 'All crossings stay open for rematches');
}

for (const portrait of [false, true]) {
  const geo = questGeography(QuestThree, portrait);
  checkTrails(geo);
  const realm = questRealm(QuestThree, geo);
  checkMeshes(realm.scene);
  checkSeals(realm, geo);
  realm.dispose();
  console.log('PASS', portrait ? 'portrait' : 'landscape', 'quest geometry, doors, bridges and wards');
}
